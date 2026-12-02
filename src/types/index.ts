// Tipos de datos de NovaSalud (coinciden con las colecciones de Firestore)

/** paciente: reserva turnos · profesional: atiende y administra su agenda · admin: personal administrativo */
export type Rol = "paciente" | "profesional" | "admin";

/** Colección "usuarios" (id = uid de Firebase Authentication) */
export interface Usuario {
  uid: string;
  nombre: string;
  dni: string;
  telefono: string;
  email: string;
  rol: Rol;
  profesionalId: string | null; // solo si rol = "profesional"
  creadoEn: string;
}

/** Colección "profesionales": cada profesional con su agenda */
export interface Profesional {
  id: string;
  nombre: string;
  especialidad: string;
  dias: number[]; // días que atiende: 0 = domingo ... 6 = sábado
  horaInicio: string; // "08:00"
  horaFin: string; // "17:00" (no se dan turnos que terminen después)
  duracion: number; // minutos por turno
  activo: boolean;
  uid: string | null; // cuenta de usuario vinculada (para que el profesional inicie sesión)
}

export type EstadoTurno = "pendiente" | "confirmado" | "cancelado";

/** Colección "turnos" */
export interface Turno {
  id: string;
  pacienteId: string;
  pacienteNombre: string;
  pacienteDni: string;
  pacienteTelefono: string;
  pacienteEmail: string;
  profesionalId: string;
  profesionalNombre: string;
  especialidad: string;
  fecha: string; // "YYYY-MM-DD"
  hora: string; // "HH:mm"
  motivo: string;
  estado: EstadoTurno;
  creadoEn: string;
}
