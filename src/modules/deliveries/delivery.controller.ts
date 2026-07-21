import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as DeliveryService from './delivery.service';

export async function listDeliveries(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const staffId = req.user!.role === 'DELIVERY_STAFF'
      ? req.user!.staffId
      : (req.query['staffId'] as string | undefined);
    const result = await DeliveryService.listDeliveries(req.user!.companyId, {
      date: req.query['date'] as string,
      slot: req.query['slot'] as string,
      status: req.query['status'] as string,
      staffId,
      page: req.query['page'] ? parseInt(req.query['page'] as string) : 1,
      limit: req.query['limit'] ? parseInt(req.query['limit'] as string) : 20,
    });
    res.json(result);
  } catch (err) { next(err); }
}

export async function createDelivery(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const delivery = await DeliveryService.createDelivery(req.body, req.user!.companyId);
    res.status(201).json(delivery);
  } catch (err) { next(err); }
}

export async function getDelivery(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const delivery = await DeliveryService.getDeliveryById(req.params['id'] as string, req.user!.companyId);
    res.json(delivery);
  } catch (err) { next(err); }
}

export async function updateDelivery(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const delivery = await DeliveryService.updateDelivery(req.params['id'] as string, req.user!.companyId, req.body);
    res.json(delivery);
  } catch (err) { next(err); }
}

export async function updateStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const delivery = await DeliveryService.updateDeliveryStatus(req.params['id'] as string, req.user!.companyId, req.body.status);
    res.json(delivery);
  } catch (err) { next(err); }
}

export async function assignStaff(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const delivery = await DeliveryService.assignStaff(req.params['id'] as string, req.user!.companyId, req.body.assignedStaffId);
    res.json(delivery);
  } catch (err) { next(err); }
}

export async function getTodayDeliveries(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const deliveries = await DeliveryService.getTodayDeliveries(req.user!.companyId);
    res.json(deliveries);
  } catch (err) { next(err); }
}
