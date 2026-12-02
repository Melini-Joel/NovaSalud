"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSesion } from "@/components/AuthProvider";
import { salir } from "@/lib/auth";

export default function Header() {
  const { user, perfil, cargando } = useSesion();
  const router = useRouter();
  const esStaff = perfil?.rol === "profesional" || perfil?.rol === "admin";

  async function cerrarSesion() {
    await salir();
    router.push("/");
  }

  const link = "rounded-full px-3 py-2 hover:bg-jungle-green-50 hover:text-jungle-green-600";

  return (
    <header className="sticky top-0 z-20 border-b border-jungle-green-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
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

        <nav className="flex flex-wrap items-center gap-1 text-sm font-semibold text-jungle-green-800 sm:text-base">
          {!cargando && user && perfil?.rol === "paciente" && (
            <Link href="/mis-turnos" className={link}>
              Mis turnos
            </Link>
          )}
          {!cargando && user && esStaff && (
            <Link href="/panel" className={link}>
              Panel del consultorio
            </Link>
          )}
          {!cargando && !esStaff && (
            <Link
              href="/reservar"
              className="rounded-full bg-jungle-green-600 px-4 py-2.5 text-white transition hover:bg-jungle-green-700"
            >
              Reservar turno
            </Link>
          )}
          {!cargando && !user && (
            <Link href="/ingresar" className={link}>
              Iniciar sesión
            </Link>
          )}
          {!cargando && user && (
            <button onClick={cerrarSesion} className={link}>
              Salir
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
