import type { NextRequest } from "next/server";
import { horariosOcupados } from "@/lib/turnos";

// GET /api/disponibilidad?fecha=YYYY-MM-DD&especialidad=...
// Devuelve los horarios ya ocupados (sin datos de pacientes).
export async function GET(request: NextRequest) {
  const fecha = request.nextUrl.searchParams.get("fecha");
  const especialidad = request.nextUrl.searchParams.get("especialidad");

  if (!fecha || !especialidad) {
    return Response.json({ ocupados: [] });
  }

  const ocupados = await horariosOcupados(fecha, especialidad);
  return Response.json({ ocupados });
}
