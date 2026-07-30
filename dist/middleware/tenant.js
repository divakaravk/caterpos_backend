"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireTenant = requireTenant;
function requireTenant(req, res, next) {
    if (!req.user?.companyId) {
        res.status(403).json({ error: 'No company context. This endpoint requires a company-scoped login.' });
        return;
    }
    next();
}
