"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { useSesion } from "@/components/AuthProvider";
import type { Rol } from "@/types";
import { Cargando } from "@/components/ui";
import CompletarPerfil from "@/components/CompletarPerfil";

/** Muestra el contenido solo si hay sesión iniciada y el rol es uno de los permitidos. */
export default function RequiereSesion({
  roles,
  children,
}: {
  roles: Rol[];
  children: React.ReactNode;
}) {
  const { user, perfil, cargando, error } = useSesion();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!cargando && !user && !error) {
      router.replace(`/ingresar?volver=${encodeURIComponent(pathname)}`);
    }
  }, [cargando, user, error, router, pathname]);

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-5 py-16">
        <p className="rounded-2xl bg-red-50 p-5 text-red-700">{error}</p>
      </div>
    );
  }

  if (cargando || !user) return <Cargando />;

  if (!perfil) return <CompletarPerfil />;

  if (!roles.includes(perfil.rol)) {
    return (
      <div className="mx-auto max-w-xl px-5 py-16 text-center">
        <h1 className="font-serif text-2xl font-extrabold text-jungle-green-900">
          No tenés acceso a esta sección
        </h1>
        <p className="mt-2 text-jungle-green-700">
          Si sos parte del consultorio, pedile a un administrador que te asigne el rol.
        </p>
        <Link href="/" className="mt-6 inline-block font-semibold text-jungle-green-600 underline">
          Volver al inicio
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
