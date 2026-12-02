import type { NextRequest } from "next/server";
import { cambiarEstado } from "@/lib/turnos";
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

  const turno = await cambiarEstado(id, estado);
  if (!turno) {
    return Response.json({ error: "Turno no encontrado." }, { status: 404 });
  }
  return Response.json({ turno });
}
