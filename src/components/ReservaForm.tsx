"use client";

import { useRef, useState } from "react";
import {
  DIAS_SIN_ATENCION,
  ESPECIALIDADES,
  HORARIOS,
  diaDeSemana,
  formatearFecha,
  hoyISO,
} from "@/lib/config";
import type { Turno } from "@/types/turno";

const inicial = {
  nombre: "",
  dni: "",
  email: "",
  telefono: "",
  especialidad: "",
  fecha: "",
  hora: "",
  motivo: "",
};

const inputClase =
  "w-full rounded-xl border border-jungle-green-200 bg-white px-4 py-3 text-jungle-green-950 outline-none transition placeholder:text-jungle-green-400 focus:border-jungle-green-500 focus:ring-4 focus:ring-jungle-green-100";

export default function ReservaForm() {
  const [form, setForm] = useState(inicial);
  const [ocupados, setOcupados] = useState<string[]>([]);
  const [cargandoHorarios, setCargandoHorarios] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [confirmado, setConfirmado] = useState<Turno | null>(null);

  const finDeSemana =
    form.fecha !== "" && DIAS_SIN_ATENCION.includes(diaDeSemana(form.fecha));

  // Guarda la última consulta para ignorar respuestas viejas si el usuario cambia rápido
  const ultimaConsulta = useRef("");

  /** Consulta qué horarios ya están tomados para esa fecha y especialidad. */
  async function consultarDisponibilidad(fecha: string, especialidad: string) {
    setOcupados([]);
    if (!fecha || !especialidad || DIAS_SIN_ATENCION.includes(diaDeSemana(fecha))) return;

    const params = new URLSearchParams({ fecha, especialidad }).toString();
    ultimaConsulta.current = params;
    setCargandoHorarios(true);
    try {
      const res = await fetch(`/api/disponibilidad?${params}`);
      const data: { ocupados?: string[]; error?: string } = await res.json();
      if (ultimaConsulta.current !== params) return;
      if (res.ok) setOcupados(data.ocupados ?? []);
      else setError(data.error ?? "No se pudo consultar la disponibilidad.");
    } finally {
      if (ultimaConsulta.current === params) setCargandoHorarios(false);
    }
  }

  function actualizar(campo: keyof typeof inicial, valor: string) {
    setError("");
    const nuevo = { ...form, [campo]: valor };

    // si cambia la fecha o especialidad, el horario elegido deja de valer
    if (campo === "fecha" || campo === "especialidad") {
      nuevo.hora = "";
      void consultarDisponibilidad(nuevo.fecha, nuevo.especialidad);
    }
    setForm(nuevo);
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!form.hora) {
      setError("Elegí un horario para tu turno.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      const res = await fetch("/api/turnos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo reservar.");
      setConfirmado(data.turno);
      setForm(inicial);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error.");
    } finally {
      setEnviando(false);
    }
  }

  if (confirmado) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-xl shadow-jungle-green-900/5 ring-1 ring-jungle-green-100">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-jungle-green-100 text-2xl text-jungle-green-700">
          ✓
        </div>
        <h3 className="font-serif text-2xl font-extrabold text-jungle-green-900">
          ¡Turno reservado!
        </h3>
        <p className="mt-3 text-jungle-green-800">
          {confirmado.nombre}, te esperamos el{" "}
          <strong>{formatearFecha(confirmado.fecha)}</strong> a las{" "}
          <strong>{confirmado.hora} h</strong> en {confirmado.especialidad}.
        </p>
        <p className="mt-2 text-sm text-jungle-green-600">
          El consultorio va a confirmar tu turno por email o teléfono.
        </p>
        <button
          onClick={() => setConfirmado(null)}
          className="mt-6 rounded-full border border-jungle-green-300 px-5 py-2 text-sm font-semibold text-jungle-green-700 transition hover:bg-jungle-green-50"
        >
          Reservar otro turno
        </button>
      </div>
    );
  }

  const horariosVisibles = form.fecha && form.especialidad && !finDeSemana;

  return (
    <form
      onSubmit={enviar}
      className="rounded-3xl bg-white p-6 shadow-xl shadow-jungle-green-900/5 ring-1 ring-jungle-green-100 sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="mb-1 block text-sm font-semibold text-jungle-green-800">
            Nombre y apellido
          </span>
          <input
            required
            className={inputClase}
            placeholder="Ej: Ana Pérez"
            value={form.nombre}
            onChange={(e) => actualizar("nombre", e.target.value)}
          />
        </label>

        <label>
          <span className="mb-1 block text-sm font-semibold text-jungle-green-800">DNI</span>
          <input
            required
            inputMode="numeric"
            className={inputClase}
            placeholder="Sin puntos"
            value={form.dni}
            onChange={(e) => actualizar("dni", e.target.value.replace(/\D/g, ""))}
            maxLength={8}
          />
        </label>

        <label>
          <span className="mb-1 block text-sm font-semibold text-jungle-green-800">Teléfono</span>
          <input
            required
            type="tel"
            className={inputClase}
            placeholder="11 1234-5678"
            value={form.telefono}
            onChange={(e) => actualizar("telefono", e.target.value)}
          />
        </label>

        <label className="sm:col-span-2">
          <span className="mb-1 block text-sm font-semibold text-jungle-green-800">Email</span>
          <input
            required
            type="email"
            className={inputClase}
            placeholder="tuemail@ejemplo.com"
            value={form.email}
            onChange={(e) => actualizar("email", e.target.value)}
          />
        </label>

        <label>
          <span className="mb-1 block text-sm font-semibold text-jungle-green-800">
            Especialidad
          </span>
          <select
            required
            className={inputClase}
            value={form.especialidad}
            onChange={(e) => actualizar("especialidad", e.target.value)}
          >
            <option value="">Elegí una opción</option>
            {ESPECIALIDADES.map((esp) => (
              <option key={esp} value={esp}>
                {esp}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-1 block text-sm font-semibold text-jungle-green-800">Fecha</span>
          <input
            required
            type="date"
            min={hoyISO()}
            className={inputClase}
            value={form.fecha}
            onChange={(e) => actualizar("fecha", e.target.value)}
          />
        </label>
      </div>

      {/* Selección de horario */}
      <div className="mt-5">
        <span className="mb-2 block text-sm font-semibold text-jungle-green-800">Horario</span>
        {finDeSemana ? (
          <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            El consultorio no atiende sábados ni domingos. Elegí un día de semana.
          </p>
        ) : !horariosVisibles ? (
          <p className="rounded-xl bg-jungle-green-50 px-4 py-3 text-sm text-jungle-green-700">
            Elegí la especialidad y la fecha para ver los horarios disponibles.
          </p>
        ) : (
          <div
            className={`grid grid-cols-4 gap-2 sm:grid-cols-5 ${cargandoHorarios ? "opacity-50" : ""}`}
          >
            {HORARIOS.map((hora) => {
              const ocupado = ocupados.includes(hora);
              const elegido = form.hora === hora;
              return (
                <button
                  key={hora}
                  type="button"
                  disabled={ocupado || cargandoHorarios}
                  onClick={() => actualizar("hora", hora)}
                  className={`rounded-lg border py-2 text-sm font-medium transition ${
                    elegido
                      ? "border-jungle-green-600 bg-jungle-green-600 text-white"
                      : ocupado
                        ? "cursor-not-allowed border-jungle-green-100 bg-jungle-green-50 text-jungle-green-300 line-through"
                        : "border-jungle-green-200 text-jungle-green-800 hover:border-jungle-green-500 hover:bg-jungle-green-50"
                  }`}
                >
                  {hora}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <label className="mt-5 block">
        <span className="mb-1 block text-sm font-semibold text-jungle-green-800">
          Motivo de la consulta <span className="font-normal text-jungle-green-500">(opcional)</span>
        </span>
        <textarea
          rows={3}
          className={inputClase}
          placeholder="Contanos brevemente el motivo"
          value={form.motivo}
          onChange={(e) => actualizar("motivo", e.target.value)}
        />
      </label>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="mt-6 w-full rounded-full bg-jungle-green-600 py-3.5 font-semibold text-white transition hover:bg-jungle-green-700 disabled:opacity-60"
      >
        {enviando ? "Reservando..." : "Confirmar reserva"}
      </button>
    </form>
  );
}
