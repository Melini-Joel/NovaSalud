// Flujo de reserva de NovaSalud.
// Sigue el orden de las funciones del MVP definidas por el equipo de diseño
// (ver Diseño/README.md). La portada y la página /reservar usan esta misma lista.

export const PASOS_RESERVA = [
  {
    titulo: "Iniciá sesión",
    texto: "Creá tu cuenta o ingresá con tu email.",
  },
  {
    titulo: "Especialidad",
    texto: "Elegí la especialidad que necesitás.",
  },
  {
    titulo: "Profesional",
    texto: "Buscá y elegí al profesional.",
  },
  {
    titulo: "Fecha y hora",
    texto: "Mirá los horarios disponibles y elegí uno.",
  },
  {
    titulo: "Confirmar",
    texto: "Reservá el turno y recibí recordatorios.",
  },
] as const;

/** Pasos dentro de /reservar (el inicio de sesión ocurre antes de entrar). */
export const PASOS_EN_RESERVA = PASOS_RESERVA.slice(1);

/** Adónde va cada usuario después de iniciar sesión. */
export function destinoSegunRol(rol: string | undefined, volver: string | null): string {
  const esStaff = rol === "profesional" || rol === "admin";
  if (volver && volver.startsWith("/") && !volver.startsWith("//")) {
    // Un paciente no puede ir al panel, y el personal no reserva turnos
    if (volver.startsWith("/panel") && !esStaff) return "/mis-turnos";
    if (!volver.startsWith("/panel") && esStaff && volver !== "/") return "/panel";
    return volver;
  }
  return esStaff ? "/panel" : "/reservar";
}
