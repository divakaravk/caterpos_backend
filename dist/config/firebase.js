"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFirebaseApp = getFirebaseApp;
exports.messaging = messaging;
const app_1 = require("firebase-admin/app");
const messaging_1 = require("firebase-admin/messaging");
let firebaseApp = null;
function getFirebaseApp() {
    if (!firebaseApp) {
        const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
        if (!process.env.FIREBASE_PROJECT_ID || !privateKey || !process.env.FIREBASE_CLIENT_EMAIL
            || privateKey.includes('CHANGE_ME')) {
            console.warn('[Firebase] Missing credentials — push notifications disabled');
            return null;
        }
        if ((0, app_1.getApps)().length === 0) {
            firebaseApp = (0, app_1.initializeApp)({
                credential: (0, app_1.cert)({
                    projectId: process.env.FIREBASE_PROJECT_ID,
                    privateKey,
                    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                }),
            });
        }
        else {
            firebaseApp = (0, app_1.getApps)()[0];
        }
    }
    return firebaseApp;
}
function messaging() {
    const app = getFirebaseApp();
    if (!app)
        return null;
    return (0, messaging_1.getMessaging)(app);
}
