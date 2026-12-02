// Configuración general del consultorio. Cambiá estos valores según la realidad de NovaSalud.

export const ESPECIALIDADES = [
  "Clínica médica",
  "Pediatría",
  "Cardiología",
  "Dermatología",
  "Ginecología",
  "Traumatología",
] as const;

// Horarios de atención (turnos cada 30 minutos)
export const HORA_INICIO = 8; // 08:00
export const HORA_FIN = 18; // último turno 17:30
export const DURACION_TURNO_MIN = 30;

// 0 = domingo, 6 = sábado
export const DIAS_SIN_ATENCION = [0, 6];

export function generarHorarios(): string[] {
  const horarios: string[] = [];
  for (let m = HORA_INICIO * 60; m < HORA_FIN * 60; m += DURACION_TURNO_MIN) {
    const h = String(Math.floor(m / 60)).padStart(2, "0");
    const min = String(m % 60).padStart(2, "0");
    horarios.push(`${h}:${min}`);
  }
  return horarios;
}

export const HORARIOS = generarHorarios();

/** Fecha de hoy en formato YYYY-MM-DD según la hora local de Argentina. */
export function hoyISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date());
}

/** Día de la semana (0-6) de una fecha YYYY-MM-DD, sin problemas de zona horaria. */
export function diaDeSemana(fecha: string): number {
  const [y, m, d] = fecha.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function formatearFecha(fecha: string): string {
  const [y, m, d] = fecha.split("-").map(Number);
  return new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}
