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
const tenant_1 = require("../../middleware/tenant");
const roleGuard_1 = require("../../middleware/roleGuard");
const validate_1 = require("../../middleware/validate");
const contractor_profile_schema_1 = require("./contractor-profile.schema");
const ContractorProfileController = __importStar(require("./contractor-profile.controller"));
const router = (0, express_1.Router)();
router.use(auth_1.authenticate, tenant_1.requireTenant);
router.get('/', ContractorProfileController.listContractorProfiles);
router.get('/:id', ContractorProfileController.getContractorProfile);
router.post('/', roleGuard_1.requireCompanyAdmin, (0, validate_1.validate)(contractor_profile_schema_1.createContractorProfileSchema), ContractorProfileController.createContractorProfile);
router.put('/:id', roleGuard_1.requireCompanyAdmin, (0, validate_1.validate)(contractor_profile_schema_1.updateContractorProfileSchema), ContractorProfileController.updateContractorProfile);
router.patch('/:id/active', roleGuard_1.requireCompanyAdmin, ContractorProfileController.toggleContractorProfileActive);
exports.default = router;
