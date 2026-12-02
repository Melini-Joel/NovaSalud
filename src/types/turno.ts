export type EstadoTurno = "pendiente" | "confirmado" | "cancelado";

export interface Turno {
  id: string;
  nombre: string;
  dni: string;
  email: string;
  telefono: string;
  especialidad: string;
  fecha: string; // formato YYYY-MM-DD
  hora: string; // formato HH:mm
  motivo: string;
  estado: EstadoTurno;
  creadoEn: string; // ISO
}

export type NuevoTurno = Omit<Turno, "id" | "estado" | "creadoEn">;
