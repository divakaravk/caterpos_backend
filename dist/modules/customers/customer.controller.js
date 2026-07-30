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
exports.listCustomers = listCustomers;
exports.createCustomer = createCustomer;
exports.getCustomer = getCustomer;
exports.updateCustomer = updateCustomer;
exports.addAddress = addAddress;
exports.updateAddress = updateAddress;
const CustomerService = __importStar(require("./customer.service"));
async function listCustomers(req, res, next) {
    try {
        const search = req.query['search'];
        const page = req.query['page'] ? parseInt(req.query['page']) : 1;
        const limit = req.query['limit'] ? parseInt(req.query['limit']) : 20;
        const result = await CustomerService.listCustomers(req.user.companyId, search, page, limit);
        res.json(result);
    }
    catch (err) {
        next(err);
    }
}
async function createCustomer(req, res, next) {
    try {
        const customer = await CustomerService.createCustomer(req.user.companyId, req.body);
        res.status(201).json(customer);
    }
    catch (err) {
        next(err);
    }
}
async function getCustomer(req, res, next) {
    try {
        const customer = await CustomerService.getCustomerById(req.user.companyId, req.params['id']);
        res.json(customer);
    }
    catch (err) {
        next(err);
    }
}
async function updateCustomer(req, res, next) {
    try {
        const customer = await CustomerService.updateCustomer(req.user.companyId, req.params['id'], req.body);
        res.json(customer);
    }
    catch (err) {
        next(err);
    }
}
async function addAddress(req, res, next) {
    try {
        const address = await CustomerService.addAddress(req.user.companyId, req.params['id'], req.body);
        res.status(201).json(address);
    }
    catch (err) {
        next(err);
    }
}
async function updateAddress(req, res, next) {
    try {
        const address = await CustomerService.updateAddress(req.user.companyId, req.params['id'], req.params['addressId'], req.body);
        res.json(address);
    }
    catch (err) {
        next(err);
    }
}
