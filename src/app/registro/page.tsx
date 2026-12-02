import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/ui";
import NuevaVisita from "@/components/NuevaVisita";
import RegistroForm from "./RegistroForm";

export const metadata: Metadata = { title: "Crear cuenta | NovaSalud" };

export default function RegistroPage() {
  return (
    <Suspense fallback={<Cargando />}>
      <NuevaVisita>
        <RegistroForm />
      </NuevaVisita>
    </Suspense>
  );
}
