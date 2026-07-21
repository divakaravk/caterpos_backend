import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';

import { errorHandler, notFound } from './middleware/errorHandler';
import { responseEnvelope } from './middleware/responseEnvelope';

import authRoutes from './modules/auth/auth.routes';
import customerRoutes from './modules/customers/customer.routes';
import categoryRoutes from './modules/categories/category.routes';
import menuRoutes from './modules/menu/menu.routes';
import staffRoutes from './modules/staff/staff.routes';
import salaryRoutes from './modules/salary/salary.routes';
import paymentRoutes from './modules/payments/payment.routes';
import companyRoutes from './modules/companies/company.routes';
import orderRoutes from './modules/orders/order.routes';
import contractorRoutes from './modules/contractors/contractor.routes';
import groceryRoutes from './modules/grocery/grocery.routes';
import sessionRoutes from './modules/sessions/session.routes';
import venueRoutes from './modules/venues/venue.routes';
// REDESIGN: these modules reference the pre-session schema and are re-enabled in their steps.
// import deliveryRoutes from './modules/deliveries/delivery.routes';  // removed → sessions (Step 6)
// import notificationRoutes from './modules/notifications/notification.routes'; // Step 8
import reportRoutes from './modules/reports/report.routes';
import platformRoutes from './modules/platform/platform.routes';
import supplierTypeRoutes from './modules/supplier-types/supplier-type.routes';
import contractorTypeRoutes from './modules/contractor-types/contractor-type.routes';
import supplierRoutes from './modules/suppliers/supplier.routes';
import contractorProfileRoutes from './modules/contractor-profiles/contractor-profile.routes';

const app = express();

app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Wrap all responses in { success, message, data }
app.use(responseEnvelope);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'CaterPOS API', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/platform', platformRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/supplier-types', supplierTypeRoutes);
app.use('/api/contractor-types', contractorTypeRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/contractor-profiles', contractorProfileRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/salary', salaryRoutes);
app.use('/api/payments', paymentRoutes);
// Per-order sub-resources — registered before the general `/api/orders` mount
// so `/api/orders/:orderId/contractor` and `/.../grocery` match here first.
app.use('/api/orders/:orderId/contractor', contractorRoutes);
app.use('/api/orders/:orderId/grocery', groceryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/venues', venueRoutes);
// REDESIGN: re-enabled per step.
// app.use('/api/deliveries', deliveryRoutes);     // removed → sessions (Step 6)
// app.use('/api/notifications', notificationRoutes); // Step 8
app.use('/api/reports', reportRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
