"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
exports.errorHandler = errorHandler;
exports.notFound = notFound;
const winston_1 = __importDefault(require("winston"));
exports.logger = winston_1.default.createLogger({
    level: process.env.NODE_ENV === 'production' ? 'warn' : 'debug',
    format: winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.json()),
    transports: [new winston_1.default.transports.Console()],
});
function errorHandler(err, req, res, _next) {
    exports.logger.error({ message: err.message, stack: err.stack, path: req.path, method: req.method });
    if (err.code === 'P2002') {
        res.status(409).json({ error: 'A record with this value already exists' });
        return;
    }
    if (err.code === 'P2025') {
        res.status(404).json({ error: 'Record not found' });
        return;
    }
    const status = err.status || err.statusCode || 500;
    const message = status < 500 ? err.message : 'Internal server error';
    res.status(status).json({ error: message });
}
function notFound(req, res) {
    res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
}
