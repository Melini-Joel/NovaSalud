"use client";

import { useEffect, useState } from "react";
import { useSesion } from "@/components/AuthProvider";
import { Alerta, Cargando, botonPrimario, botonSecundario, inputClase, labelClase } from "@/components/ui";
import { mensajeDeError } from "@/lib/auth";
import {
  AGENDA_POR_DEFECTO,
  DIAS_CORTOS,
  DIAS_SEMANA,
  DURACIONES,
  ESPECIALIDADES,
  OPCIONES_HORA,
  generarHorarios,
} from "@/lib/config";
import {
  actualizarAgenda,
  actualizarProfesional,
  crearProfesional,
  listarProfesionales,
} from "@/lib/profesionales";
import type { Profesional } from "@/types";
import { generarProfesionalesDeEjemplo } from "@/lib/datosEjemplo";

type Ficha = Omit<Profesional, "id" | "uid">;

const fichaNueva: Ficha = { nombre: "", especialidad: ESPECIALIDADES[0], activo: true, ...AGENDA_POR_DEFECTO };

/** Cargar y administrar la agenda */
export default function Agenda() {
  const { perfil } = useSesion();
  const esAdmin = perfil?.rol === "admin";
  const [profesionales, setProfesionales] = useState<Profesional[] | null>(null);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState<string | "nuevo" | null>(null);
  const [recarga, setRecarga] = useState(0);
  const [generando, setGenerando] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    listarProfesionales()
      .then(setProfesionales)
      .catch((e) => setError(mensajeDeError(e)));
  }, [recarga]);

  if (!profesionales && !error) return <Cargando texto="Cargando agendas..." />;
  if (error) return <Alerta>{error}</Alerta>;

  const recargar = () => {
    setEditando(null);
    setRecarga((n) => n + 1);
  };

  async function generarEjemplos() {
    setGenerando(true);
    setAviso("");
    try {
      const n = await generarProfesionalesDeEjemplo(2);
      setAviso(`Se crearon ${n} profesionales de ejemplo (2 por especialidad). Podés editarlos o desactivarlos cuando quieras.`);
      recargar();
    } catch (e) {
      setAviso("");
      setError(mensajeDeError(e));
    } finally {
      setGenerando(false);
    }
  }

  // ---------- Profesional: solo su propia agenda ----------
  if (!esAdmin) {
    const propio = profesionales?.find((p) => p.id === perfil?.profesionalId);
    if (!propio) {
      return <Alerta tipo="info">Tu cuenta todavía no está vinculada a una ficha de profesional.</Alerta>;
    }
    return <EditorAgenda key={propio.id} inicial={propio} id={propio.id} soloAgenda onGuardado={recargar} />;
  }

  // ---------- Administrativo: todos los profesionales ----------
  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-jungle-green-700">
          Cargá a cada profesional con los días y horarios en que atiende. Los pacientes solo ven los
          horarios de los profesionales activos.
        </p>
        {editando !== "nuevo" && (
          <div className="flex flex-wrap gap-2">
            <button onClick={generarEjemplos} disabled={generando} className={botonSecundario}>
              {generando ? "Generando..." : "🎲 Generar profesionales de ejemplo"}
            </button>
            <button onClick={() => setEditando("nuevo")} className={botonPrimario}>+ Agregar profesional</button>
          </div>
        )}
      </div>

      {aviso && <Alerta tipo="ok">{aviso}</Alerta>}

      {editando === "nuevo" && <EditorAgenda inicial={fichaNueva} onGuardado={recargar} onCancelar={() => setEditando(null)} />}

      {profesionales?.length === 0 && editando !== "nuevo" && (
        <Alerta tipo="info">Todavía no hay profesionales cargados. Agregá el primero o tocá “Generar profesionales de ejemplo” para que los pacientes puedan reservar.</Alerta>
      )}

      {profesionales?.map((p) =>
        editando === p.id ? (
          <EditorAgenda key={p.id} inicial={p} id={p.id} onGuardado={recargar} onCancelar={() => setEditando(null)} />
        ) : (
          <div key={p.id} className="flex flex-col gap-3 rounded-2xl bg-white p-5 ring-1 ring-jungle-green-100 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-lg font-bold text-jungle-green-900">
                {p.nombre}{" "}
                {!p.activo && <span className="ml-2 rounded-full bg-jungle-green-100 px-2 py-0.5 text-xs text-jungle-green-700">Inactivo</span>}
              </p>
              <p className="text-jungle-green-700">{p.especialidad}</p>
              <p className="text-sm text-jungle-green-600">
                {p.dias.map((d) => DIAS_CORTOS[d]).join(", ") || "Sin días"} · {p.horaInicio} a {p.horaFin} h · turnos de {p.duracion} min
                {p.uid ? " · Cuenta vinculada" : ""}
              </p>
            </div>
            <button onClick={() => setEditando(p.id)} className={botonSecundario}>Editar agenda</button>
          </div>
        )
      )}
    </section>
  );
}

function EditorAgenda({
  inicial,
  id,
  soloAgenda = false,
  onGuardado,
  onCancelar,
}: {
  inicial: Ficha;
  id?: string;
  soloAgenda?: boolean; // el profesional no puede cambiar su nombre ni especialidad
  onGuardado: () => void;
  onCancelar?: () => void;
}) {
  const [f, setF] = useState<Ficha>({
    nombre: inicial.nombre,
    especialidad: inicial.especialidad,
    dias: inicial.dias,
    horaInicio: inicial.horaInicio,
    horaFin: inicial.horaFin,
    duracion: inicial.duracion,
    activo: inicial.activo,
  });
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cantidad = generarHorarios(f.horaInicio, f.horaFin, f.duracion).length;

  function alternarDia(d: number) {
    setF((x) => ({ ...x, dias: x.dias.includes(d) ? x.dias.filter((y) => y !== d) : [...x.dias, d].sort() }));
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setOk("");
    if (f.nombre.trim().length < 3) return setError("Ingresá el nombre del profesional.");
    if (f.dias.length === 0) return setError("Elegí al menos un día de atención.");
    if (cantidad === 0) return setError("La hora de fin tiene que ser posterior a la de inicio.");

    setGuardando(true);
    try {
      const { dias, horaInicio, horaFin, duracion, activo } = f;
      if (soloAgenda && id) await actualizarAgenda(id, { dias, horaInicio, horaFin, duracion, activo });
      else if (id) await actualizarProfesional(id, { ...f, nombre: f.nombre.trim() });
      else await crearProfesional({ ...f, nombre: f.nombre.trim() });
      setOk("Agenda guardada.");
      onGuardado();
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={guardar} className="rounded-2xl bg-white p-6 ring-2 ring-jungle-green-300">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className={labelClase}>Nombre del profesional</span>
          <input disabled={soloAgenda} placeholder="Ej: Dra. Laura Gómez" className={inputClase} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
        </label>
        <label>
          <span className={labelClase}>Especialidad</span>
          <select disabled={soloAgenda} className={inputClase} value={f.especialidad} onChange={(e) => setF({ ...f, especialidad: e.target.value })}>
            {ESPECIALIDADES.map((e) => <option key={e}>{e}</option>)}
          </select>
        </label>
      </div>

      <fieldset className="mt-5">
        <legend className={labelClase}>Días de atención</legend>
        <div className="flex flex-wrap gap-2">
          {DIAS_SEMANA.map((nombre, d) => (
            <button
              type="button"
              key={nombre}
              onClick={() => alternarDia(d)}
              aria-pressed={f.dias.includes(d)}
              className={`min-h-12 min-w-14 rounded-xl border-2 px-3 font-semibold transition ${
                f.dias.includes(d) ? "border-jungle-green-600 bg-jungle-green-600 text-white" : "border-jungle-green-200 text-jungle-green-800"
              }`}
            >
              {DIAS_CORTOS[d]}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <label>
          <span className={labelClase}>Desde</span>
          <select className={inputClase} value={f.horaInicio} onChange={(e) => setF({ ...f, horaInicio: e.target.value })}>
            {OPCIONES_HORA.map((h) => <option key={h}>{h}</option>)}
          </select>
        </label>
        <label>
          <span className={labelClase}>Hasta</span>
          <select className={inputClase} value={f.horaFin} onChange={(e) => setF({ ...f, horaFin: e.target.value })}>
            {OPCIONES_HORA.map((h) => <option key={h}>{h}</option>)}
          </select>
        </label>
        <label>
          <span className={labelClase}>Duración de cada turno</span>
          <select className={inputClase} value={f.duracion} onChange={(e) => setF({ ...f, duracion: Number(e.target.value) })}>
            {DURACIONES.map((d) => <option key={d} value={d}>{d} minutos</option>)}
          </select>
        </label>
      </div>

      <label className="mt-5 flex items-center gap-3 font-semibold text-jungle-green-800">
        <input type="checkbox" checked={f.activo} onChange={(e) => setF({ ...f, activo: e.target.checked })} className="h-5 w-5 accent-jungle-green-600" />
        Recibe turnos (si lo desactivás, los pacientes no lo ven)
      </label>

      <p className="mt-4 text-sm text-jungle-green-600">
        {cantidad} turnos por día · Los turnos ya reservados no se modifican al cambiar la agenda.
      </p>

      <div className="mt-4 space-y-3">
        {error && <Alerta>{error}</Alerta>}
        {ok && <Alerta tipo="ok">{ok}</Alerta>}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" disabled={guardando} className={botonPrimario}>
          {guardando ? "Guardando..." : "Guardar agenda"}
        </button>
        {onCancelar && <button type="button" onClick={onCancelar} className={botonSecundario}>Cancelar</button>}
      </div>
    </form>
  );
}
