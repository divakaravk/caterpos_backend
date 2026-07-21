import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as CategoryService from './category.service';

export async function listCategories(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const includeInactive = req.query['includeInactive'] === 'true';
    const categories = await CategoryService.listCategories(req.user!.companyId, includeInactive);
    res.json(categories);
  } catch (err) { next(err); }
}

export async function createCategory(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const category = await CategoryService.createCategory(req.user!.companyId, req.body);
    res.status(201).json(category);
  } catch (err) { next(err); }
}

export async function updateCategory(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const category = await CategoryService.updateCategory(req.user!.companyId, req.params['id'] as string, req.body);
    res.json(category);
  } catch (err) { next(err); }
}

export async function deleteCategory(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await CategoryService.deleteCategory(req.user!.companyId, req.params['id'] as string);
    res.json({ message: 'Category deactivated' });
  } catch (err) { next(err); }
}
