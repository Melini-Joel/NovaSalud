"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { EstadoTurno, Turno } from "@/types/turno";
import { ESPECIALIDADES, formatearFecha, hoyISO } from "@/lib/config";

const CLAVE_STORAGE = "novasalud-admin";

const estiloEstado: Record<EstadoTurno, string> = {
  pendiente: "bg-amber-100 text-amber-800",
  confirmado: "bg-jungle-green-100 text-jungle-green-800",
  cancelado: "bg-red-100 text-red-700",
};

function leerClaveGuardada(): string {
  try {
    return sessionStorage.getItem(CLAVE_STORAGE) ?? "";
  } catch {
    return "";
  }
}

export default function AdminPanel() {
  const [clave, setClave] = useState("");
  const [claveInput, setClaveInput] = useState("");
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  // Filtros
  const [filtroFecha, setFiltroFecha] = useState("");
  const [filtroEsp, setFiltroEsp] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [soloProximos, setSoloProximos] = useState(true);

  // Pide los turnos al servidor y actualiza el estado con el resultado
  async function pedirTurnos(k: string) {
    try {
      const res = await fetch("/api/turnos", { headers: { "x-admin-key": k } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTurnos(data.turnos);
      setClave(k);
      setError("");
      try {
        sessionStorage.setItem(CLAVE_STORAGE, k);
      } catch {}
    } catch (e) {
      setClave("");
      setError(e instanceof Error ? e.message : "Error al cargar los turnos.");
    } finally {
      setCargando(false);
    }
  }

  function cargar(k: string) {
    setCargando(true);
    return pedirTurnos(k);
  }

  // Si ya se ingresó la clave en esta pestaña, entra directo
  useEffect(() => {
    const guardada = leerClaveGuardada();
    if (!guardada) return;
    fetch("/api/turnos", { headers: { "x-admin-key": guardada } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { turnos: Turno[] } | null) => {
        if (!data) return;
        setTurnos(data.turnos);
        setClave(guardada);
      })
      .catch(() => {});
  }, []);

  async function cambiarEstado(id: string, estado: EstadoTurno) {
    const res = await fetch(`/api/turnos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-key": clave },
      body: JSON.stringify({ estado }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setError("");
      setTurnos((ts) => ts.map((t) => (t.id === id ? { ...t, estado } : t)));
    } else {
      setError(data.error ?? "No se pudo actualizar el turno.");
    }
  }

  function salir() {
    try {
      sessionStorage.removeItem(CLAVE_STORAGE);
    } catch {}
    setClave("");
    setTurnos([]);
  }

  const hoy = hoyISO();

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return turnos.filter(
      (t) =>
        (!soloProximos || t.fecha >= hoy) &&
        (!filtroFecha || t.fecha === filtroFecha) &&
        (!filtroEsp || t.especialidad === filtroEsp) &&
        (!filtroEstado || t.estado === filtroEstado) &&
        (!q || t.nombre.toLowerCase().includes(q) || t.dni.includes(q))
    );
  }, [turnos, soloProximos, hoy, filtroFecha, filtroEsp, filtroEstado, busqueda]);

  const resumen = {
    hoy: turnos.filter((t) => t.fecha === hoy && t.estado !== "cancelado").length,
    pendientes: turnos.filter((t) => t.estado === "pendiente" && t.fecha >= hoy).length,
    proximos: turnos.filter((t) => t.fecha >= hoy && t.estado !== "cancelado").length,
  };

  // ---------- Pantalla de ingreso ----------
  if (!clave) {
    return (
      <main className="grid min-h-screen place-items-center bg-jungle-green-900 px-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void cargar(claveInput);
          }}
          className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl"
        >
          <Image
            src="/logo-novasalud.png"
            alt="NovaSalud"
            width={754}
            height={331}
            className="mx-auto h-16 w-auto"
          />
          <h1 className="mt-6 text-center font-serif text-2xl font-extrabold text-jungle-green-900">
            Panel del consultorio
          </h1>
          <p className="mt-1 text-center text-sm text-jungle-green-600">
            Ingresá la clave para ver los turnos.
          </p>
          <input
            type="password"
            required
            autoFocus
            value={claveInput}
            onChange={(e) => setClaveInput(e.target.value)}
            placeholder="Clave"
            className="mt-6 w-full rounded-xl border border-jungle-green-200 px-4 py-3 outline-none focus:border-jungle-green-500 focus:ring-4 focus:ring-jungle-green-100"
          />
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <button
            disabled={cargando}
            className="mt-5 w-full rounded-full bg-jungle-green-600 py-3 font-semibold text-white transition hover:bg-jungle-green-700 disabled:opacity-60"
          >
            {cargando ? "Ingresando..." : "Ingresar"}
          </button>
          <Link
            href="/"
            className="mt-4 block text-center text-sm text-jungle-green-600 hover:underline"
          >
            Volver al sitio
          </Link>
        </form>
      </main>
    );
  }

  // ---------- Panel ----------
  const selectClase =
    "rounded-xl border border-jungle-green-200 bg-white px-3 py-2 text-sm outline-none focus:border-jungle-green-500";

  return (
    <div className="min-h-screen">
      <header className="bg-jungle-green-900 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div>
            <p className="font-serif text-xl font-extrabold">NovaSalud</p>
            <p className="text-xs text-jungle-green-300">Panel de turnos</p>
          </div>
          <div className="flex gap-2 text-sm">
            <button
              onClick={() => void cargar(clave)}
              className="rounded-full border border-jungle-green-600 px-4 py-2 hover:bg-jungle-green-800"
            >
              {cargando ? "Actualizando..." : "Actualizar"}
            </button>
            <button
              onClick={salir}
              className="rounded-full bg-jungle-green-600 px-4 py-2 hover:bg-jungle-green-500"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        {/* Resumen */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ["Turnos de hoy", resumen.hoy],
            ["Pendientes de confirmar", resumen.pendientes],
            ["Próximos turnos", resumen.proximos],
          ].map(([titulo, valor]) => (
            <div key={titulo} className="rounded-2xl bg-white p-5 ring-1 ring-jungle-green-100">
              <p className="text-sm text-jungle-green-600">{titulo}</p>
              <p className="mt-1 font-serif text-3xl font-extrabold text-jungle-green-900">
                {valor}
              </p>
            </div>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {/* Filtros */}
        <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-jungle-green-100">
          <input
            placeholder="Buscar por nombre o DNI"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className={`${selectClase} min-w-52 flex-1`}
          />
          <input
            type="date"
            value={filtroFecha}
            onChange={(e) => setFiltroFecha(e.target.value)}
            className={selectClase}
          />
          <select value={filtroEsp} onChange={(e) => setFiltroEsp(e.target.value)} className={selectClase}>
            <option value="">Todas las especialidades</option>
            {ESPECIALIDADES.map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className={selectClase}
          >
            <option value="">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="confirmado">Confirmado</option>
            <option value="cancelado">Cancelado</option>
          </select>
          <label className="flex items-center gap-2 text-sm text-jungle-green-800">
            <input
              type="checkbox"
              checked={soloProximos}
              onChange={(e) => setSoloProximos(e.target.checked)}
              className="accent-jungle-green-600"
            />
            Solo próximos
          </label>
        </div>

        {/* Tabla de turnos */}
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-jungle-green-100">
          {filtrados.length === 0 ? (
            <p className="p-10 text-center text-jungle-green-600">
              No hay turnos para mostrar con estos filtros.
            </p>
          ) : (
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-jungle-green-50 text-xs uppercase tracking-wide text-jungle-green-700">
                <tr>
                  <th className="px-4 py-3">Fecha y hora</th>
                  <th className="px-4 py-3">Paciente</th>
                  <th className="px-4 py-3">Contacto</th>
                  <th className="px-4 py-3">Especialidad</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-jungle-green-100">
                {filtrados.map((t) => (
                  <tr key={t.id} className="align-top hover:bg-jungle-green-50/50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-jungle-green-900 first-letter:uppercase">
                        {formatearFecha(t.fecha)}
                      </p>
                      <p className="text-jungle-green-600">{t.hora} h</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-jungle-green-900">{t.nombre}</p>
                      <p className="text-jungle-green-600">DNI {t.dni}</p>
                      {t.motivo && (
                        <p className="mt-1 max-w-xs text-xs text-jungle-green-500">“{t.motivo}”</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-jungle-green-800">
                      <p>{t.telefono}</p>
                      <p className="text-jungle-green-600">{t.email}</p>
                    </td>
                    <td className="px-4 py-3 text-jungle-green-800">{t.especialidad}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${estiloEstado[t.estado]}`}
                      >
                        {t.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {t.estado !== "confirmado" && (
                          <button
                            onClick={() => void cambiarEstado(t.id, "confirmado")}
                            className="rounded-full bg-jungle-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-jungle-green-700"
                          >
                            Confirmar
                          </button>
                        )}
                        {t.estado !== "cancelado" && (
                          <button
                            onClick={() => void cambiarEstado(t.id, "cancelado")}
                            className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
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
      </main>
    </div>
  );
}
