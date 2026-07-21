import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getMessaging, Messaging } from 'firebase-admin/messaging';

let firebaseApp: App | null = null;

export function getFirebaseApp(): App | null {
  if (!firebaseApp) {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!process.env.FIREBASE_PROJECT_ID || !privateKey || !process.env.FIREBASE_CLIENT_EMAIL
      || privateKey.includes('CHANGE_ME')) {
      console.warn('[Firebase] Missing credentials — push notifications disabled');
      return null;
    }

    if (getApps().length === 0) {
      firebaseApp = initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          privateKey,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        }),
      });
    } else {
      firebaseApp = getApps()[0];
    }
  }
  return firebaseApp;
}

export function messaging(): Messaging | null {
  const app = getFirebaseApp();
  if (!app) return null;
  return getMessaging(app);
}
