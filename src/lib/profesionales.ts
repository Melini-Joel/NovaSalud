import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { PROFESIONALES_BASE, profesionalBase } from "@/lib/profesionalesBase";
import type { Profesional } from "@/types";

const col = () => collection(db, "profesionales");

function aProfesional(id: string, data: Record<string, unknown>): Profesional {
  const p = { ...(data as Omit<Profesional, "id">), id };
  return { ...p, uid: p.uid ?? null };
}

/**
 * Todos los profesionales: los del plantel base (src/lib/profesionalesBase.ts)
 * más los cargados en Firestore. Si un profesional base fue editado,
 * gana la versión guardada en Firestore.
 */
export async function listarProfesionales(): Promise<Profesional[]> {
  const snap = await getDocs(col());
  const guardados = new Map(snap.docs.map((d) => [d.id, aProfesional(d.id, d.data())]));
  const base = PROFESIONALES_BASE.filter((p) => !guardados.has(p.id)).map((p) => ({ ...p, uid: null }));
  return [...base, ...guardados.values()].sort(
    (a, b) => a.especialidad.localeCompare(b.especialidad) || a.nombre.localeCompare(b.nombre)
  );
}

/** Buscar profesional por especialidad (solo los que están activos). */
export async function profesionalesPorEspecialidad(especialidad: string): Promise<Profesional[]> {
  const todos = await listarProfesionales();
  return todos.filter((p) => p.activo && p.especialidad === especialidad);
}

export async function obtenerProfesional(id: string): Promise<Profesional | null> {
  const snap = await getDoc(doc(db, "profesionales", id));
  return snap.exists() ? aProfesional(snap.id, snap.data()) : profesionalBase(id);
}

export async function crearProfesional(datos: Omit<Profesional, "id" | "uid">): Promise<string> {
  const ref = doc(col());
  await setDoc(ref, { ...datos, uid: null });
  return ref.id;
}

/** Campos de la agenda que puede editar el propio profesional. */
export type DatosAgenda = Pick<Profesional, "dias" | "horaInicio" | "horaFin" | "duracion" | "activo">;

export async function actualizarAgenda(id: string, agenda: DatosAgenda): Promise<void> {
  await setDoc(doc(db, "profesionales", id), { ...agenda }, { merge: true });
}

/**
 * Solo administradores: también nombre y especialidad.
 * Si es un profesional del plantel base, la primera edición crea su copia en Firestore.
 */
export async function actualizarProfesional(
  id: string,
  datos: Omit<Profesional, "id" | "uid">
): Promise<void> {
  const ref = doc(db, "profesionales", id);
  const existe = (await getDoc(ref)).exists();
  await setDoc(ref, existe ? { ...datos } : { ...datos, uid: null }, { merge: true });
}
