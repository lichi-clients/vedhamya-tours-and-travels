import fs from "node:fs";
import path from "node:path";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!projectId || !clientEmail || !privateKey) {
  console.error(
    "Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, or FIREBASE_PRIVATE_KEY in environment / .env.local."
  );
  process.exit(1);
}

if (getApps().length === 0) {
  initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

const db = getFirestore();
const seedDir = path.resolve(process.cwd(), "data", "seed");

function readJson<T>(filename: string): T {
  return JSON.parse(fs.readFileSync(path.join(seedDir, filename), "utf8")) as T;
}

async function seed() {
  console.log(`Seeding Firestore project "${projectId}"...`);

  const settings = readJson<Record<string, unknown>>("settings.json");
  await db.collection("settings").doc("site").set(settings, { merge: true });
  console.log("  ✓ settings/site");

  const collections = [
    { name: "vehicles", file: "vehicles.json" },
    { name: "tours", file: "tours.json" },
    { name: "services", file: "services.json" },
    { name: "testimonials", file: "testimonials.json" },
    { name: "gallery", file: "gallery.json" },
    { name: "drivers", file: "drivers.json" },
  ];

  for (const col of collections) {
    const items = readJson<Array<{ id: string } & Record<string, unknown>>>(col.file);
    const batch = db.batch();
    for (const item of items) {
      const { id, ...rest } = item;
      const ref = db.collection(col.name).doc(id);
      batch.set(ref, rest, { merge: true });
    }
    await batch.commit();
    console.log(`  ✓ ${col.name} (${items.length} docs)`);
  }

  console.log("Firestore seed complete.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
