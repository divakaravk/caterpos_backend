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
const validate_1 = require("../../middleware/validate");
const order_schema_1 = require("./order.schema");
const OrderController = __importStar(require("./order.controller"));
const router = (0, express_1.Router)();
router.use(auth_1.authenticate, tenant_1.requireTenant);
router.get('/', OrderController.listOrders);
router.post('/', (0, validate_1.validate)(order_schema_1.createOrderSchema), OrderController.createOrder);
router.get('/:id', OrderController.getOrder);
// Full re-edit of a draft/confirmed order from the wizard (sessions + dishes).
router.put('/:id', (0, validate_1.validate)(order_schema_1.reviseOrderSchema), OrderController.reviseOrder);
router.patch('/:id/status', (0, validate_1.validate)(order_schema_1.updateStatusSchema), OrderController.updateStatus);
router.post('/:id/confirm', OrderController.confirmOrder);
router.post('/:id/cancel', OrderController.cancelOrder);
router.post('/:id/complete', OrderController.completeOrder);
exports.default = router;
