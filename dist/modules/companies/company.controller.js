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
exports.createCompany = createCompany;
exports.registerCompany = registerCompany;
exports.completeOnboarding = completeOnboarding;
exports.listCompanies = listCompanies;
exports.getCompanyBySlug = getCompanyBySlug;
exports.getCompany = getCompany;
exports.updateCompany = updateCompany;
exports.setActive = setActive;
exports.getStats = getStats;
const CompanyService = __importStar(require("./company.service"));
async function createCompany(req, res, next) {
    try {
        const company = await CompanyService.createCompany(req.body);
        res.status(201).json(company);
    }
    catch (err) {
        next(err);
    }
}
async function registerCompany(req, res, next) {
    try {
        const result = await CompanyService.registerCompany(req.body);
        res.locals['message'] = 'Company registered successfully. OTP sent to the owner.';
        res.status(201).json(result);
    }
    catch (err) {
        next(err);
    }
}
async function completeOnboarding(req, res, next) {
    try {
        const id = req.params['id'];
        if (req.user?.role !== 'PLATFORM_ADMIN' && req.user?.companyId !== id) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }
        const company = await CompanyService.completeOnboarding(id);
        res.locals['message'] = 'Onboarding completed';
        res.json(company);
    }
    catch (err) {
        next(err);
    }
}
async function listCompanies(_req, res, next) {
    try {
        const companies = await CompanyService.listCompanies();
        res.json(companies);
    }
    catch (err) {
        next(err);
    }
}
async function getCompanyBySlug(req, res, next) {
    try {
        const company = await CompanyService.getCompanyBySlug(req.params['slug']);
        res.json({ id: company.id, name: company.name, slug: company.slug, logoUrl: company.logoUrl, isActive: company.isActive });
    }
    catch (err) {
        next(err);
    }
}
async function getCompany(req, res, next) {
    try {
        const id = req.params['id'];
        // Company owner can only view their own company
        if (req.user?.role !== 'PLATFORM_ADMIN' && req.user?.companyId !== id) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }
        const company = await CompanyService.getCompanyById(id);
        res.json(company);
    }
    catch (err) {
        next(err);
    }
}
async function updateCompany(req, res, next) {
    try {
        const id = req.params['id'];
        if (req.user?.role !== 'PLATFORM_ADMIN' && req.user?.companyId !== id) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }
        const company = await CompanyService.updateCompany(id, req.body);
        res.json(company);
    }
    catch (err) {
        next(err);
    }
}
async function setActive(req, res, next) {
    try {
        const company = await CompanyService.setCompanyActive(req.params['id'], req.body.isActive);
        res.json(company);
    }
    catch (err) {
        next(err);
    }
}
async function getStats(req, res, next) {
    try {
        const id = req.params['id'];
        if (req.user?.role !== 'PLATFORM_ADMIN' && req.user?.companyId !== id) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }
        const stats = await CompanyService.getCompanyStats(id);
        res.json(stats);
    }
    catch (err) {
        next(err);
    }
}
