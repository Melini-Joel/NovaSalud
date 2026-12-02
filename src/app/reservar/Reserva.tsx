"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSesion } from "@/components/AuthProvider";
import {
  Alerta,
  Cargando,
  botonPrimario,
  botonSecundario,
  inputClase,
  labelClase,
  tarjeta,
} from "@/components/ui";
import { mensajeDeError } from "@/lib/auth";
import {
  DIAS_CORTOS,
  DIAS_RESERVA,
  DIAS_SEMANA,
  ESPECIALIDADES,
  diaDeSemana,
  formatearFecha,
  formatearFechaCorta,
  hoyISO,
  sumarDias,
} from "@/lib/config";
import { PASOS_EN_RESERVA } from "@/lib/flujo";
import { listarProfesionales } from "@/lib/profesionales";
import { linkGoogleCalendar } from "@/lib/recordatorios";
import {
  TurnoError,
  horariosDisponibles,
  modificarTurno,
  reservarTurno,
  turnosDelPaciente,
} from "@/lib/turnos";
import type { Profesional, Turno } from "@/types";

type Paso = 1 | 2 | 3 | 4; // 1 Especialidad · 2 Profesional · 3 Fecha y hora · 4 Confirmar

export default function Reserva() {
  const params = useSearchParams();
  const idModificar = params.get("modificar");
  const { perfil } = useSesion();

  const [paso, setPaso] = useState<Paso>(1);
  const [profesionales, setProfesionales] = useState<Profesional[] | null>(null);
  const [especialidad, setEspecialidad] = useState("");
  const [profesional, setProfesional] = useState<Profesional | null>(null);
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [motivo, setMotivo] = useState("");
  const [turnoAModificar, setTurnoAModificar] = useState<Turno | null>(null);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState<Turno | null>(null);

  // Carga los profesionales; si viene ?especialidad o ?modificar, salta al paso que corresponde
  useEffect(() => {
    if (!perfil) return;
    const espInicial = params.get("especialidad");
    Promise.all([listarProfesionales(), idModificar ? turnosDelPaciente(perfil.uid) : Promise.resolve([])])
      .then(([profs, turnos]) => {
        const activos = profs.filter((p) => p.activo);
        setProfesionales(activos);
        if (idModificar) {
          const t = turnos.find((x) => x.id === idModificar && x.estado !== "cancelado");
          const p = profs.find((x) => x.id === t?.profesionalId);
          if (t && p) {
            setTurnoAModificar(t);
            setEspecialidad(t.especialidad);
            setProfesional(p);
            setMotivo(t.motivo);
            setPaso(3);
          } else {
            setError("No encontramos ese turno para modificar.");
          }
        } else if (espInicial && ESPECIALIDADES.includes(espInicial as never)) {
          setEspecialidad(espInicial);
          setPaso(2);
        }
      })
      .catch((e) => setError(mensajeDeError(e)));
  }, [perfil, idModificar, params]);

  function irA(p: Paso) {
    setError("");
    setPaso(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function confirmar() {
    if (!perfil || !profesional) return;
    setEnviando(true);
    setError("");
    try {
      if (turnoAModificar) {
        await modificarTurno(turnoAModificar, fecha, hora);
        setListo({ ...turnoAModificar, fecha, hora, estado: "pendiente" });
      } else {
        setListo(await reservarTurno({ paciente: perfil, profesional, fecha, hora, motivo }));
      }
    } catch (e) {
      setError(e instanceof TurnoError ? e.message : mensajeDeError(e));
      if (e instanceof TurnoError) {
        setHora("");
        setPaso(3);
      }
    } finally {
      setEnviando(false);
    }
  }

  if (!profesionales && !error) return <Cargando texto="Cargando profesionales..." />;

  // ---------- Turno reservado ----------
  if (listo) {
    return (
      <main className="mx-auto w-full max-w-xl px-5 py-12">
        <div className={`${tarjeta} text-center`}>
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-jungle-green-100 text-3xl text-jungle-green-700">✓</div>
          <h1 className="mt-4 font-serif text-3xl font-extrabold text-jungle-green-900">
            {turnoAModificar ? "¡Turno modificado!" : "¡Turno reservado!"}
          </h1>
          <p className="mt-3 text-lg text-jungle-green-800">
            {listo.especialidad} con <strong>{listo.profesionalNombre}</strong>
            <br />
            <strong className="first-letter:uppercase">{formatearFecha(listo.fecha)}</strong> a las{" "}
            <strong>{listo.hora} h</strong>
          </p>
          <p className="mt-3 text-jungle-green-600">
            El consultorio va a confirmar tu turno. Podés verlo en “Mis turnos”.
          </p>
          <div className="mt-8 grid gap-3">
            <a href={linkGoogleCalendar(listo, profesional?.duracion)} target="_blank" rel="noopener noreferrer" className={botonSecundario}>
              🔔 Agregar recordatorio a Google Calendar
            </a>
            <Link href="/mis-turnos" className={botonPrimario}>
              Ver mis turnos
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10">
      <h1 className="font-serif text-3xl font-extrabold text-jungle-green-900 sm:text-4xl">
        {turnoAModificar ? "Modificar turno" : "Reservar turno"}
      </h1>

      <Pasos actual={paso} />

      {error && <div className="mb-6"><Alerta>{error}</Alerta></div>}

      {paso === 1 && (
        <PasoEspecialidad
          profesionales={profesionales ?? []}
          onElegir={(esp) => {
            setEspecialidad(esp);
            setProfesional(null);
            irA(2);
          }}
        />
      )}

      {paso === 2 && (
        <PasoProfesional
          especialidad={especialidad}
          profesionales={(profesionales ?? []).filter((p) => p.especialidad === especialidad)}
          onElegir={(p) => {
            setProfesional(p);
            setFecha("");
            setHora("");
            irA(3);
          }}
          onVolver={() => irA(1)}
        />
      )}

      {paso === 3 && profesional && (
        <PasoFechaHora
          profesional={profesional}
          fecha={fecha}
          hora={hora}
          onFecha={(f) => {
            setFecha(f);
            setHora("");
          }}
          onHora={setHora}
          onSiguiente={() => irA(4)}
          onVolver={turnoAModificar ? undefined : () => irA(2)}
        />
      )}

      {paso === 4 && profesional && (
        <section className={tarjeta}>
          <h2 className="text-2xl font-bold text-jungle-green-900">Revisá y confirmá</h2>
          <dl className="mt-5 grid gap-4 text-lg sm:grid-cols-2">
            <Dato titulo="Especialidad" valor={profesional.especialidad} />
            <Dato titulo="Profesional" valor={profesional.nombre} />
            <Dato titulo="Fecha" valor={formatearFecha(fecha)} />
            <Dato titulo="Hora" valor={`${hora} h`} />
            <Dato titulo="Paciente" valor={`${perfil?.nombre} · DNI ${perfil?.dni}`} />
          </dl>

          {!turnoAModificar && (
            <label className="mt-6 block">
              <span className={labelClase}>
                Motivo de la consulta <span className="font-normal text-jungle-green-500">(opcional)</span>
              </span>
              <textarea rows={3} maxLength={500} className={inputClase} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
            </label>
          )}

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button onClick={() => irA(3)} className={botonSecundario}>← Cambiar fecha y hora</button>
            <button onClick={confirmar} disabled={enviando} className={botonPrimario}>
              {enviando ? "Guardando..." : turnoAModificar ? "Confirmar cambio" : "Confirmar reserva"}
            </button>
          </div>
        </section>
      )}
    </main>
  );
}

// ---------------------------------------------------------------

function Pasos({ actual }: { actual: Paso }) {
  return (
    <ol className="my-8 grid grid-cols-4 gap-2" aria-label="Pasos de la reserva">
      {PASOS_EN_RESERVA.map((p, i) => {
        const n = i + 1;
        const estado = n < actual ? "hecho" : n === actual ? "actual" : "pendiente";
        return (
          <li key={p.titulo} aria-current={estado === "actual" ? "step" : undefined}>
            <div className={`h-2 rounded-full ${estado === "pendiente" ? "bg-jungle-green-100" : "bg-jungle-green-500"}`} />
            <p className={`mt-2 text-xs font-semibold sm:text-sm ${estado === "actual" ? "text-jungle-green-900" : "text-jungle-green-500"}`}>
              {n}. {p.titulo}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

function Dato({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div>
      <dt className="text-sm font-semibold text-jungle-green-600">{titulo}</dt>
      <dd className="font-semibold text-jungle-green-900 first-letter:uppercase">{valor}</dd>
    </div>
  );
}

// Paso 1 — Buscar profesional por especialidad
function PasoEspecialidad({
  profesionales,
  onElegir,
}: {
  profesionales: Profesional[];
  onElegir: (esp: string) => void;
}) {
  return (
    <section>
      <h2 className="text-2xl font-bold text-jungle-green-900">¿Qué especialidad necesitás?</h2>
      {profesionales.length === 0 && (
        <div className="mt-4">
          <Alerta tipo="info">
            El consultorio todavía no cargó profesionales. Si sos administrativo, cargalos desde{" "}
            <strong>Panel del consultorio → Profesionales y agendas</strong>.
          </Alerta>
        </div>
      )}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {ESPECIALIDADES.map((esp) => {
          const cantidad = profesionales.filter((p) => p.especialidad === esp).length;
          return (
            <button
              key={esp}
              disabled={cantidad === 0}
              onClick={() => onElegir(esp)}
              className="flex min-h-20 items-center justify-between rounded-2xl bg-white px-6 py-4 text-left ring-2 ring-jungle-green-100 transition hover:ring-jungle-green-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>
                <span className="block text-xl font-bold text-jungle-green-900">{esp}</span>
                <span className="text-jungle-green-600">
                  {cantidad === 0 ? "Sin profesionales disponibles" : `${cantidad} profesional${cantidad > 1 ? "es" : ""}`}
                </span>
              </span>
              <span aria-hidden className="text-2xl text-jungle-green-400">→</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// Paso 2 — Elegir profesional
function PasoProfesional({
  especialidad,
  profesionales,
  onElegir,
  onVolver,
}: {
  especialidad: string;
  profesionales: Profesional[];
  onElegir: (p: Profesional) => void;
  onVolver: () => void;
}) {
  return (
    <section>
      <h2 className="text-2xl font-bold text-jungle-green-900">Profesionales de {especialidad}</h2>
      <div className="mt-5 grid gap-4">
        {profesionales.length === 0 && (
          <Alerta tipo="info">Por ahora no hay profesionales disponibles en esta especialidad.</Alerta>
        )}
        {profesionales.map((p) => (
          <div key={p.id} className="flex flex-col gap-4 rounded-2xl bg-white p-6 ring-1 ring-jungle-green-100 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-jungle-green-100 font-serif text-xl font-extrabold text-jungle-green-700">
                {p.nombre.replace(/^(Dra?\.?\s+)/i, "").charAt(0)}
              </span>
              <div>
                <p className="text-xl font-bold text-jungle-green-900">{p.nombre}</p>
                <p className="text-jungle-green-700">
                  {p.dias.map((d) => DIAS_SEMANA[d]).join(", ")} · {p.horaInicio} a {p.horaFin} h
                </p>
              </div>
            </div>
            <button onClick={() => onElegir(p)} className={botonPrimario}>
              Ver horarios disponibles
            </button>
          </div>
        ))}
      </div>
      <button onClick={onVolver} className={`${botonSecundario} mt-6`}>← Cambiar especialidad</button>
    </section>
  );
}

// Paso 3 — Ver horarios disponibles y elegir fecha y hora
function PasoFechaHora({
  profesional,
  fecha,
  hora,
  onFecha,
  onHora,
  onSiguiente,
  onVolver,
}: {
  profesional: Profesional;
  fecha: string;
  hora: string;
  onFecha: (f: string) => void;
  onHora: (h: string) => void;
  onSiguiente: () => void;
  onVolver?: () => void;
}) {
  // Próximos días en los que atiende el profesional
  const dias = useMemo(() => {
    const hoy = hoyISO();
    return Array.from({ length: DIAS_RESERVA }, (_, i) => sumarDias(hoy, i)).filter((f) =>
      profesional.dias.includes(diaDeSemana(f))
    );
  }, [profesional]);

  const [horarios, setHorarios] = useState<{ hora: string; libre: boolean }[] | null>(null);
  const [error, setError] = useState("");
  const ultimaFecha = useRef(""); // para ignorar respuestas de un día que ya no está elegido

  async function elegirFecha(f: string) {
    onFecha(f);
    setHorarios(null);
    setError("");
    ultimaFecha.current = f;
    try {
      const lista = await horariosDisponibles(profesional, f);
      if (ultimaFecha.current === f) setHorarios(lista);
    } catch (e) {
      if (ultimaFecha.current === f) setError(mensajeDeError(e));
    }
  }

  const libres = horarios?.filter((h) => h.libre).length ?? 0;

  return (
    <section className={tarjeta}>
      <h2 className="text-2xl font-bold text-jungle-green-900">Elegí fecha y hora</h2>
      <p className="mt-1 text-jungle-green-700">
        {profesional.nombre} · {profesional.especialidad}
      </p>

      <h3 className="mt-6 font-semibold text-jungle-green-800">1. Elegí el día</h3>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
        {dias.map((f) => (
          <button
            key={f}
            onClick={() => elegirFecha(f)}
            className={`flex min-h-20 min-w-20 shrink-0 flex-col items-center justify-center rounded-2xl border-2 px-3 transition ${
              f === fecha
                ? "border-jungle-green-600 bg-jungle-green-600 text-white"
                : "border-jungle-green-100 bg-white text-jungle-green-900 hover:border-jungle-green-400"
            }`}
          >
            <span className="text-sm font-semibold">{DIAS_CORTOS[diaDeSemana(f)]}</span>
            <span className="text-lg font-bold">{formatearFechaCorta(f)}</span>
          </button>
        ))}
      </div>

      {fecha && (
        <>
          <h3 className="mt-6 font-semibold text-jungle-green-800">
            2. Elegí el horario <span className="font-normal first-letter:uppercase">— {formatearFecha(fecha)}</span>
          </h3>
          {error && <div className="mt-3"><Alerta>{error}</Alerta></div>}
          {!horarios && !error && <Cargando texto="Buscando horarios disponibles..." />}
          {horarios && (libres === 0 ? (
            <div className="mt-3"><Alerta tipo="info">No quedan horarios disponibles este día. Probá con otro.</Alerta></div>
          ) : (
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {horarios.map(({ hora: h, libre }) => (
                <button
                  key={h}
                  disabled={!libre}
                  onClick={() => onHora(h)}
                  aria-label={libre ? `Elegir ${h}` : `${h} ocupado`}
                  className={`min-h-12 rounded-xl border-2 text-base font-semibold transition ${
                    h === hora
                      ? "border-jungle-green-600 bg-jungle-green-600 text-white"
                      : libre
                        ? "border-jungle-green-200 text-jungle-green-800 hover:border-jungle-green-500 hover:bg-jungle-green-50"
                        : "cursor-not-allowed border-jungle-green-50 bg-jungle-green-50 text-jungle-green-300 line-through"
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          ))}
        </>
      )}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        {onVolver ? <button onClick={onVolver} className={botonSecundario}>← Cambiar profesional</button> : <Link href="/mis-turnos" className={botonSecundario}>← Volver a mis turnos</Link>}
        <button onClick={onSiguiente} disabled={!fecha || !hora} className={botonPrimario}>
          Continuar
        </button>
      </div>
    </section>
  );
}
