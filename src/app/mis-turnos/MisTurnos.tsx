"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSesion } from "@/components/AuthProvider";
import {
  Alerta,
  Cargando,
  EstadoBadge,
  TituloPagina,
  botonPeligro,
  botonPrimario,
  botonSecundario,
} from "@/components/ui";
import { mensajeDeError } from "@/lib/auth";
import { formatearFecha, horasHasta } from "@/lib/config";
import {
  activarNotificaciones,
  linkGoogleCalendar,
  notificacionesSoportadas,
  notificarTurnos,
} from "@/lib/recordatorios";
import { cancelarTurno, turnosDelPaciente } from "@/lib/turnos";
import type { Turno } from "@/types";

export default function MisTurnos() {
  const { perfil } = useSesion();
  const [turnos, setTurnos] = useState<Turno[] | null>(null);
  const [vista, setVista] = useState<"proximos" | "anteriores">("proximos");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [permiso, setPermiso] = useState<string>("default");

  const cargar = useCallback(async () => {
    if (!perfil) return;
    try {
      setTurnos(await turnosDelPaciente(perfil.uid));
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }, [perfil]);

  useEffect(() => {
    if (!perfil) return;
    turnosDelPaciente(perfil.uid)
      .then(setTurnos)
      .catch((e) => setError(mensajeDeError(e)));
    Promise.resolve().then(() =>
      setPermiso(notificacionesSoportadas() ? Notification.permission : "no-soportado")
    );
  }, [perfil]);

  async function pedirPermiso() {
    const r = await activarNotificaciones();
    setPermiso(r);
    if (r === "granted" && turnos) {
      notificarTurnos(turnos);
      setAviso("¡Listo! Te vamos a avisar 48 h antes de cada turno cuando abras NovaSalud.");
    }
  }

  async function cancelar(t: Turno) {
    setError("");
    try {
      await cancelarTurno(t);
      setAviso("El turno se canceló y el horario quedó libre para otro paciente.");
      await cargar();
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  if (!turnos && !error) return <Cargando texto="Cargando tus turnos..." />;

  const proximos = (turnos ?? []).filter((t) => horasHasta(t.fecha, t.hora) > 0 && t.estado !== "cancelado");
  const anteriores = (turnos ?? []).filter((t) => !proximos.includes(t)).reverse();
  const lista = vista === "proximos" ? proximos : anteriores;

  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <TituloPagina titulo="Mis turnos" subtitulo={`Hola, ${perfil?.nombre.split(" ")[0]}.`} />
        <Link href="/reservar" className={botonPrimario}>+ Reservar turno</Link>
      </div>

      {/* Recordatorios por notificación */}
      <section className="mb-6 flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-jungle-green-100 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-lg font-bold text-jungle-green-900">🔔 Recordatorios</p>
          <p className="text-jungle-green-700">
            {permiso === "granted"
              ? "Notificaciones activadas: te avisamos 48 h antes de cada turno."
              : permiso === "denied"
                ? "Bloqueaste las notificaciones. Podés activarlas desde la configuración del navegador."
                : permiso === "no-soportado"
                  ? "Tu navegador no permite notificaciones. Usá “Agregar a Google Calendar” en cada turno."
                  : "Activá las notificaciones para no olvidarte de tus turnos."}
          </p>
        </div>
        {permiso === "default" && (
          <button onClick={pedirPermiso} className={botonSecundario}>Activar notificaciones</button>
        )}
      </section>

      <div className="space-y-3">
        {error && <Alerta>{error}</Alerta>}
        {aviso && <Alerta tipo="ok">{aviso}</Alerta>}
      </div>

      <div className="mt-6 flex gap-2" role="tablist">
        {(["proximos", "anteriores"] as const).map((v) => (
          <button
            key={v}
            role="tab"
            aria-selected={vista === v}
            onClick={() => setVista(v)}
            className={`min-h-11 rounded-full px-5 font-semibold transition ${
              vista === v ? "bg-jungle-green-900 text-white" : "bg-white text-jungle-green-800 ring-1 ring-jungle-green-100"
            }`}
          >
            {v === "proximos" ? `Próximos (${proximos.length})` : `Anteriores y cancelados (${anteriores.length})`}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4">
        {lista.length === 0 && (
          <Alerta tipo="info">
            {vista === "proximos" ? "No tenés turnos próximos." : "Todavía no hay turnos anteriores."}
          </Alerta>
        )}
        {lista.map((t) => (
          <TarjetaTurno key={t.id} turno={t} editable={vista === "proximos"} onCancelar={() => cancelar(t)} />
        ))}
      </div>
    </main>
  );
}

function TarjetaTurno({
  turno: t,
  editable,
  onCancelar,
}: {
  turno: Turno;
  editable: boolean;
  onCancelar: () => void;
}) {
  const [confirmando, setConfirmando] = useState(false);

  return (
    <article className="rounded-2xl bg-white p-6 ring-1 ring-jungle-green-100">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xl font-bold text-jungle-green-900 first-letter:uppercase">{formatearFecha(t.fecha)}</p>
          <p className="text-lg text-jungle-green-800">{t.hora} h · {t.especialidad}</p>
          <p className="text-jungle-green-700">{t.profesionalNombre}</p>
        </div>
        <EstadoBadge estado={t.estado} />
      </div>

      {editable && (
        <div className="mt-5 flex flex-wrap gap-2">
          <a href={linkGoogleCalendar(t)} target="_blank" rel="noopener noreferrer" className={`${botonSecundario} min-h-11 px-4 py-2 text-sm`}>
            🔔 Agregar a Google Calendar
          </a>
          <Link href={`/reservar?modificar=${t.id}`} className={`${botonSecundario} min-h-11 px-4 py-2 text-sm`}>
            Modificar
          </Link>
          {confirmando ? (
            <>
              <button onClick={onCancelar} className={`${botonPeligro} bg-red-600 text-white hover:bg-red-700`}>
                Sí, cancelar turno
              </button>
              <button onClick={() => setConfirmando(false)} className={`${botonSecundario} min-h-11 px-4 py-2 text-sm`}>
                No
              </button>
            </>
          ) : (
            <button onClick={() => setConfirmando(true)} className={botonPeligro}>Cancelar</button>
          )}
        </div>
      )}
    </article>
  );
}
