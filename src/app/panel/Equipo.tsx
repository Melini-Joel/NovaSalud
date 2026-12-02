"use client";

import { useEffect, useState } from "react";
import { useSesion } from "@/components/AuthProvider";
import { Alerta, Cargando, inputClase } from "@/components/ui";
import { mensajeDeError } from "@/lib/auth";
import { listarProfesionales } from "@/lib/profesionales";
import { asignarRol, listarUsuarios } from "@/lib/usuarios";
import type { Profesional, Rol, Usuario } from "@/types";

const ROLES: { valor: Rol; texto: string }[] = [
  { valor: "paciente", texto: "Paciente" },
  { valor: "profesional", texto: "Profesional" },
  { valor: "admin", texto: "Administrativo" },
];

/** Solo administrativos: dar acceso al panel a profesionales y otros administrativos. */
export default function Equipo() {
  const { perfil } = useSesion();
  const [usuarios, setUsuarios] = useState<Usuario[] | null>(null);
  const [profesionales, setProfesionales] = useState<Profesional[]>([]);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    Promise.all([listarUsuarios(), listarProfesionales()])
      .then(([u, p]) => {
        setUsuarios(u);
        setProfesionales(p);
      })
      .catch((e) => setError(mensajeDeError(e)));
  }, [recarga]);

  async function guardar(u: Usuario, rol: Rol, profesionalId: string | null) {
    setError("");
    setOk("");
    if (rol === "profesional" && !profesionalId) {
      setError("Elegí qué ficha de profesional le corresponde a esta cuenta.");
      return;
    }
    try {
      await asignarRol(u, rol, profesionalId);
      setOk(`Se actualizó el acceso de ${u.nombre}.`);
      setRecarga((n) => n + 1);
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  if (!usuarios && !error) return <Cargando texto="Cargando equipo..." />;

  const q = busqueda.trim().toLowerCase();
  const lista = (usuarios ?? []).filter(
    (u) => !q || u.nombre.toLowerCase().includes(q) || u.email.includes(q) || u.dni.includes(q)
  );

  return (
    <section>
      <p className="text-jungle-green-700">
        Cada profesional o administrativo primero crea su cuenta en “Registrarse”. Después, desde acá,
        le asignás el rol y, si es profesional, la ficha con su agenda.
      </p>

      <input
        placeholder="Buscar por nombre, email o DNI"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        className={`${inputClase} mt-4`}
      />

      <div className="mt-4 space-y-3">
        {error && <Alerta>{error}</Alerta>}
        {ok && <Alerta tipo="ok">{ok}</Alerta>}
      </div>

      <div className="mt-4 grid gap-3">
        {lista.map((u) => (
          <FilaUsuario
            key={`${u.uid}-${u.rol}-${u.profesionalId}`}
            usuario={u}
            profesionales={profesionales}
            esYo={u.uid === perfil?.uid}
            onGuardar={guardar}
          />
        ))}
      </div>
    </section>
  );
}

function FilaUsuario({
  usuario: u,
  profesionales,
  esYo,
  onGuardar,
}: {
  usuario: Usuario;
  profesionales: Profesional[];
  esYo: boolean;
  onGuardar: (u: Usuario, rol: Rol, profesionalId: string | null) => void;
}) {
  const [rol, setRol] = useState<Rol>(u.rol);
  const [profId, setProfId] = useState(u.profesionalId ?? "");
  const cambio = rol !== u.rol || (rol === "profesional" && profId !== (u.profesionalId ?? ""));
  // Fichas libres o la que ya tiene este usuario
  const disponibles = profesionales.filter((p) => !p.uid || p.uid === u.uid);

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-white p-5 ring-1 ring-jungle-green-100 lg:flex-row lg:items-center">
      <div className="flex-1">
        <p className="font-bold text-jungle-green-900">{u.nombre} {esYo && <span className="text-sm font-normal text-jungle-green-600">(vos)</span>}</p>
        <p className="text-sm text-jungle-green-600">{u.email} · DNI {u.dni}</p>
      </div>
      <select
        value={rol}
        disabled={esYo}
        onChange={(e) => setRol(e.target.value as Rol)}
        className={`${inputClase} lg:w-48`}
        aria-label={`Rol de ${u.nombre}`}
      >
        {ROLES.map((r) => <option key={r.valor} value={r.valor}>{r.texto}</option>)}
      </select>
      {rol === "profesional" && (
        <select
          value={profId}
          onChange={(e) => setProfId(e.target.value)}
          className={`${inputClase} lg:w-64`}
          aria-label={`Ficha de profesional de ${u.nombre}`}
        >
          <option value="">Elegí la ficha…</option>
          {disponibles.map((p) => <option key={p.id} value={p.id}>{p.nombre} · {p.especialidad}</option>)}
        </select>
      )}
      <button
        disabled={!cambio}
        onClick={() => onGuardar(u, rol, rol === "profesional" ? profId : null)}
        className="min-h-12 rounded-full bg-jungle-green-600 px-5 font-semibold text-white hover:bg-jungle-green-700 disabled:opacity-40"
      >
        Guardar
      </button>
    </div>
  );
}
