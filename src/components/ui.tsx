// Estilos y piezas reutilizables. Botones y campos grandes (mín. 48px de alto)
// pensando en usuarios con poca experiencia tecnológica (proto-persona Carlos).
import type { EstadoTurno } from "@/types";

export const inputClase =
  "w-full min-h-12 rounded-xl border border-jungle-green-200 bg-white px-4 py-3 text-base text-jungle-green-950 outline-none transition placeholder:text-jungle-green-400 focus:border-jungle-green-500 focus:ring-4 focus:ring-jungle-green-100 disabled:bg-jungle-green-50 disabled:text-jungle-green-600";

export const labelClase = "mb-1.5 block text-sm font-semibold text-jungle-green-800";

export const botonPrimario =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-jungle-green-600 px-6 py-3 text-base font-semibold text-white transition hover:bg-jungle-green-700 disabled:cursor-not-allowed disabled:opacity-60";

export const botonSecundario =
  "inline-flex min-h-12 items-center justify-center rounded-full border-2 border-jungle-green-200 bg-white px-6 py-3 text-base font-semibold text-jungle-green-800 transition hover:border-jungle-green-400 hover:bg-jungle-green-50 disabled:opacity-60";

export const botonPeligro =
  "inline-flex min-h-11 items-center justify-center rounded-full border-2 border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60";

export const tarjeta = "rounded-3xl bg-white p-6 ring-1 ring-jungle-green-100 sm:p-8";

const estiloEstado: Record<EstadoTurno, string> = {
  pendiente: "bg-amber-100 text-amber-800",
  confirmado: "bg-jungle-green-100 text-jungle-green-800",
  cancelado: "bg-red-100 text-red-700",
};

const textoEstado: Record<EstadoTurno, string> = {
  pendiente: "Pendiente de confirmación",
  confirmado: "Confirmado",
  cancelado: "Cancelado",
};

export function EstadoBadge({ estado }: { estado: EstadoTurno }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${estiloEstado[estado]}`}>
      {textoEstado[estado]}
    </span>
  );
}

export function Alerta({ tipo = "error", children }: { tipo?: "error" | "ok" | "info"; children: React.ReactNode }) {
  const estilos = {
    error: "bg-red-50 text-red-700",
    ok: "bg-jungle-green-100 text-jungle-green-800",
    info: "bg-jungle-green-50 text-jungle-green-700 ring-1 ring-jungle-green-100",
  };
  return (
    <p role={tipo === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm ${estilos[tipo]}`}>
      {children}
    </p>
  );
}

export function Cargando({ texto = "Cargando..." }: { texto?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-jungle-green-700">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-jungle-green-200 border-t-jungle-green-600" />
      {texto}
    </div>
  );
}

export function TituloPagina({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) {
  return (
    <div className="mb-8">
      <h1 className="font-serif text-3xl font-extrabold text-jungle-green-900 sm:text-4xl">{titulo}</h1>
      {subtitulo && <p className="mt-2 text-lg text-jungle-green-700">{subtitulo}</p>}
    </div>
  );
}
