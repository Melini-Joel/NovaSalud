import Image from "next/image";
import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-jungle-green-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link href="/" aria-label="NovaSalud, ir al inicio">
          <Image
            src="/logo-novasalud.png"
            alt="NovaSalud"
            width={754}
            height={331}
            priority
            className="h-11 w-auto"
          />
        </Link>

        <nav className="flex items-center gap-1 text-sm font-medium text-jungle-green-800 sm:gap-6">
          <Link href="/#especialidades" className="hidden hover:text-jungle-green-600 sm:block">
            Especialidades
          </Link>
          <Link href="/#contacto" className="hidden hover:text-jungle-green-600 sm:block">
            Contacto
          </Link>
          <Link
            href="/#reservar"
            className="rounded-full bg-jungle-green-600 px-4 py-2 text-white transition hover:bg-jungle-green-700"
          >
            Reservar turno
          </Link>
        </nav>
      </div>
    </header>
  );
}
