import "server-only";
import type { EstadoTurno, NuevoTurno, Turno } from "@/types/turno";
import {
  DIAS_SIN_ATENCION,
  ESPECIALIDADES,
  HORARIOS,
  diaDeSemana,
  hoyISO,
} from "@/lib/config";
import { getDb } from "@/lib/firebase";

// Los turnos se guardan en Firestore, en la colección "turnos".
// Cada documento es un turno; el id del documento es el id del turno.
const COLECCION = "turnos";

/** Error que se muestra tal cual al paciente (por ejemplo, horario ocupado). */
export class TurnoError extends Error {}

function coleccion() {
  return getDb().collection(COLECCION);
}

export async function listarTurnos(): Promise<Turno[]> {
  const snap = await coleccion().get();
  const turnos = snap.docs.map((d) => ({ ...(d.data() as Omit<Turno, "id">), id: d.id }));
  // Ordenamos acá para no necesitar un índice compuesto en Firestore
  return turnos.sort((a, b) =>
    `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`)
  );
}

/** Horarios ya tomados para una fecha y especialidad (los cancelados liberan el horario). */
export async function horariosOcupados(
  fecha: string,
  especialidad: string
): Promise<string[]> {
  const snap = await coleccion()
    .where("fecha", "==", fecha)
    .where("especialidad", "==", especialidad)
    .get();
  return snap.docs
    .map((d) => d.data() as Turno)
    .filter((t) => t.estado !== "cancelado")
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

/** Consulta los turnos activos que usan el mismo horario, dentro de una transacción. */
function consultaMismoHorario(fecha: string, hora: string, especialidad: string) {
  return coleccion()
    .where("fecha", "==", fecha)
    .where("hora", "==", hora)
    .where("especialidad", "==", especialidad);
}

export async function crearTurno(datos: NuevoTurno): Promise<Turno> {
  const db = getDb();
  const ref = coleccion().doc(); // id automático de Firestore

  const nuevo: Omit<Turno, "id"> = {
    nombre: datos.nombre.trim(),
    dni: datos.dni,
    email: datos.email.trim().toLowerCase(),
    telefono: datos.telefono.trim(),
    especialidad: datos.especialidad,
    fecha: datos.fecha,
    hora: datos.hora,
    motivo: datos.motivo?.trim() ?? "",
    estado: "pendiente",
    creadoEn: new Date().toISOString(),
  };

  // La transacción evita que dos pacientes reserven el mismo horario al mismo tiempo
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(consultaMismoHorario(nuevo.fecha, nuevo.hora, nuevo.especialidad));
    const ocupado = snap.docs.some((d) => (d.data() as Turno).estado !== "cancelado");
    if (ocupado) {
      throw new TurnoError("Ese horario ya fue reservado. Elegí otro, por favor.");
    }
    tx.create(ref, nuevo);
  });

  return { ...nuevo, id: ref.id };
}

export async function cambiarEstado(
  id: string,
  estado: EstadoTurno
): Promise<Turno | null> {
  const db = getDb();
  const ref = coleccion().doc(id);

  return db.runTransaction(async (tx) => {
    const doc = await tx.get(ref);
    if (!doc.exists) return null;
    const turno = { ...(doc.data() as Omit<Turno, "id">), id: doc.id };

    // Si se reactiva un turno cancelado, verificamos que nadie haya tomado ese horario
    if (turno.estado === "cancelado" && estado !== "cancelado") {
      const snap = await tx.get(consultaMismoHorario(turno.fecha, turno.hora, turno.especialidad));
      const ocupado = snap.docs.some(
        (d) => d.id !== id && (d.data() as Turno).estado !== "cancelado"
      );
      if (ocupado) {
        throw new TurnoError("Ese horario ya lo tomó otro paciente.");
      }
    }

    tx.update(ref, { estado });
    return { ...turno, estado };
  });
}
