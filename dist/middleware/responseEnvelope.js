"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.responseEnvelope = responseEnvelope;
/**
 * Wraps every JSON response in a consistent envelope:
 *   success: 200/201 → { success: true,  message, data }
 *   error  : >=400   → { success: false, message, error, data: null }
 *
 * Controllers can set `res.locals.message` before calling res.json() to give an
 * event-specific message (e.g. "Login successful"); otherwise a sensible
 * default is used. The Flutter client logs the full envelope, then unwraps
 * `data` so screen code reads the payload unchanged.
 */
function responseEnvelope(_req, res, next) {
    const originalJson = res.json.bind(res);
    res.json = (body) => {
        const success = res.statusCode < 400;
        if (success) {
            return originalJson({
                success: true,
                message: res.locals['message'] || 'Request successful',
                data: body ?? null,
            });
        }
        const message = res.locals['message'] ||
            (body && (body.error || body.message)) ||
            'Request failed';
        return originalJson({ success: false, message, error: message, data: null });
    };
    next();
}
