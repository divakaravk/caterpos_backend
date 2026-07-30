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
exports.listContractorTypes = listContractorTypes;
exports.createContractorType = createContractorType;
exports.updateContractorType = updateContractorType;
exports.deleteContractorType = deleteContractorType;
const ContractorTypeService = __importStar(require("./contractor-type.service"));
async function listContractorTypes(req, res, next) {
    try {
        const includeInactive = req.query['includeInactive'] === 'true';
        const types = await ContractorTypeService.listContractorTypes(req.user.companyId, includeInactive);
        res.json(types);
    }
    catch (err) {
        next(err);
    }
}
async function createContractorType(req, res, next) {
    try {
        const type = await ContractorTypeService.createContractorType(req.user.companyId, req.body);
        res.status(201).json(type);
    }
    catch (err) {
        next(err);
    }
}
async function updateContractorType(req, res, next) {
    try {
        const type = await ContractorTypeService.updateContractorType(req.user.companyId, req.params['id'], req.body);
        res.json(type);
    }
    catch (err) {
        next(err);
    }
}
async function deleteContractorType(req, res, next) {
    try {
        await ContractorTypeService.deleteContractorType(req.user.companyId, req.params['id']);
        res.json({ message: 'Contractor type deactivated' });
    }
    catch (err) {
        next(err);
    }
}
