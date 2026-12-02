import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/ui";
import IngresarForm from "./IngresarForm";

export const metadata: Metadata = { title: "Iniciar sesión | NovaSalud" };

export default function IngresarPage() {
  return (
    <Suspense fallback={<Cargando />}>
      <IngresarForm />
    </Suspense>
  );
}
