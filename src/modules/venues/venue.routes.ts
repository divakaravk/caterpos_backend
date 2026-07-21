import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { validate } from '../../middleware/validate';
import { createVenueSchema, updateVenueSchema } from './venue.schema';
import * as VenueController from './venue.controller';

const router = Router();

router.use(authenticate, requireTenant);

router.get('/', VenueController.listVenues);
router.post('/', validate(createVenueSchema), VenueController.createVenue);
router.get('/:id', VenueController.getVenue);
router.put('/:id', validate(updateVenueSchema), VenueController.updateVenue);
router.patch('/:id/active', VenueController.toggleActive);

export default router;
