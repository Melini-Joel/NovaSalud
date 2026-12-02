import Link from "next/link";

export default function Footer() {
  return (
    <footer
      id="contacto"
      className="mt-auto bg-jungle-green-950 text-jungle-green-100"
    >
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-3">
        <div>
          <p className="font-serif text-2xl font-extrabold text-white">NovaSalud</p>
          <p className="mt-2 text-sm text-jungle-green-300">
            Atención médica cercana y profesional.
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold text-white">Horarios</p>
          <p>Lunes a viernes</p>
          <p>08:00 a 18:00 h</p>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold text-white">Contacto</p>
          <p>Av. Siempre Viva 123</p>
          <p>(011) 4000-0000</p>
          <p>turnos@novasalud.com</p>
        </div>
      </div>
      <div className="border-t border-jungle-green-900">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-5 py-4 text-xs text-jungle-green-400 sm:flex-row">
          <p>© 2026 NovaSalud. Todos los derechos reservados.</p>
          <Link href="/ingresar?volver=/panel" className="hover:text-white">
            Acceso profesionales y administrativos
          </Link>
        </div>
      </div>
    </footer>
  );
}
