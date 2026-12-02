import type { NextRequest } from "next/server";
import { crearTurno, listarTurnos, validarTurno } from "@/lib/turnos";
import { esAdmin } from "@/lib/auth";
import type { NuevoTurno } from "@/types/turno";

// GET /api/turnos -> lista todos los turnos (solo el dueño, con clave)
export async function GET(request: NextRequest) {
  if (!esAdmin(request)) {
    return Response.json({ error: "Clave incorrecta." }, { status: 401 });
  }
  const turnos = await listarTurnos();
  return Response.json({ turnos });
}

// POST /api/turnos -> el paciente reserva un turno
export async function POST(request: NextRequest) {
  let datos: Partial<NuevoTurno>;
  try {
    datos = await request.json();
  } catch {
    return Response.json({ error: "Datos inválidos." }, { status: 400 });
  }

  const error = validarTurno(datos);
  if (error) return Response.json({ error }, { status: 400 });

  try {
    const turno = await crearTurno(datos as NuevoTurno);
    return Response.json({ turno }, { status: 201 });
  } catch (e) {
    const mensaje = e instanceof Error ? e.message : "No se pudo reservar.";
    return Response.json({ error: mensaje }, { status: 409 });
  }
}
