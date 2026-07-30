"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const errorHandler_1 = require("./middleware/errorHandler");
const responseEnvelope_1 = require("./middleware/responseEnvelope");
const auth_routes_1 = __importDefault(require("./modules/auth/auth.routes"));
const customer_routes_1 = __importDefault(require("./modules/customers/customer.routes"));
const category_routes_1 = __importDefault(require("./modules/categories/category.routes"));
const menu_routes_1 = __importDefault(require("./modules/menu/menu.routes"));
const staff_routes_1 = __importDefault(require("./modules/staff/staff.routes"));
const salary_routes_1 = __importDefault(require("./modules/salary/salary.routes"));
const payment_routes_1 = __importDefault(require("./modules/payments/payment.routes"));
const company_routes_1 = __importDefault(require("./modules/companies/company.routes"));
const order_routes_1 = __importDefault(require("./modules/orders/order.routes"));
const contractor_routes_1 = __importDefault(require("./modules/contractors/contractor.routes"));
const grocery_routes_1 = __importDefault(require("./modules/grocery/grocery.routes"));
const session_routes_1 = __importDefault(require("./modules/sessions/session.routes"));
const venue_routes_1 = __importDefault(require("./modules/venues/venue.routes"));
// REDESIGN: these modules reference the pre-session schema and are re-enabled in their steps.
// import deliveryRoutes from './modules/deliveries/delivery.routes';  // removed → sessions (Step 6)
// import notificationRoutes from './modules/notifications/notification.routes'; // Step 8
const report_routes_1 = __importDefault(require("./modules/reports/report.routes"));
const platform_routes_1 = __importDefault(require("./modules/platform/platform.routes"));
const supplier_type_routes_1 = __importDefault(require("./modules/supplier-types/supplier-type.routes"));
const contractor_type_routes_1 = __importDefault(require("./modules/contractor-types/contractor-type.routes"));
const supplier_routes_1 = __importDefault(require("./modules/suppliers/supplier.routes"));
const contractor_profile_routes_1 = __importDefault(require("./modules/contractor-profiles/contractor-profile.routes"));
const app = (0, express_1.default)();
app.use((0, helmet_1.default)());
app.use((0, compression_1.default)());
app.use((0, cors_1.default)({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
// Wrap all responses in { success, message, data }
app.use(responseEnvelope_1.responseEnvelope);
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'CaterPOS API', timestamp: new Date().toISOString() });
});
app.use('/api/auth', auth_routes_1.default);
app.use('/api/companies', company_routes_1.default);
app.use('/api/platform', platform_routes_1.default);
app.use('/api/customers', customer_routes_1.default);
app.use('/api/categories', category_routes_1.default);
app.use('/api/supplier-types', supplier_type_routes_1.default);
app.use('/api/contractor-types', contractor_type_routes_1.default);
app.use('/api/suppliers', supplier_routes_1.default);
app.use('/api/contractor-profiles', contractor_profile_routes_1.default);
app.use('/api/menu', menu_routes_1.default);
app.use('/api/staff', staff_routes_1.default);
app.use('/api/salary', salary_routes_1.default);
app.use('/api/payments', payment_routes_1.default);
// Per-order sub-resources — registered before the general `/api/orders` mount
// so `/api/orders/:orderId/contractor` and `/.../grocery` match here first.
app.use('/api/orders/:orderId/contractor', contractor_routes_1.default);
app.use('/api/orders/:orderId/grocery', grocery_routes_1.default);
app.use('/api/orders', order_routes_1.default);
app.use('/api/sessions', session_routes_1.default);
app.use('/api/venues', venue_routes_1.default);
// REDESIGN: re-enabled per step.
// app.use('/api/deliveries', deliveryRoutes);     // removed → sessions (Step 6)
// app.use('/api/notifications', notificationRoutes); // Step 8
app.use('/api/reports', report_routes_1.default);
app.use(errorHandler_1.notFound);
app.use(errorHandler_1.errorHandler);
exports.default = app;
