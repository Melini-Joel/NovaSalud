import { collection, doc, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ESPECIALIDADES } from "@/lib/config";
import type { Profesional } from "@/types";

// Generador de profesionales de ejemplo, para probar la web sin cargarlos a mano.
// Solo lo puede usar un administrativo (lo controlan las reglas de Firestore).

const NOMBRES_F = ["Laura", "Valeria", "Carolina", "Florencia", "Mariana", "Lucía", "Paula", "Gabriela", "Silvina", "Romina"];
const NOMBRES_M = ["Martín", "Diego", "Pablo", "Sebastián", "Federico", "Gustavo", "Hernán", "Lucas", "Matías", "Alejandro"];
const APELLIDOS = [
  "Gómez", "Fernández", "Rodríguez", "López", "Martínez", "García", "Pérez", "Sánchez", "Romero", "Sosa",
  "Álvarez", "Torres", "Ruiz", "Ramírez", "Flores", "Benítez", "Acosta", "Medina", "Herrera", "Aguirre",
];

// Agendas posibles (días: 1 = lunes ... 5 = viernes, 6 = sábado)
const AGENDAS: Pick<Profesional, "dias" | "horaInicio" | "horaFin" | "duracion">[] = [
  { dias: [1, 2, 3, 4, 5], horaInicio: "08:00", horaFin: "13:00", duracion: 30 },
  { dias: [1, 3, 5], horaInicio: "09:00", horaFin: "17:00", duracion: 30 },
  { dias: [2, 4], horaInicio: "14:00", horaFin: "20:00", duracion: 20 },
  { dias: [1, 2, 3, 4, 5], horaInicio: "13:00", horaFin: "18:00", duracion: 30 },
  { dias: [2, 4, 6], horaInicio: "08:00", horaFin: "12:00", duracion: 15 },
  { dias: [1, 2, 3], horaInicio: "10:00", horaFin: "16:00", duracion: 45 },
];

const alAzar = <T,>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)];

/** Crea `porEspecialidad` profesionales al azar en cada especialidad. Devuelve cuántos creó. */
export async function generarProfesionalesDeEjemplo(porEspecialidad = 2): Promise<number> {
  const batch = writeBatch(db);
  const usados = new Set<string>();
  let creados = 0;

  for (const especialidad of ESPECIALIDADES) {
    for (let i = 0; i < porEspecialidad; i++) {
      let nombre = "";
      do {
        const mujer = Math.random() < 0.5;
        nombre = `${mujer ? "Dra." : "Dr."} ${alAzar(mujer ? NOMBRES_F : NOMBRES_M)} ${alAzar(APELLIDOS)}`;
      } while (usados.has(nombre));
      usados.add(nombre);

      const datos: Omit<Profesional, "id"> = {
        nombre,
        especialidad,
        ...alAzar(AGENDAS),
        activo: true,
        uid: null,
      };
      batch.set(doc(collection(db, "profesionales")), datos);
      creados++;
    }
  }

  await batch.commit();
  return creados;
}
