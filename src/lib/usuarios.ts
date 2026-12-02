import { collection, doc, getDoc, getDocs, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Rol, Usuario } from "@/types";

export async function obtenerUsuario(uid: string): Promise<Usuario | null> {
  const snap = await getDoc(doc(db, "usuarios", uid));
  return snap.exists() ? ({ ...(snap.data() as Omit<Usuario, "uid">), uid: snap.id }) : null;
}

/** Solo para administradores (lo controlan las reglas de Firestore). */
export async function listarUsuarios(): Promise<Usuario[]> {
  const snap = await getDocs(collection(db, "usuarios"));
  return snap.docs
    .map((d) => ({ ...(d.data() as Omit<Usuario, "uid">), uid: d.id }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
}

/**
 * El administrador asigna el rol de un usuario y, si es profesional,
 * lo vincula con su ficha de la colección "profesionales".
 */
export async function asignarRol(
  usuario: Usuario,
  rol: Rol,
  profesionalId: string | null
): Promise<void> {
  const batch = writeBatch(db);
  const nuevoProfId = rol === "profesional" ? profesionalId : null;

  // Desvincula la ficha anterior si cambió
  if (usuario.profesionalId && usuario.profesionalId !== nuevoProfId) {
    batch.update(doc(db, "profesionales", usuario.profesionalId), { uid: null });
  }
  if (nuevoProfId) {
    batch.update(doc(db, "profesionales", nuevoProfId), { uid: usuario.uid });
  }
  batch.update(doc(db, "usuarios", usuario.uid), { rol, profesionalId: nuevoProfId });
  await batch.commit();
}
