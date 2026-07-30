"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../../middleware/auth");
const roleGuard_1 = require("../../middleware/roleGuard");
const validate_1 = require("../../middleware/validate");
const company_schema_1 = require("./company.schema");
const zod_1 = require("zod");
const CompanyController = __importStar(require("./company.controller"));
const router = (0, express_1.Router)();
// Public — self-service registration for a brand-new business + first owner
router.post('/register', (0, validate_1.validate)(company_schema_1.registerCompanySchema), CompanyController.registerCompany);
// Public — used before login to resolve slug → company name
router.get('/slug/:slug', CompanyController.getCompanyBySlug);
// Authenticated routes
router.post('/', auth_1.authenticate, roleGuard_1.requirePlatformAdmin, (0, validate_1.validate)(company_schema_1.createCompanySchema), CompanyController.createCompany);
router.get('/', auth_1.authenticate, roleGuard_1.requirePlatformAdmin, CompanyController.listCompanies);
router.get('/:id', auth_1.authenticate, CompanyController.getCompany);
router.put('/:id', auth_1.authenticate, roleGuard_1.requireCompanyOwner, (0, validate_1.validate)(company_schema_1.updateCompanySchema), CompanyController.updateCompany);
router.patch('/:id/onboarding-complete', auth_1.authenticate, roleGuard_1.requireCompanyOwner, CompanyController.completeOnboarding);
router.patch('/:id/active', auth_1.authenticate, roleGuard_1.requirePlatformAdmin, (0, validate_1.validate)(zod_1.z.object({ isActive: zod_1.z.boolean() })), CompanyController.setActive);
router.get('/:id/stats', auth_1.authenticate, CompanyController.getStats);
exports.default = router;
