import db from '../../config/database';
import { generateOtp, hashOtp, verifyOtp, otpExpiresAt } from '../../utils/otp';
import { signAccessToken, signRefreshToken, verifyToken } from '../../utils/jwt';
import { SMS_CONFIG, isSmsConfigured } from '../../config/sms';

// Higher cap in development so repeated testing doesn't get rate-limited.
const OTP_RATE_LIMIT =
  Number(process.env.OTP_RATE_LIMIT) ||
  (process.env.NODE_ENV === 'production' ? 5 : 50);
const OTP_WINDOW_MINUTES = 10;

async function resolveCompany(slug: string) {
  const company = await db.company.findUnique({ where: { slug } });
  if (!company) {
    const err: any = new Error('Company not found');
    err.status = 404;
    throw err;
  }
  if (!company.isActive) {
    const err: any = new Error('Company account is inactive');
    err.status = 403;
    throw err;
  }
  return company;
}

/**
 * Phone-first login lookup. Finds every active company this phone belongs to.
 * Drives the login screen: 0 → prompt to register, 1 → go straight to OTP,
 * 2+ → show a company picker.
 */
export async function lookupByPhone(
  phone: string
): Promise<{ count: number; companies: { slug: string; name: string; logoUrl: string | null }[] }> {
  const staffRecords = await db.staff.findMany({
    where: { phone, isActive: true, company: { isActive: true } },
    include: { company: { select: { slug: true, name: true, logoUrl: true } } },
  });

  // De-dupe in case the same phone has multiple roles in one company.
  const bySlug = new Map<string, { slug: string; name: string; logoUrl: string | null }>();
  for (const s of staffRecords) {
    bySlug.set(s.company.slug, {
      slug: s.company.slug,
      name: s.company.name,
      logoUrl: s.company.logoUrl,
    });
  }

  const companies = [...bySlug.values()];
  return { count: companies.length, companies };
}

/**
 * Phone-only, device-bound login (no OTP).
 *
 * Security model: the first device to log in as a staff member claims the
 * account. Later logins must come from that same device; a different device is
 * rejected until an admin clears the binding (staff reset-device). This is what
 * makes a passwordless, OTP-less phone login safe.
 */
export async function loginWithDevice(
  phone: string,
  companySlug: string,
  deviceId: string
): Promise<{ accessToken: string; refreshToken: string; user: any }> {
  const company = await resolveCompany(companySlug);

  const staff = await db.staff.findFirst({ where: { phone, companyId: company.id } });
  if (!staff) {
    const err: any = new Error('Account not found. Contact your administrator.');
    err.status = 404;
    throw err;
  }
  if (!staff.isActive) {
    const err: any = new Error('Account is deactivated. Contact your administrator.');
    err.status = 403;
    throw err;
  }

  // Bind on first login; enforce the binding thereafter.
  if (!staff.deviceId) {
    await db.staff.update({ where: { id: staff.id }, data: { deviceId } });
  } else if (staff.deviceId !== deviceId) {
    const err: any = new Error(
      'This account is registered on another device. Ask your admin to reset the device to log in here.'
    );
    err.status = 403;
    throw err;
  }

  const payload = { staffId: staff.id, companyId: company.id, role: staff.role, phone: staff.phone, categoryId: staff.categoryId };
  // Shape matches the Flutter `AuthResponse`/`StaffUser` parser: key `user`,
  // with flat companyId/companyName/companyLogoUrl fields.
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
    user: {
      id: staff.id,
      name: staff.name,
      phone: staff.phone,
      role: staff.role,
      fcmToken: staff.fcmToken,
      categoryId: staff.categoryId,
      isActive: staff.isActive,
      companyId: company.id,
      companyName: company.name,
      companyLogoUrl: company.logoUrl,
    },
  };
}

export async function sendOtp(phone: string, companySlug: string): Promise<{ sent: boolean; devOtp?: string }> {
  const company = await resolveCompany(companySlug);

  const windowStart = new Date(Date.now() - OTP_WINDOW_MINUTES * 60 * 1000);
  const recentCount = await db.otpCode.count({
    where: { phone, createdAt: { gte: windowStart } },
  });

  if (recentCount >= OTP_RATE_LIMIT) {
    const err: any = new Error(`Too many OTP requests. Try again after ${OTP_WINDOW_MINUTES} minutes.`);
    err.status = 429;
    throw err;
  }

  const staff = await db.staff.findFirst({ where: { phone, companyId: company.id } });

  const otp = generateOtp();
  const hashed = await hashOtp(otp);

  await db.otpCode.create({
    data: {
      phone,
      code: hashed,
      expiresAt: otpExpiresAt(10),
      staffId: staff?.id,
    },
  });

  if (isSmsConfigured()) {
    await sendSmsOtp(phone, otp);
    return { sent: true };
  }

  console.log(`[DEV OTP] Phone: ${phone}, OTP: ${otp}, Company: ${companySlug}`);
  return { sent: true, devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined };
}

async function sendSmsOtp(phone: string, otp: string): Promise<void> {
  const payload = {
    flow_id: SMS_CONFIG.templateId,
    sender: SMS_CONFIG.senderId,
    mobiles: phone.startsWith('+') ? phone.slice(1) : phone,
    VAR1: otp,
  };

  const resp = await fetch(`${SMS_CONFIG.baseUrl}/flow/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', authkey: SMS_CONFIG.authKey },
    body: JSON.stringify(payload),
  });

  if (!resp.ok) {
    console.error('[SMS] Failed to send OTP:', await resp.text());
  }
}

export async function verifyOtpAndLogin(
  phone: string,
  otp: string,
  companySlug: string
): Promise<{ accessToken: string; refreshToken: string; user: any }> {
  const company = await resolveCompany(companySlug);

  const record = await db.otpCode.findFirst({
    where: { phone, used: false, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  });

  if (!record) {
    const err: any = new Error('OTP not found or expired');
    err.status = 400;
    throw err;
  }

  const valid = await verifyOtp(otp, record.code);
  if (!valid) {
    const err: any = new Error('Invalid OTP');
    err.status = 400;
    throw err;
  }

  await db.otpCode.update({ where: { id: record.id }, data: { used: true } });

  const staff = await db.staff.findFirst({ where: { phone, companyId: company.id } });
  if (!staff) {
    const err: any = new Error('Staff account not found. Contact your administrator.');
    err.status = 404;
    throw err;
  }
  if (!staff.isActive) {
    const err: any = new Error('Account is deactivated');
    err.status = 403;
    throw err;
  }

  const payload = { staffId: staff.id, companyId: company.id, role: staff.role, phone: staff.phone, categoryId: staff.categoryId };
  // Shape matches the Flutter `AuthResponse`/`StaffUser` parser: key `user`,
  // with flat companyId/companyName/companyLogoUrl fields.
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
    user: {
      id: staff.id,
      name: staff.name,
      phone: staff.phone,
      role: staff.role,
      fcmToken: staff.fcmToken,
      categoryId: staff.categoryId,
      isActive: staff.isActive,
      companyId: company.id,
      companyName: company.name,
      companyLogoUrl: company.logoUrl,
    },
  };
}

export async function refreshAccessToken(refreshToken: string): Promise<{ accessToken: string }> {
  try {
    const decoded = verifyToken(refreshToken);
    const staff = await db.staff.findUnique({ where: { id: decoded.staffId } });
    if (!staff || !staff.isActive) {
      const err: any = new Error('Invalid refresh token');
      err.status = 401;
      throw err;
    }
    const payload = { staffId: staff.id, companyId: staff.companyId, role: staff.role, phone: staff.phone, categoryId: staff.categoryId };
    return { accessToken: signAccessToken(payload) };
  } catch {
    const err: any = new Error('Invalid or expired refresh token');
    err.status = 401;
    throw err;
  }
}

export async function updateFcmToken(staffId: string, fcmToken: string): Promise<void> {
  await db.staff.update({ where: { id: staffId }, data: { fcmToken } });
}
