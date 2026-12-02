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

  try {
    const ocupados = await horariosOcupados(fecha, especialidad);
    return Response.json({ ocupados });
  } catch (e) {
    console.error("Error al consultar disponibilidad en Firebase:", e);
    return Response.json({ error: "No se pudo consultar la disponibilidad." }, { status: 500 });
  }
}
