import type { Metadata } from "next";
import { Suspense } from "react";
import RequiereSesion from "@/components/RequiereSesion";
import { Cargando } from "@/components/ui";
import Panel from "./Panel";

export const metadata: Metadata = {
  title: "Panel del consultorio | NovaSalud",
  robots: { index: false },
};

export default function PanelPage() {
  return (
    <Suspense fallback={<Cargando />}>
      <RequiereSesion roles={["profesional", "admin"]}>
        <Panel />
      </RequiereSesion>
    </Suspense>
  );
}
