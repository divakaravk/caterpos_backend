import { config } from 'dotenv';
config();
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  const company = await prisma.company.upsert({
    where: { slug: 'platform' },
    update: {},
    create: {
      name: 'Platform Admin',
      slug: 'platform',
      phone: '+910000000000',
      plan: 'ENTERPRISE',
      maxStaff: 999,
      maxOrdersPerMonth: 99999,
    },
  });

  console.log('Company:', company.id, company.slug);

  const staff = await prisma.staff.upsert({
    where: { phone_companyId: { phone: '+919999999999', companyId: company.id } },
    update: {},
    create: {
      companyId: company.id,
      name: 'Super Admin',
      phone: '+919999999999',
      role: 'PLATFORM_ADMIN',
    },
  });

  console.log('Staff:', staff.id, staff.phone, staff.role);
  console.log('\nDone. Login with phone +919999999999 and companySlug "platform"');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
