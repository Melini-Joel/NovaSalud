"use client";

import { Fragment } from "react";
import { useRouter, useSearchParams } from "next/navigation";

/**
 * Next.js 16 (cacheComponents) conserva el estado de las páginas ya visitadas.
 * En flujos que tienen que empezar de cero en cada visita (reservar, iniciar sesión,
 * registrarse) usamos bfcacheId como key, como recomienda la documentación de Next.
 * Volver con el botón "atrás" del navegador sí conserva lo que se estaba haciendo.
 */
export default function NuevaVisita({ children }: { children: React.ReactNode }) {
  const { bfcacheId } = useRouter();
  const params = useSearchParams().toString();
  return <Fragment key={`${bfcacheId}-${params}`}>{children}</Fragment>;
}
