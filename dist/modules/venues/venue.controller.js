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
exports.listVenues = listVenues;
exports.createVenue = createVenue;
exports.getVenue = getVenue;
exports.updateVenue = updateVenue;
exports.toggleActive = toggleActive;
const VenueService = __importStar(require("./venue.service"));
async function listVenues(req, res, next) {
    try {
        const search = req.query['search'];
        const venues = await VenueService.listVenues(req.user.companyId, search);
        res.json(venues);
    }
    catch (err) {
        next(err);
    }
}
async function createVenue(req, res, next) {
    try {
        const venue = await VenueService.createVenue(req.user.companyId, req.body);
        res.status(201).json(venue);
    }
    catch (err) {
        next(err);
    }
}
async function getVenue(req, res, next) {
    try {
        const venue = await VenueService.getVenueById(req.user.companyId, req.params['id']);
        res.json(venue);
    }
    catch (err) {
        next(err);
    }
}
async function updateVenue(req, res, next) {
    try {
        const venue = await VenueService.updateVenue(req.user.companyId, req.params['id'], req.body);
        res.json(venue);
    }
    catch (err) {
        next(err);
    }
}
async function toggleActive(req, res, next) {
    try {
        const venue = await VenueService.toggleActive(req.user.companyId, req.params['id']);
        res.json(venue);
    }
    catch (err) {
        next(err);
    }
}
