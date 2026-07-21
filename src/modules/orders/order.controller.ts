import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as OrderService from './order.service';

export async function listOrders(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await OrderService.listOrders(req.user!.companyId, {
      status: req.query['status'] as string,
      customerId: req.query['customerId'] as string,
      dateFrom: req.query['dateFrom'] as string,
      dateTo: req.query['dateTo'] as string,
      page: req.query['page'] ? parseInt(req.query['page'] as string) : 1,
      limit: req.query['limit'] ? parseInt(req.query['limit'] as string) : 20,
    });
    res.json(result);
  } catch (err) { next(err); }
}

export async function createOrder(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await OrderService.createOrder(req.user!.companyId, req.body, req.user!.staffId);
    res.status(201).json(order);
  } catch (err) { next(err); }
}

export async function getOrder(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await OrderService.getOrderById(req.user!.companyId, req.params['id'] as string);
    res.json(order);
  } catch (err) { next(err); }
}

export async function reviseOrder(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await OrderService.reviseOrder(req.user!.companyId, req.params['id'] as string, req.body);
    res.json(order);
  } catch (err) { next(err); }
}

export async function updateStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await OrderService.updateOrderStatus(req.user!.companyId, req.params['id'] as string, req.body.status);
    res.json(order);
  } catch (err) { next(err); }
}

export async function confirmOrder(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await OrderService.updateOrderStatus(req.user!.companyId, req.params['id'] as string, 'CONFIRMED');
    res.json(order);
  } catch (err) { next(err); }
}

export async function cancelOrder(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await OrderService.updateOrderStatus(req.user!.companyId, req.params['id'] as string, 'CANCELLED');
    res.json(order);
  } catch (err) { next(err); }
}

export async function completeOrder(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await OrderService.completeOrder(req.user!.companyId, req.params['id'] as string);
    res.json(order);
  } catch (err) { next(err); }
}
