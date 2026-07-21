import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { validate } from '../../middleware/validate';
import { createCustomerSchema, updateCustomerSchema, createAddressSchema, updateAddressSchema } from './customer.schema';
import * as CustomerController from './customer.controller';

const router = Router();

router.use(authenticate, requireTenant);

router.get('/', CustomerController.listCustomers);
router.post('/', validate(createCustomerSchema), CustomerController.createCustomer);
router.get('/:id', CustomerController.getCustomer);
router.put('/:id', validate(updateCustomerSchema), CustomerController.updateCustomer);
router.post('/:id/addresses', validate(createAddressSchema), CustomerController.addAddress);
router.put('/:id/addresses/:addressId', validate(updateAddressSchema), CustomerController.updateAddress);

export default router;
