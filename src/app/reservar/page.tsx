import type { Metadata } from "next";
import { Suspense } from "react";
import RequiereSesion from "@/components/RequiereSesion";
import { Cargando } from "@/components/ui";
import Reserva from "./Reserva";

export const metadata: Metadata = { title: "Reservar turno | NovaSalud" };

export default function ReservarPage() {
  return (
    <Suspense fallback={<Cargando />}>
      <RequiereSesion roles={["paciente"]}>
        <Reserva />
      </RequiereSesion>
    </Suspense>
  );
}
