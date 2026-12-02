import Link from "next/link";
import { ESPECIALIDADES } from "@/lib/config";
import { PASOS_RESERVA } from "@/lib/flujo";

// Funciones del MVP definidas por el equipo de diseño (POV & MVP)
const funcionesPacientes = [
  "Registro e inicio de sesión",
  "Buscar profesional por especialidad",
  "Ver horarios disponibles",
  "Reservar turno (fecha y hora)",
  "Ver, modificar o cancelar turnos",
  "Recordatorios por notificación",
];

const funcionesConsultorio = [
  "Inicio de sesión",
  "Cargar y administrar la agenda",
  "Ver turnos reservados",
  "Confirmar o cancelar turnos",
];

export default function Home() {
  return (
    <main>
      {/* Hero: storytelling del equipo de diseño */}
      <section className="relative overflow-hidden bg-jungle-green-900 text-white">
        <div
          aria-hidden
          className="absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full border-[3rem] border-jungle-green-700/40"
        />
        <div
          aria-hidden
          className="absolute -bottom-40 right-40 h-80 w-80 rounded-full border-[2.5rem] border-jungle-green-500/20"
        />
        <div className="relative mx-auto max-w-6xl px-5 py-20 sm:py-28">
          <p className="mb-4 inline-block rounded-full bg-jungle-green-800 px-4 py-1 text-sm text-jungle-green-200">
            Turnos médicos online
          </p>
          <h1 className="max-w-3xl font-serif text-4xl font-extrabold leading-tight sm:text-6xl">
            Reservá tu turno en un minuto.
            <span className="block text-jungle-green-300">Sin llamadas, sin esperas.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-jungle-green-200">
            Buscá tu profesional por especialidad, elegí el día y el horario que te quedan mejor y
            gestioná tus turnos desde el celular.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/reservar"
              className="inline-flex min-h-12 items-center rounded-full bg-jungle-green-400 px-7 py-3 text-lg font-semibold text-jungle-green-950 transition hover:bg-jungle-green-300"
            >
              Reservar turno
            </Link>
            <Link
              href="/registro"
              className="inline-flex min-h-12 items-center rounded-full border-2 border-jungle-green-500 px-7 py-3 text-lg font-semibold text-jungle-green-100 transition hover:bg-jungle-green-800"
            >
              Crear cuenta
            </Link>
          </div>
        </div>
      </section>

      {/* Cómo reservar: mismos pasos que el flujo de /reservar */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-serif text-3xl font-extrabold text-jungle-green-900 sm:text-4xl">
          Cómo reservar tu turno
        </h2>
        <p className="mt-2 text-lg text-jungle-green-700">Pocos pasos, claros y sin vueltas.</p>
        <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {PASOS_RESERVA.map((p, i) => (
            <li key={p.titulo} className="rounded-2xl bg-white p-6 ring-1 ring-jungle-green-100">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-jungle-green-100 font-serif text-lg font-extrabold text-jungle-green-700">
                {i + 1}
              </span>
              <h3 className="mt-4 text-lg font-bold text-jungle-green-900">{p.titulo}</h3>
              <p className="mt-1 text-jungle-green-700">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Funciones (MVP) */}
      <section className="bg-jungle-green-100/60 py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-8 ring-1 ring-jungle-green-100">
            <h2 className="font-serif text-2xl font-extrabold text-jungle-green-900">Para pacientes</h2>
            <ul className="mt-5 space-y-3">
              {funcionesPacientes.map((f) => (
                <li key={f} className="flex items-start gap-3 text-lg text-jungle-green-800">
                  <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-jungle-green-500 text-sm text-white">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/reservar" className="mt-6 inline-block font-semibold text-jungle-green-600 underline">
              Reservar turno
            </Link>
          </div>
          <div className="rounded-3xl bg-jungle-green-900 p-8 text-white">
            <h2 className="font-serif text-2xl font-extrabold">Para profesionales y administrativos</h2>
            <ul className="mt-5 space-y-3">
              {funcionesConsultorio.map((f) => (
                <li key={f} className="flex items-start gap-3 text-lg text-jungle-green-100">
                  <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-jungle-green-400 text-sm text-jungle-green-950">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/ingresar?volver=/panel" className="mt-6 inline-block font-semibold text-jungle-green-300 underline">
              Iniciar sesión en el panel
            </Link>
          </div>
        </div>
      </section>

      {/* Especialidades */}
      <section id="especialidades" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
        <h2 className="font-serif text-3xl font-extrabold text-jungle-green-900 sm:text-4xl">
          Especialidades
        </h2>
        <p className="mt-2 text-lg text-jungle-green-700">
          Elegí la especialidad y te mostramos los profesionales disponibles.
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ESPECIALIDADES.map((esp) => (
            <li key={esp}>
              <Link
                href={`/reservar?especialidad=${encodeURIComponent(esp)}`}
                className="flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4 text-lg font-semibold text-jungle-green-800 ring-1 ring-jungle-green-100 transition hover:ring-jungle-green-400"
              >
                <span className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-jungle-green-500" />
                  {esp}
                </span>
                <span aria-hidden className="text-jungle-green-400">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
