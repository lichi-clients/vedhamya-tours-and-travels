import type { App } from "firebase-admin/app";
import type { Auth } from "firebase-admin/auth";
import type { Firestore } from "firebase-admin/firestore";

export type FirebaseAdminErrorCode =
  | "ENV_MISSING"
  | "FIREBASE_ADMIN_INIT_FAILED";

export class FirebaseAdminError extends Error {
  readonly code: FirebaseAdminErrorCode;
  readonly moduleName?: string;
  readonly missingEnvVars?: string[];

  constructor(
    code: FirebaseAdminErrorCode,
    message: string,
    options?: {
      moduleName?: string;
      missingEnvVars?: string[];
    }
  ) {
    super(message);
    this.name = "FirebaseAdminError";
    this.code = code;
    this.moduleName = options?.moduleName;
    this.missingEnvVars = options?.missingEnvVars;
  }
}

interface FirebaseAdminSingleton {
  app: App;
  db: Firestore;
  auth: Auth;
}

const globalForFirebase = globalThis as typeof globalThis & {
  __vedhamyaFirebaseAdmin?: FirebaseAdminSingleton;
  __vedhamyaFirebaseAdminPromise?: Promise<FirebaseAdminSingleton>;
};

export function getMissingFirebaseAdminEnvVars(): string[] {
  const missing: string[] = [];
  if (!process.env.FIREBASE_PROJECT_ID) missing.push("FIREBASE_PROJECT_ID");
  if (!process.env.FIREBASE_CLIENT_EMAIL) missing.push("FIREBASE_CLIENT_EMAIL");
  if (!process.env.FIREBASE_PRIVATE_KEY) missing.push("FIREBASE_PRIVATE_KEY");
  return missing;
}

export function isFirebaseAdminConfigured(): boolean {
  return getMissingFirebaseAdminEnvVars().length === 0;
}

async function createSingletonAsync(): Promise<FirebaseAdminSingleton> {
  const missingEnvVars = getMissingFirebaseAdminEnvVars();
  if (missingEnvVars.length > 0) {
    console.error("[firebase-admin]", {
      code: "ENV_MISSING",
      missingEnvVars,
    });
    throw new FirebaseAdminError(
      "ENV_MISSING",
      "Firebase Admin SDK environment variables are missing.",
      { missingEnvVars }
    );
  }

  let currentModule = "firebase-admin/app";
  try {
    const { cert, getApps, initializeApp } = await import("firebase-admin/app");
    const existingApps = getApps();
    const app =
      existingApps.length > 0
        ? existingApps[0]!
        : initializeApp({
            credential: cert({
              projectId: process.env.FIREBASE_PROJECT_ID!,
              clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
              privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(
                /\\n/g,
                "\n"
              ),
            }),
          });

    currentModule = "firebase-admin/firestore";
    const { getFirestore, initializeFirestore } = await import(
      "firebase-admin/firestore"
    );
    let db: Firestore;
    try {
      db = initializeFirestore(app, { preferRest: true });
    } catch {
      db = getFirestore(app);
    }

    currentModule = "firebase-admin/auth";
    const { getAuth } = await import("firebase-admin/auth");
    const auth = getAuth(app);

    const singleton = { app, db, auth };
    globalForFirebase.__vedhamyaFirebaseAdmin = singleton;
    return singleton;
  } catch (error) {
    globalForFirebase.__vedhamyaFirebaseAdminPromise = undefined;
    const errorName = error instanceof Error ? error.name : "Error";
    console.error("[firebase-admin]", {
      code: "FIREBASE_ADMIN_INIT_FAILED",
      module: currentModule,
      errorName,
    });
    throw new FirebaseAdminError(
      "FIREBASE_ADMIN_INIT_FAILED",
      "Failed to initialize Firebase Admin SDK.",
      { moduleName: currentModule }
    );
  }
}

async function getOrCreateSingletonAsync(): Promise<FirebaseAdminSingleton> {
  if (globalForFirebase.__vedhamyaFirebaseAdmin) {
    return globalForFirebase.__vedhamyaFirebaseAdmin;
  }
  if (!globalForFirebase.__vedhamyaFirebaseAdminPromise) {
    globalForFirebase.__vedhamyaFirebaseAdminPromise = createSingletonAsync();
  }
  return globalForFirebase.__vedhamyaFirebaseAdminPromise;
}

export async function getAdminFirestoreAsync(): Promise<Firestore | null> {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }
  const singleton = await getOrCreateSingletonAsync();
  return singleton.db;
}

export async function requireAdminFirestoreAsync(): Promise<Firestore> {
  const singleton = await getOrCreateSingletonAsync();
  return singleton.db;
}

export async function getAdminAuthAsync(): Promise<Auth | null> {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }
  const singleton = await getOrCreateSingletonAsync();
  return singleton.auth;
}

export async function requireAdminAuthAsync(): Promise<Auth> {
  const singleton = await getOrCreateSingletonAsync();
  return singleton.auth;
}

export function getAdminFirestore(): Firestore | null {
  return globalForFirebase.__vedhamyaFirebaseAdmin?.db ?? null;
}

export function getAdminAuth(): Auth | null {
  return globalForFirebase.__vedhamyaFirebaseAdmin?.auth ?? null;
}
