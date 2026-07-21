import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as CustomerService from './customer.service';

export async function listCustomers(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const search = req.query['search'] as string | undefined;
    const page = req.query['page'] ? parseInt(req.query['page'] as string) : 1;
    const limit = req.query['limit'] ? parseInt(req.query['limit'] as string) : 20;
    const result = await CustomerService.listCustomers(req.user!.companyId, search, page, limit);
    res.json(result);
  } catch (err) { next(err); }
}

export async function createCustomer(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const customer = await CustomerService.createCustomer(req.user!.companyId, req.body);
    res.status(201).json(customer);
  } catch (err) { next(err); }
}

export async function getCustomer(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const customer = await CustomerService.getCustomerById(req.user!.companyId, req.params['id'] as string);
    res.json(customer);
  } catch (err) { next(err); }
}

export async function updateCustomer(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const customer = await CustomerService.updateCustomer(req.user!.companyId, req.params['id'] as string, req.body);
    res.json(customer);
  } catch (err) { next(err); }
}

export async function addAddress(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const address = await CustomerService.addAddress(req.user!.companyId, req.params['id'] as string, req.body);
    res.status(201).json(address);
  } catch (err) { next(err); }
}

export async function updateAddress(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const address = await CustomerService.updateAddress(req.user!.companyId, req.params['id'] as string, req.params['addressId'] as string, req.body);
    res.json(address);
  } catch (err) { next(err); }
}
