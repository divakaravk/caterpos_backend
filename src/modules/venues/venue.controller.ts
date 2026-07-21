import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as VenueService from './venue.service';

export async function listVenues(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const search = req.query['search'] as string | undefined;
    const venues = await VenueService.listVenues(req.user!.companyId, search);
    res.json(venues);
  } catch (err) { next(err); }
}

export async function createVenue(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const venue = await VenueService.createVenue(req.user!.companyId, req.body);
    res.status(201).json(venue);
  } catch (err) { next(err); }
}

export async function getVenue(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const venue = await VenueService.getVenueById(req.user!.companyId, req.params['id'] as string);
    res.json(venue);
  } catch (err) { next(err); }
}

export async function updateVenue(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const venue = await VenueService.updateVenue(req.user!.companyId, req.params['id'] as string, req.body);
    res.json(venue);
  } catch (err) { next(err); }
}

export async function toggleActive(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const venue = await VenueService.toggleActive(req.user!.companyId, req.params['id'] as string);
    res.json(venue);
  } catch (err) { next(err); }
}
