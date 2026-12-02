import { formatearFecha, horasHasta } from "@/lib/config";
import type { Turno } from "@/types";

/** Cuántas horas antes de un turno se muestra el recordatorio. */
export const HORAS_AVISO = 48;

/** Turnos activos que ocurren dentro de las próximas HORAS_AVISO horas. */
export function turnosParaRecordar(turnos: Turno[]): Turno[] {
  return turnos.filter((t) => {
    if (t.estado === "cancelado") return false;
    const h = horasHasta(t.fecha, t.hora);
    return h > 0 && h <= HORAS_AVISO;
  });
}

export function textoRecordatorio(t: Turno): string {
  return `${t.especialidad} con ${t.profesionalNombre}, el ${formatearFecha(t.fecha)} a las ${t.hora} h.`;
}

export function notificacionesSoportadas(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

/** Pide permiso para mostrar notificaciones del navegador. */
export async function activarNotificaciones(): Promise<NotificationPermission | "no-soportado"> {
  if (!notificacionesSoportadas()) return "no-soportado";
  return Notification.requestPermission();
}

/**
 * Muestra una notificación del navegador por cada turno próximo.
 * Cada turno se notifica una sola vez por fecha/hora (se guarda en localStorage).
 */
export function notificarTurnos(turnos: Turno[]): void {
  if (!notificacionesSoportadas() || Notification.permission !== "granted") return;

  for (const t of turnosParaRecordar(turnos)) {
    const clave = `novasalud-aviso-${t.id}-${t.fecha}-${t.hora}`;
    try {
      if (localStorage.getItem(clave)) continue;
      localStorage.setItem(clave, "1");
    } catch {
      // si localStorage no está disponible, igual mostramos el aviso
    }
    new Notification("Recordatorio de turno · NovaSalud", {
      body: textoRecordatorio(t),
      icon: "/logo-novasalud.png",
      tag: t.id,
    });
  }
}

/** Link para agregar el turno a Google Calendar (Calendar envía su propio aviso). */
export function linkGoogleCalendar(t: Turno, duracionMin = 30): string {
  const inicio = `${t.fecha.replaceAll("-", "")}T${t.hora.replace(":", "")}00`;
  const [h, m] = t.hora.split(":").map(Number);
  const finMin = h * 60 + m + duracionMin;
  const fin = `${t.fecha.replaceAll("-", "")}T${String(Math.floor(finMin / 60)).padStart(2, "0")}${String(finMin % 60).padStart(2, "0")}00`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Turno ${t.especialidad} - NovaSalud`,
    dates: `${inicio}/${fin}`,
    ctz: "America/Argentina/Buenos_Aires",
    details: `Turno con ${t.profesionalNombre}. Reservado en NovaSalud.`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
