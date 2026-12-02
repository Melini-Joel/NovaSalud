import { Suspense } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ReservaForm from "@/components/ReservaForm";
import { ESPECIALIDADES } from "@/lib/config";

const pasos = [
  { n: "1", titulo: "Elegí la especialidad", texto: "Seleccioná el área médica que necesitás." },
  { n: "2", titulo: "Elegí fecha y horario", texto: "Ves al instante qué horarios están libres." },
  { n: "3", titulo: "Confirmá tus datos", texto: "Listo, el consultorio recibe tu turno." },
];

export default function Home() {
  return (
    <>
      <Header />

      <main>
        {/* Hero */}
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
              Turnos online · Lunes a viernes de 8 a 18 h
            </p>
            <h1 className="max-w-2xl font-serif text-4xl font-extrabold leading-tight sm:text-6xl">
              Tu salud, en el momento que vos elegís.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-jungle-green-200">
              En NovaSalud reservás tu turno en minutos, eligiendo el día y el horario que mejor te
              quedan. Sin llamadas ni esperas.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#reservar"
                className="rounded-full bg-jungle-green-400 px-6 py-3 font-semibold text-jungle-green-950 transition hover:bg-jungle-green-300"
              >
                Reservar turno
              </a>
              <a
                href="#especialidades"
                className="rounded-full border border-jungle-green-500 px-6 py-3 font-semibold text-jungle-green-100 transition hover:bg-jungle-green-800"
              >
                Ver especialidades
              </a>
            </div>
          </div>
        </section>

        {/* Cómo funciona */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="grid gap-6 sm:grid-cols-3">
            {pasos.map((p) => (
              <div key={p.n} className="rounded-2xl bg-white p-6 ring-1 ring-jungle-green-100">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-jungle-green-100 font-serif font-extrabold text-jungle-green-700">
                  {p.n}
                </span>
                <h3 className="mt-4 text-lg font-bold text-jungle-green-900">{p.titulo}</h3>
                <p className="mt-1 text-jungle-green-700">{p.texto}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Especialidades */}
        <section id="especialidades" className="scroll-mt-20 bg-jungle-green-100/60 py-16">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="font-serif text-3xl font-extrabold text-jungle-green-900 sm:text-4xl">
              Especialidades
            </h2>
            <p className="mt-2 text-jungle-green-700">
              Profesionales de distintas áreas, en un mismo lugar.
            </p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ESPECIALIDADES.map((esp) => (
                <li
                  key={esp}
                  className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 font-semibold text-jungle-green-800 ring-1 ring-jungle-green-100"
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-jungle-green-500" />
                  {esp}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Reserva */}
        <section id="reservar" className="scroll-mt-20 mx-auto max-w-6xl px-5 py-16">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 className="font-serif text-3xl font-extrabold text-jungle-green-900 sm:text-4xl">
                Reservá tu turno
              </h2>
              <p className="mt-3 text-jungle-green-700">
                Completá el formulario, elegí la fecha y uno de los horarios libres. Los horarios
                tachados ya están ocupados.
              </p>
              <ul className="mt-6 space-y-2 text-sm text-jungle-green-700">
                <li>• Turnos de 30 minutos.</li>
                <li>• Atención de lunes a viernes, de 08:00 a 18:00 h.</li>
                <li>• Traé tu DNI y credencial de obra social.</li>
              </ul>
            </div>
            <Suspense
              fallback={
                <div className="h-[640px] animate-pulse rounded-3xl bg-white ring-1 ring-jungle-green-100" />
              }
            >
              <ReservaForm />
            </Suspense>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
