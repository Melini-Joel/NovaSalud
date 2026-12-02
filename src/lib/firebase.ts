import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// ============================================================
//  PEGÁ ACÁ LOS DATOS DE TU APP WEB DE FIREBASE
//  Firebase Console > ⚙️ Configuración del proyecto > General >
//  "Tus apps" > App web > Configuración del SDK (firebaseConfig)
// ============================================================
const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
};

// Evita inicializar Firebase dos veces cuando Next.js recarga el código
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);
