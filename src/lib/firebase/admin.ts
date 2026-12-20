import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import {
  getFirestore,
  initializeFirestore,
  type Firestore,
} from "firebase-admin/firestore";

interface FirebaseAdminSingleton {
  app: App;
  db: Firestore;
  auth: Auth;
}

const globalForFirebase = globalThis as typeof globalThis & {
  __vedhamyaFirebaseAdmin?: FirebaseAdminSingleton;
};

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY
  );
}

function getOrCreateSingleton(): FirebaseAdminSingleton | null {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }

  if (globalForFirebase.__vedhamyaFirebaseAdmin) {
    return globalForFirebase.__vedhamyaFirebaseAdmin;
  }

  const existingApps = getApps();
  const app =
    existingApps.length > 0
      ? existingApps[0]!
      : initializeApp({
          credential: cert({
            projectId: process.env.FIREBASE_PROJECT_ID!,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
            privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, "\n"),
          }),
        });

  let db: Firestore;
  try {
    db = initializeFirestore(app, { preferRest: true });
  } catch {
    db = getFirestore(app);
  }

  const auth = getAuth(app);
  globalForFirebase.__vedhamyaFirebaseAdmin = { app, db, auth };
  return globalForFirebase.__vedhamyaFirebaseAdmin;
}

export function getAdminFirestore(): Firestore | null {
  return getOrCreateSingleton()?.db ?? null;
}

export function getAdminAuth(): Auth | null {
  return getOrCreateSingleton()?.auth ?? null;
}
