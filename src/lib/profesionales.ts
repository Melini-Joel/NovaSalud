import { addDoc, collection, doc, getDoc, getDocs, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Profesional } from "@/types";

const col = () => collection(db, "profesionales");

function aProfesional(id: string, data: Record<string, unknown>): Profesional {
  return { ...(data as Omit<Profesional, "id">), id };
}

export async function listarProfesionales(): Promise<Profesional[]> {
  const snap = await getDocs(col());
  return snap.docs
    .map((d) => aProfesional(d.id, d.data()))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
}

/** Buscar profesional por especialidad (solo los que están activos). */
export async function profesionalesPorEspecialidad(especialidad: string): Promise<Profesional[]> {
  const todos = await listarProfesionales();
  return todos.filter((p) => p.activo && p.especialidad === especialidad);
}

export async function obtenerProfesional(id: string): Promise<Profesional | null> {
  const snap = await getDoc(doc(db, "profesionales", id));
  return snap.exists() ? aProfesional(snap.id, snap.data()) : null;
}

export async function crearProfesional(datos: Omit<Profesional, "id" | "uid">): Promise<string> {
  const ref = await addDoc(col(), { ...datos, uid: null });
  return ref.id;
}

/** Campos de la agenda que puede editar el propio profesional. */
export type DatosAgenda = Pick<Profesional, "dias" | "horaInicio" | "horaFin" | "duracion" | "activo">;

export async function actualizarAgenda(id: string, agenda: DatosAgenda): Promise<void> {
  await updateDoc(doc(db, "profesionales", id), { ...agenda });
}

/** Solo administradores: también nombre y especialidad. */
export async function actualizarProfesional(
  id: string,
  datos: Omit<Profesional, "id" | "uid">
): Promise<void> {
  await updateDoc(doc(db, "profesionales", id), { ...datos });
}
