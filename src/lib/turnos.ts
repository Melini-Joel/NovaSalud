import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { EstadoTurno, NuevoTurno, Turno } from "@/types/turno";
import {
  DIAS_SIN_ATENCION,
  ESPECIALIDADES,
  HORARIOS,
  diaDeSemana,
  hoyISO,
} from "@/lib/config";

// Los turnos se guardan en un archivo JSON (data/turnos.json).
// Es ideal para desarrollo y para presentar el proyecto. Para producción
// conviene reemplazar estas funciones por una base de datos (Firebase, Supabase, etc.).
const ARCHIVO = path.join(process.cwd(), "data", "turnos.json");

async function leerTodos(): Promise<Turno[]> {
  try {
    const contenido = await fs.readFile(ARCHIVO, "utf-8");
    return JSON.parse(contenido) as Turno[];
  } catch {
    return [];
  }
}

async function guardarTodos(turnos: Turno[]): Promise<void> {
  await fs.mkdir(path.dirname(ARCHIVO), { recursive: true });
  await fs.writeFile(ARCHIVO, JSON.stringify(turnos, null, 2), "utf-8");
}

export async function listarTurnos(): Promise<Turno[]> {
  const turnos = await leerTodos();
  return turnos.sort((a, b) =>
    `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`)
  );
}

/** Horarios ya tomados para una fecha y especialidad (los cancelados liberan el horario). */
export async function horariosOcupados(
  fecha: string,
  especialidad: string
): Promise<string[]> {
  const turnos = await leerTodos();
  return turnos
    .filter(
      (t) =>
        t.fecha === fecha &&
        t.especialidad === especialidad &&
        t.estado !== "cancelado"
    )
    .map((t) => t.hora);
}

export function validarTurno(datos: Partial<NuevoTurno>): string | null {
  const { nombre, dni, email, telefono, especialidad, fecha, hora } = datos;

  if (!nombre || nombre.trim().length < 3) return "Ingresá tu nombre completo.";
  if (!dni || !/^\d{7,8}$/.test(dni)) return "El DNI debe tener 7 u 8 números.";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Ingresá un email válido.";
  if (!telefono || telefono.replace(/\D/g, "").length < 8)
    return "Ingresá un teléfono válido.";
  if (!especialidad || !ESPECIALIDADES.includes(especialidad as never))
    return "Elegí una especialidad.";
  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return "Elegí una fecha.";
  if (fecha < hoyISO()) return "No se pueden reservar turnos en fechas pasadas.";
  if (DIAS_SIN_ATENCION.includes(diaDeSemana(fecha)))
    return "El consultorio no atiende sábados ni domingos.";
  if (!hora || !HORARIOS.includes(hora)) return "Elegí un horario válido.";
  return null;
}

export async function crearTurno(datos: NuevoTurno): Promise<Turno> {
  const turnos = await leerTodos();

  const ocupado = turnos.some(
    (t) =>
      t.fecha === datos.fecha &&
      t.hora === datos.hora &&
      t.especialidad === datos.especialidad &&
      t.estado !== "cancelado"
  );
  if (ocupado) {
    throw new Error("Ese horario ya fue reservado. Elegí otro, por favor.");
  }

  const nuevo: Turno = {
    ...datos,
    nombre: datos.nombre.trim(),
    email: datos.email.trim().toLowerCase(),
    motivo: datos.motivo?.trim() ?? "",
    id: randomUUID(),
    estado: "pendiente",
    creadoEn: new Date().toISOString(),
  };

  turnos.push(nuevo);
  await guardarTodos(turnos);
  return nuevo;
}

export async function cambiarEstado(
  id: string,
  estado: EstadoTurno
): Promise<Turno | null> {
  const turnos = await leerTodos();
  const turno = turnos.find((t) => t.id === id);
  if (!turno) return null;
  turno.estado = estado;
  await guardarTodos(turnos);
  return turno;
}
