import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as MenuService from './menu.service';

export async function listMenuItems(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const categoryId = req.query['categoryId'] as string | undefined;
    const available = req.query['available'] === 'true';
    const items = await MenuService.listMenuItems(req.user!.companyId, categoryId, available);
    res.json(items);
  } catch (err) { next(err); }
}

export async function createMenuItem(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (req.user!.role === 'CATEGORY_OWNER') {
      // Category is optional for everyone else, but a category owner's items
      // always belong to their own category — default it rather than letting
      // them create an uncategorized (unmanageable-by-them) item.
      req.body.categoryId = req.body.categoryId ?? req.user!.categoryId ?? null;
      if (req.body.categoryId !== req.user!.categoryId) {
        res.status(403).json({ error: 'You can only add items to your own category' });
        return;
      }
    }
    const item = await MenuService.createMenuItem(req.user!.companyId, req.body);
    res.status(201).json(item);
  } catch (err) { next(err); }
}

export async function getMenuItem(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const item = await MenuService.getMenuItemById(req.user!.companyId, req.params['id'] as string);
    res.json(item);
  } catch (err) { next(err); }
}

export async function updateMenuItem(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (req.user!.role === 'CATEGORY_OWNER') {
      const existing = await MenuService.getMenuItemById(req.user!.companyId, req.params['id'] as string);
      const targetCategoryId = req.body.categoryId ?? existing.categoryId;
      if (existing.categoryId !== req.user!.categoryId || targetCategoryId !== req.user!.categoryId) {
        res.status(403).json({ error: 'You can only edit items in your own category' });
        return;
      }
    }
    const item = await MenuService.updateMenuItem(req.user!.companyId, req.params['id'] as string, req.body);
    res.json(item);
  } catch (err) { next(err); }
}

export async function deleteMenuItem(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await MenuService.deleteMenuItem(req.user!.companyId, req.params['id'] as string);
    res.json({ message: 'Menu item deactivated' });
  } catch (err) { next(err); }
}

export async function toggleAvailability(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const item = await MenuService.toggleAvailability(req.user!.companyId, req.params['id'] as string, req.body.isAvailable);
    res.json(item);
  } catch (err) { next(err); }
}
