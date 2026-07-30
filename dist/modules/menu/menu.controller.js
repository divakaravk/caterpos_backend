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
exports.listMenuItems = listMenuItems;
exports.createMenuItem = createMenuItem;
exports.getMenuItem = getMenuItem;
exports.updateMenuItem = updateMenuItem;
exports.deleteMenuItem = deleteMenuItem;
exports.toggleAvailability = toggleAvailability;
const MenuService = __importStar(require("./menu.service"));
async function listMenuItems(req, res, next) {
    try {
        const categoryId = req.query['categoryId'];
        const available = req.query['available'] === 'true';
        const items = await MenuService.listMenuItems(req.user.companyId, categoryId, available);
        res.json(items);
    }
    catch (err) {
        next(err);
    }
}
async function createMenuItem(req, res, next) {
    try {
        if (req.user.role === 'CATEGORY_OWNER') {
            // Category is optional for everyone else, but a category owner's items
            // always belong to their own category — default it rather than letting
            // them create an uncategorized (unmanageable-by-them) item.
            req.body.categoryId = req.body.categoryId ?? req.user.categoryId ?? null;
            if (req.body.categoryId !== req.user.categoryId) {
                res.status(403).json({ error: 'You can only add items to your own category' });
                return;
            }
        }
        const item = await MenuService.createMenuItem(req.user.companyId, req.body);
        res.status(201).json(item);
    }
    catch (err) {
        next(err);
    }
}
async function getMenuItem(req, res, next) {
    try {
        const item = await MenuService.getMenuItemById(req.user.companyId, req.params['id']);
        res.json(item);
    }
    catch (err) {
        next(err);
    }
}
async function updateMenuItem(req, res, next) {
    try {
        if (req.user.role === 'CATEGORY_OWNER') {
            const existing = await MenuService.getMenuItemById(req.user.companyId, req.params['id']);
            const targetCategoryId = req.body.categoryId ?? existing.categoryId;
            if (existing.categoryId !== req.user.categoryId || targetCategoryId !== req.user.categoryId) {
                res.status(403).json({ error: 'You can only edit items in your own category' });
                return;
            }
        }
        const item = await MenuService.updateMenuItem(req.user.companyId, req.params['id'], req.body);
        res.json(item);
    }
    catch (err) {
        next(err);
    }
}
async function deleteMenuItem(req, res, next) {
    try {
        await MenuService.deleteMenuItem(req.user.companyId, req.params['id']);
        res.json({ message: 'Menu item deactivated' });
    }
    catch (err) {
        next(err);
    }
}
async function toggleAvailability(req, res, next) {
    try {
        const item = await MenuService.toggleAvailability(req.user.companyId, req.params['id'], req.body.isAvailable);
        res.json(item);
    }
    catch (err) {
        next(err);
    }
}
