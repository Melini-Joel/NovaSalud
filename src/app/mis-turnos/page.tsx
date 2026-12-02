import type { Metadata } from "next";
import { Suspense } from "react";
import RequiereSesion from "@/components/RequiereSesion";
import { Cargando } from "@/components/ui";
import MisTurnos from "./MisTurnos";

export const metadata: Metadata = { title: "Mis turnos | NovaSalud" };

export default function MisTurnosPage() {
  return (
    <Suspense fallback={<Cargando />}>
      <RequiereSesion roles={["paciente"]}>
        <MisTurnos />
      </RequiereSesion>
    </Suspense>
  );
}
