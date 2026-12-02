import type { Profesional } from "@/types";

// Plantel inicial de NovaSalud: 2 profesionales por especialidad.
// Están en el código para que los pacientes puedan reservar desde el primer día,
// sin que nadie tenga que cargarlos antes en Firebase.
//
// Si un administrativo edita uno desde el panel, se guarda una copia en Firestore
// (colección "profesionales", mismo id) y esa copia pasa a tener prioridad.

type Base = Omit<Profesional, "uid">;

export const PROFESIONALES_BASE: Base[] = [
  // Clínica médica
  { id: "base-clinica-1", nombre: "Dra. Valeria Sosa", especialidad: "Clínica médica", dias: [1, 2, 3, 4, 5], horaInicio: "08:00", horaFin: "13:00", duracion: 30, activo: true },
  { id: "base-clinica-2", nombre: "Dr. Martín Acosta", especialidad: "Clínica médica", dias: [1, 3, 5], horaInicio: "14:00", horaFin: "19:00", duracion: 30, activo: true },
  // Pediatría
  { id: "base-pediatria-1", nombre: "Dra. Laura Gómez", especialidad: "Pediatría", dias: [1, 2, 3, 4, 5], horaInicio: "09:00", horaFin: "13:00", duracion: 20, activo: true },
  { id: "base-pediatria-2", nombre: "Dr. Federico Romero", especialidad: "Pediatría", dias: [2, 4, 6], horaInicio: "08:00", horaFin: "12:00", duracion: 20, activo: true },
  // Cardiología
  { id: "base-cardiologia-1", nombre: "Dr. Pablo Ruiz", especialidad: "Cardiología", dias: [1, 3], horaInicio: "10:00", horaFin: "16:00", duracion: 30, activo: true },
  { id: "base-cardiologia-2", nombre: "Dra. Carolina Medina", especialidad: "Cardiología", dias: [2, 4, 5], horaInicio: "08:00", horaFin: "12:00", duracion: 30, activo: true },
  // Dermatología
  { id: "base-dermatologia-1", nombre: "Dra. Florencia Benítez", especialidad: "Dermatología", dias: [1, 2, 4], horaInicio: "13:00", horaFin: "18:00", duracion: 20, activo: true },
  { id: "base-dermatologia-2", nombre: "Dr. Sebastián Herrera", especialidad: "Dermatología", dias: [3, 5], horaInicio: "09:00", horaFin: "14:00", duracion: 20, activo: true },
  // Ginecología
  { id: "base-ginecologia-1", nombre: "Dra. Mariana Torres", especialidad: "Ginecología", dias: [1, 2, 3, 4, 5], horaInicio: "08:00", horaFin: "12:00", duracion: 30, activo: true },
  { id: "base-ginecologia-2", nombre: "Dra. Paula Aguirre", especialidad: "Ginecología", dias: [2, 4], horaInicio: "15:00", horaFin: "20:00", duracion: 30, activo: true },
  // Traumatología
  { id: "base-traumatologia-1", nombre: "Dr. Diego Fernández", especialidad: "Traumatología", dias: [1, 3, 5], horaInicio: "08:00", horaFin: "13:00", duracion: 30, activo: true },
  { id: "base-traumatologia-2", nombre: "Dr. Hernán López", especialidad: "Traumatología", dias: [2, 4, 6], horaInicio: "09:00", horaFin: "13:00", duracion: 30, activo: true },
];

export function profesionalBase(id: string): Profesional | null {
  const p = PROFESIONALES_BASE.find((x) => x.id === id);
  return p ? { ...p, uid: null } : null;
}
