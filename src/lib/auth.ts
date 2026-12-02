import {
  createUserWithEmailAndPassword,
  getAuth,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Usuario } from "@/types";

/** Instancia de Firebase Authentication (usa la misma app que Firestore). */
export function auth() {
  return getAuth(db.app);
}

export interface DatosRegistro {
  nombre: string;
  dni: string;
  telefono: string;
  email: string;
  password: string;
}

/** Crea el perfil de paciente en la colección "usuarios". */
export async function crearPerfil(
  uid: string,
  datos: Pick<DatosRegistro, "nombre" | "dni" | "telefono" | "email">
): Promise<void> {
  const perfil: Omit<Usuario, "uid"> = {
    nombre: datos.nombre.trim(),
    dni: datos.dni,
    telefono: datos.telefono.trim(),
    email: datos.email.trim().toLowerCase(),
    rol: "paciente", // los roles de profesional/admin los asigna un administrador
    profesionalId: null,
    creadoEn: new Date().toISOString(),
  };
  await setDoc(doc(db, "usuarios", uid), perfil);
}

/** Registro de pacientes: crea la cuenta y su perfil en la colección "usuarios". */
export async function registrar(datos: DatosRegistro): Promise<void> {
  const cred = await createUserWithEmailAndPassword(auth(), datos.email.trim(), datos.password);
  await updateProfile(cred.user, { displayName: datos.nombre.trim() });
  await crearPerfil(cred.user.uid, datos);
}

export function ingresar(email: string, password: string) {
  return signInWithEmailAndPassword(auth(), email.trim(), password);
}

export function recuperarClave(email: string) {
  return sendPasswordResetEmail(auth(), email.trim());
}

export function salir() {
  return signOut(auth());
}

/** Traduce los errores de Firebase a mensajes claros en español. */
export function mensajeDeError(e: unknown): string {
  const code = (e as { code?: string })?.code ?? "";
  const mensajes: Record<string, string> = {
    "auth/invalid-credential": "Email o contraseña incorrectos.",
    "auth/wrong-password": "Email o contraseña incorrectos.",
    "auth/user-not-found": "No existe una cuenta con ese email.",
    "auth/email-already-in-use": "Ya existe una cuenta con ese email. Iniciá sesión.",
    "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
    "auth/invalid-email": "El email no es válido.",
    "auth/too-many-requests": "Demasiados intentos. Esperá unos minutos y probá de nuevo.",
    "auth/network-request-failed": "Sin conexión. Revisá tu internet.",
    "auth/configuration-not-found":
      "Falta activar el inicio de sesión con email en Firebase (Authentication > Método de acceso).",
    "auth/operation-not-allowed":
      "Falta activar el inicio de sesión con email en Firebase (Authentication > Método de acceso).",
    "auth/invalid-api-key": "Faltan los datos de Firebase en src/lib/firebase.ts.",
    "permission-denied":
      "No tenés permiso para hacer esto. Revisá que las reglas de firestore.rules estén publicadas.",
    unavailable: "No se pudo conectar con Firebase. Revisá tu conexión.",
  };
  if (mensajes[code]) return mensajes[code];
  if (e instanceof Error && !code) return e.message;
  return "Ocurrió un error. Probá de nuevo.";
}
