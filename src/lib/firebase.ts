import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

// Conexión a Firebase con el SDK de administrador (solo corre en el servidor).
// Las credenciales salen de la cuenta de servicio y se cargan en .env.local:
//   FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY
// Si existe FIRESTORE_EMULATOR_HOST, se conecta al emulador local en lugar de la nube.

function iniciarApp(): App {
  const existente = getApps()[0];
  if (existente) return existente;

  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new Error("Falta FIREBASE_PROJECT_ID en .env.local");
  }

  // Con el emulador no hacen falta credenciales
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    return initializeApp({ projectId });
  }

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  // En .env la clave viene con "\n" escritos como texto: los convertimos en saltos de línea reales
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!clientEmail || !privateKey) {
    throw new Error("Faltan FIREBASE_CLIENT_EMAIL o FIREBASE_PRIVATE_KEY en .env.local");
  }

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

let db: Firestore | null = null;

export function getDb(): Firestore {
  if (!db) db = getFirestore(iniciarApp());
  return db;
}
