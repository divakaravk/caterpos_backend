"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listVenues = listVenues;
exports.createVenue = createVenue;
exports.getVenueById = getVenueById;
exports.updateVenue = updateVenue;
exports.toggleActive = toggleActive;
const database_1 = __importDefault(require("../../config/database"));
async function listVenues(companyId, search) {
    const where = { companyId };
    if (search) {
        where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { city: { contains: search, mode: 'insensitive' } },
        ];
    }
    return database_1.default.venue.findMany({ where, orderBy: { name: 'asc' } });
}
async function createVenue(companyId, data) {
    return database_1.default.venue.create({ data: { ...data, companyId } });
}
async function getVenueById(companyId, id) {
    const venue = await database_1.default.venue.findFirst({ where: { id, companyId } });
    if (!venue) {
        const err = new Error('Venue not found');
        err.status = 404;
        throw err;
    }
    return venue;
}
async function updateVenue(companyId, id, data) {
    // Guard tenant ownership before mutating (update-by-id alone ignores companyId).
    await getVenueById(companyId, id);
    return database_1.default.venue.update({ where: { id }, data });
}
async function toggleActive(companyId, id) {
    const venue = await getVenueById(companyId, id);
    return database_1.default.venue.update({ where: { id }, data: { isActive: !venue.isActive } });
}
