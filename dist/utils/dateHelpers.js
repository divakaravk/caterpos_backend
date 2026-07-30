"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatDate = formatDate;
exports.formatDateTime = formatDateTime;
exports.isToday = isToday;
exports.isTodayOrFuture = isTodayOrFuture;
exports.daysUntil = daysUntil;
exports.currentYearMonth = currentYearMonth;
const dayjs_1 = __importDefault(require("dayjs"));
const isSameOrAfter_1 = __importDefault(require("dayjs/plugin/isSameOrAfter"));
dayjs_1.default.extend(isSameOrAfter_1.default);
function formatDate(date) {
    return (0, dayjs_1.default)(date).format('DD MMM YYYY');
}
function formatDateTime(date) {
    return (0, dayjs_1.default)(date).format('DD MMM YYYY, hh:mm A');
}
function isToday(date) {
    return (0, dayjs_1.default)(date).isSame((0, dayjs_1.default)(), 'day');
}
function isTodayOrFuture(date) {
    return (0, dayjs_1.default)(date).isSameOrAfter((0, dayjs_1.default)(), 'day');
}
function daysUntil(date) {
    return (0, dayjs_1.default)(date).diff((0, dayjs_1.default)(), 'day');
}
function currentYearMonth() {
    return (0, dayjs_1.default)().format('YYYYMM');
}
