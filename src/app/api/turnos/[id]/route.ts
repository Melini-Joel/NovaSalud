import type { NextRequest } from "next/server";
import { TurnoError, cambiarEstado } from "@/lib/turnos";
import { esAdmin } from "@/lib/auth";
import type { EstadoTurno } from "@/types/turno";

const ESTADOS: EstadoTurno[] = ["pendiente", "confirmado", "cancelado"];

// PATCH /api/turnos/:id -> el dueño confirma o cancela un turno
export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/turnos/[id]">
) {
  if (!esAdmin(request)) {
    return Response.json({ error: "Clave incorrecta." }, { status: 401 });
  }

  const { id } = await ctx.params;
  const { estado } = (await request.json().catch(() => ({}))) as {
    estado?: EstadoTurno;
  };

  if (!estado || !ESTADOS.includes(estado)) {
    return Response.json({ error: "Estado inválido." }, { status: 400 });
  }

  try {
    const turno = await cambiarEstado(id, estado);
    if (!turno) {
      return Response.json({ error: "Turno no encontrado." }, { status: 404 });
    }
    return Response.json({ turno });
  } catch (e) {
    if (e instanceof TurnoError) {
      return Response.json({ error: e.message }, { status: 409 });
    }
    console.error("Error al actualizar turno en Firebase:", e);
    return Response.json({ error: "No se pudo actualizar el turno." }, { status: 500 });
  }
}
