"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSesion } from "@/components/AuthProvider";
import { turnosDelPaciente } from "@/lib/turnos";
import { notificarTurnos, textoRecordatorio, turnosParaRecordar } from "@/lib/recordatorios";
import type { Turno } from "@/types";

/**
 * Recordatorios por notificación (MVP):
 *  - Banner dentro de la web con los turnos de las próximas 48 h.
 *  - Notificación del navegador si el paciente las activó en "Mis turnos".
 */
export default function Recordatorios() {
  const { perfil } = useSesion();
  const [proximos, setProximos] = useState<Turno[]>([]);
  const [cerrado, setCerrado] = useState(false);
  const uid = perfil?.rol === "paciente" ? perfil.uid : null;

  useEffect(() => {
    if (!uid) return;
    let activo = true;
    turnosDelPaciente(uid)
      .then((turnos) => {
        if (!activo) return;
        setProximos(turnosParaRecordar(turnos));
        notificarTurnos(turnos);
      })
      .catch(() => {});
    return () => {
      activo = false;
    };
  }, [uid]);

  if (!uid || cerrado || proximos.length === 0) return null;

  return (
    <div className="border-b border-amber-200 bg-amber-50">
      <div className="mx-auto flex max-w-6xl items-start gap-3 px-5 py-3 text-amber-900">
        <span aria-hidden className="text-xl">🔔</span>
        <div className="flex-1 text-sm sm:text-base">
          <p className="font-semibold">
            {proximos.length === 1 ? "Recordatorio: tenés un turno próximo" : `Recordatorio: tenés ${proximos.length} turnos próximos`}
          </p>
          {proximos.map((t) => (
            <p key={t.id}>{textoRecordatorio(t)}</p>
          ))}
          <Link href="/mis-turnos" className="font-semibold underline">
            Ver mis turnos
          </Link>
        </div>
        <button
          onClick={() => setCerrado(true)}
          className="rounded-full px-3 py-1 text-sm font-semibold hover:bg-amber-100"
          aria-label="Cerrar recordatorio"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
