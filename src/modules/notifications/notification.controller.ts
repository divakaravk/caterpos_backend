import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as NotificationService from './notification.service';

export async function getLogs(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const orderId = req.query['orderId'] as string | undefined;
    const page = req.query['page'] ? parseInt(req.query['page'] as string) : 1;
    const limit = req.query['limit'] ? parseInt(req.query['limit'] as string) : 20;
    const result = await NotificationService.getNotificationLogs(req.user!.companyId, orderId, page, limit);
    res.json(result);
  } catch (err) { next(err); }
}

export async function sendManual(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { orderId, type, templateKey, vars, fcmToken, phone } = req.body;
    await NotificationService.sendNotification({ companyId: req.user!.companyId, orderId, type, templateKey, vars, fcmToken, phone });
    res.json({ message: 'Notification sent' });
  } catch (err) { next(err); }
}
