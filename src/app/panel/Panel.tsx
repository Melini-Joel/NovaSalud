"use client";

import { useState } from "react";
import { useSesion } from "@/components/AuthProvider";
import { TituloPagina } from "@/components/ui";
import TurnosReservados from "./TurnosReservados";
import Agenda from "./Agenda";
import Equipo from "./Equipo";

type Pestana = "turnos" | "agenda" | "equipo";

export default function Panel() {
  const { perfil } = useSesion();
  const esAdmin = perfil?.rol === "admin";
  const [pestana, setPestana] = useState<Pestana>("turnos");

  const pestanas: { id: Pestana; texto: string }[] = [
    { id: "turnos", texto: "Turnos reservados" },
    { id: "agenda", texto: esAdmin ? "Profesionales y agendas" : "Mi agenda" },
    ...(esAdmin ? [{ id: "equipo" as const, texto: "Equipo" }] : []),
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10">
      <TituloPagina
        titulo="Panel del consultorio"
        subtitulo={`${perfil?.nombre} · ${esAdmin ? "Administrativo" : "Profesional"}`}
      />

      <div className="mb-8 flex flex-wrap gap-2" role="tablist">
        {pestanas.map((p) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={pestana === p.id}
            onClick={() => setPestana(p.id)}
            className={`min-h-11 rounded-full px-5 font-semibold transition ${
              pestana === p.id ? "bg-jungle-green-900 text-white" : "bg-white text-jungle-green-800 ring-1 ring-jungle-green-100"
            }`}
          >
            {p.texto}
          </button>
        ))}
      </div>

      {pestana === "turnos" && <TurnosReservados />}
      {pestana === "agenda" && <Agenda />}
      {pestana === "equipo" && esAdmin && <Equipo />}
    </main>
  );
}
