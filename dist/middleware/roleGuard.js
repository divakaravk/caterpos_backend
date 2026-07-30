"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = requireRole;
exports.requirePlatformAdmin = requirePlatformAdmin;
exports.requireCompanyOwner = requireCompanyOwner;
exports.requireCompanyAdmin = requireCompanyAdmin;
exports.requireSuperAdmin = requireSuperAdmin;
function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ error: 'Unauthenticated' });
            return;
        }
        if (!roles.includes(req.user.role)) {
            res.status(403).json({ error: `Access denied. Required role: ${roles.join(' or ')}` });
            return;
        }
        next();
    };
}
function requirePlatformAdmin(req, res, next) {
    requireRole('PLATFORM_ADMIN')(req, res, next);
}
function requireCompanyOwner(req, res, next) {
    requireRole('PLATFORM_ADMIN', 'COMPANY_OWNER')(req, res, next);
}
function requireCompanyAdmin(req, res, next) {
    requireRole('PLATFORM_ADMIN', 'COMPANY_OWNER', 'COMPANY_ADMIN')(req, res, next);
}
function requireSuperAdmin(req, res, next) {
    requireCompanyAdmin(req, res, next);
}
