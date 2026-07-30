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
exports.listContractorProfiles = listContractorProfiles;
exports.getContractorProfile = getContractorProfile;
exports.createContractorProfile = createContractorProfile;
exports.updateContractorProfile = updateContractorProfile;
exports.toggleContractorProfileActive = toggleContractorProfileActive;
const ContractorProfileService = __importStar(require("./contractor-profile.service"));
async function listContractorProfiles(req, res, next) {
    try {
        const contractorTypeId = req.query['contractorTypeId'];
        const search = req.query['search'];
        const includeInactive = req.query['includeInactive'] === 'true';
        const profiles = await ContractorProfileService.listContractorProfiles(req.user.companyId, { contractorTypeId, search, includeInactive });
        res.json(profiles);
    }
    catch (err) {
        next(err);
    }
}
async function getContractorProfile(req, res, next) {
    try {
        const profile = await ContractorProfileService.getContractorProfileById(req.user.companyId, req.params['id']);
        res.json(profile);
    }
    catch (err) {
        next(err);
    }
}
async function createContractorProfile(req, res, next) {
    try {
        const profile = await ContractorProfileService.createContractorProfile(req.user.companyId, req.body);
        res.status(201).json(profile);
    }
    catch (err) {
        next(err);
    }
}
async function updateContractorProfile(req, res, next) {
    try {
        const profile = await ContractorProfileService.updateContractorProfile(req.user.companyId, req.params['id'], req.body);
        res.json(profile);
    }
    catch (err) {
        next(err);
    }
}
async function toggleContractorProfileActive(req, res, next) {
    try {
        const profile = await ContractorProfileService.toggleContractorProfileActive(req.user.companyId, req.params['id']);
        res.json(profile);
    }
    catch (err) {
        next(err);
    }
}
