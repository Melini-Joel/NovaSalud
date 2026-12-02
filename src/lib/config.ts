// Configuración general del consultorio y funciones de fechas/horarios.

export const ESPECIALIDADES = [
  "Clínica médica",
  "Pediatría",
  "Cardiología",
  "Dermatología",
  "Ginecología",
  "Traumatología",
] as const;

export const DIAS_SEMANA = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
export const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

/** Cuántos días hacia adelante se pueden reservar turnos */
export const DIAS_RESERVA = 30;

/** Valores por defecto para la agenda de un profesional nuevo */
export const AGENDA_POR_DEFECTO = {
  dias: [1, 2, 3, 4, 5],
  horaInicio: "08:00",
  horaFin: "17:00",
  duracion: 30,
};

export const DURACIONES = [15, 20, 30, 45, 60];

const ZONA = "America/Argentina/Buenos_Aires";

/** Fecha de hoy (YYYY-MM-DD) en hora de Argentina. */
export function hoyISO(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(new Date());
}

/** Hora actual (HH:mm) en hora de Argentina. */
export function ahoraHHMM(): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONA,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
}

function aFecha(fecha: string): Date {
  const [y, m, d] = fecha.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Día de la semana (0-6) de una fecha YYYY-MM-DD. */
export function diaDeSemana(fecha: string): number {
  return aFecha(fecha).getUTCDay();
}

export function sumarDias(fecha: string, dias: number): string {
  const f = aFecha(fecha);
  f.setUTCDate(f.getUTCDate() + dias);
  return f.toISOString().slice(0, 10);
}

/** "miércoles, 9 de diciembre de 2026" */
export function formatearFecha(fecha: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(aFecha(fecha));
}

/** "9 dic" */
export function formatearFechaCorta(fecha: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(aFecha(fecha));
}

function aMinutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

function aHora(minutos: number): string {
  return `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;
}

/** Horarios de turnos según la agenda (ej: 08:00, 08:30, ... hasta horaFin). */
export function generarHorarios(horaInicio: string, horaFin: string, duracion: number): string[] {
  const horarios: string[] = [];
  for (let m = aMinutos(horaInicio); m + duracion <= aMinutos(horaFin); m += duracion) {
    horarios.push(aHora(m));
  }
  return horarios;
}

/** Opciones de hora para los selectores de agenda (cada 30 min, de 07:00 a 22:00). */
export const OPCIONES_HORA = Array.from({ length: 31 }, (_, i) => aHora(7 * 60 + i * 30));

/** Diferencia en horas entre ahora y un turno (negativa si ya pasó). */
export function horasHasta(fecha: string, hora: string): number {
  const ahora = aFecha(hoyISO()).getTime() + aMinutos(ahoraHHMM()) * 60_000;
  const turno = aFecha(fecha).getTime() + aMinutos(hora) * 60_000;
  return (turno - ahora) / 3_600_000;
}
