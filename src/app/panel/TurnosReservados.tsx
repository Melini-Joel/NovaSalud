"use client";

import { useEffect, useMemo, useState } from "react";
import { useSesion } from "@/components/AuthProvider";
import { Alerta, Cargando, EstadoBadge, inputClase } from "@/components/ui";
import { mensajeDeError } from "@/lib/auth";
import { ESPECIALIDADES, formatearFecha, hoyISO } from "@/lib/config";
import { cambiarEstado, turnosReservados } from "@/lib/turnos";
import type { EstadoTurno, Turno } from "@/types";

/** Ver turnos reservados · Confirmar o cancelar turnos */
export default function TurnosReservados() {
  const { perfil } = useSesion();
  const esAdmin = perfil?.rol === "admin";
  // Un profesional ve solo sus turnos; el administrativo ve todos
  const profesionalId = esAdmin ? undefined : perfil?.profesionalId ?? null;

  const [turnos, setTurnos] = useState<Turno[] | null>(null);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);

  const [busqueda, setBusqueda] = useState("");
  const [fecha, setFecha] = useState("");
  const [especialidad, setEspecialidad] = useState("");
  const [estado, setEstado] = useState("");
  const [soloProximos, setSoloProximos] = useState(true);

  useEffect(() => {
    if (profesionalId === null) return;
    turnosReservados(profesionalId)
      .then(setTurnos)
      .catch((e) => setError(mensajeDeError(e)));
  }, [profesionalId, recarga]);

  async function actualizar(t: Turno, nuevo: EstadoTurno) {
    setError("");
    try {
      await cambiarEstado(t, nuevo);
      setTurnos((ts) => ts?.map((x) => (x.id === t.id ? { ...x, estado: nuevo } : x)) ?? null);
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  const hoy = turnos ? hoyISO() : "";
  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return (turnos ?? []).filter(
      (t) =>
        (!soloProximos || t.fecha >= hoy) &&
        (!fecha || t.fecha === fecha) &&
        (!especialidad || t.especialidad === especialidad) &&
        (!estado || t.estado === estado) &&
        (!q || t.pacienteNombre.toLowerCase().includes(q) || t.pacienteDni.includes(q) || t.profesionalNombre.toLowerCase().includes(q))
    );
  }, [turnos, soloProximos, hoy, fecha, especialidad, estado, busqueda]);

  if (profesionalId === null) {
    return (
      <Alerta tipo="info">
        Tu cuenta todavía no está vinculada a una ficha de profesional. Pedile a un administrativo que
        la vincule desde la pestaña “Equipo”.
      </Alerta>
    );
  }
  if (!turnos && !error) return <Cargando texto="Cargando turnos..." />;

  const lista = turnos ?? [];
  const resumen = [
    ["Turnos de hoy", lista.filter((t) => t.fecha === hoy && t.estado !== "cancelado").length],
    ["Pendientes de confirmar", lista.filter((t) => t.estado === "pendiente" && t.fecha >= hoy).length],
    ["Próximos turnos", lista.filter((t) => t.fecha >= hoy && t.estado !== "cancelado").length],
  ] as const;

  const select = `${inputClase} sm:w-auto`;

  return (
    <section>
      <div className="grid gap-4 sm:grid-cols-3">
        {resumen.map(([titulo, valor]) => (
          <div key={titulo} className="rounded-2xl bg-white p-5 ring-1 ring-jungle-green-100">
            <p className="text-jungle-green-600">{titulo}</p>
            <p className="mt-1 font-serif text-4xl font-extrabold text-jungle-green-900">{valor}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-jungle-green-100">
        <input
          placeholder={esAdmin ? "Buscar paciente, DNI o profesional" : "Buscar paciente o DNI"}
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className={`${inputClase} min-w-56 flex-1`}
        />
        <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className={select} aria-label="Filtrar por fecha" />
        {esAdmin && (
          <select value={especialidad} onChange={(e) => setEspecialidad(e.target.value)} className={select} aria-label="Filtrar por especialidad">
            <option value="">Todas las especialidades</option>
            {ESPECIALIDADES.map((e) => <option key={e}>{e}</option>)}
          </select>
        )}
        <select value={estado} onChange={(e) => setEstado(e.target.value)} className={select} aria-label="Filtrar por estado">
          <option value="">Todos los estados</option>
          <option value="pendiente">Pendientes</option>
          <option value="confirmado">Confirmados</option>
          <option value="cancelado">Cancelados</option>
        </select>
        <label className="flex items-center gap-2 font-semibold text-jungle-green-800">
          <input type="checkbox" checked={soloProximos} onChange={(e) => setSoloProximos(e.target.checked)} className="h-5 w-5 accent-jungle-green-600" />
          Solo próximos
        </label>
        <button onClick={() => setRecarga((n) => n + 1)} className="min-h-12 rounded-full px-4 font-semibold text-jungle-green-700 hover:bg-jungle-green-50">
          ↻ Actualizar
        </button>
      </div>

      {error && <div className="mt-4"><Alerta>{error}</Alerta></div>}

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-jungle-green-100">
        {filtrados.length === 0 ? (
          <p className="p-10 text-center text-jungle-green-600">No hay turnos para mostrar con estos filtros.</p>
        ) : (
          <table className="w-full min-w-[860px] text-left">
            <thead className="bg-jungle-green-50 text-xs uppercase tracking-wide text-jungle-green-700">
              <tr>
                <th className="px-4 py-3">Fecha y hora</th>
                <th className="px-4 py-3">Paciente</th>
                <th className="px-4 py-3">Contacto</th>
                <th className="px-4 py-3">Profesional</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-jungle-green-100 text-sm">
              {filtrados.map((t) => (
                <tr key={t.id} className="align-top hover:bg-jungle-green-50/50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-jungle-green-900 first-letter:uppercase">{formatearFecha(t.fecha)}</p>
                    <p className="text-jungle-green-600">{t.hora} h</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-jungle-green-900">{t.pacienteNombre}</p>
                    <p className="text-jungle-green-600">DNI {t.pacienteDni}</p>
                    {t.motivo && <p className="mt-1 max-w-xs text-xs text-jungle-green-500">“{t.motivo}”</p>}
                  </td>
                  <td className="px-4 py-3 text-jungle-green-800">
                    <p>{t.pacienteTelefono}</p>
                    <p className="text-jungle-green-600">{t.pacienteEmail}</p>
                  </td>
                  <td className="px-4 py-3 text-jungle-green-800">
                    <p>{t.profesionalNombre}</p>
                    <p className="text-jungle-green-600">{t.especialidad}</p>
                  </td>
                  <td className="px-4 py-3"><EstadoBadge estado={t.estado} /></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {t.estado === "pendiente" && (
                        <button onClick={() => actualizar(t, "confirmado")} className="min-h-10 rounded-full bg-jungle-green-600 px-4 font-semibold text-white hover:bg-jungle-green-700">
                          Confirmar
                        </button>
                      )}
                      {t.estado !== "cancelado" && (
                        <button onClick={() => actualizar(t, "cancelado")} className="min-h-10 rounded-full border-2 border-red-200 px-4 font-semibold text-red-600 hover:bg-red-50">
                          Cancelar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
