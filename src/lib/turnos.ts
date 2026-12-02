import {
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  ahoraHHMM,
  diaDeSemana,
  generarHorarios,
  hoyISO,
} from "@/lib/config";
import type { EstadoTurno, Profesional, Turno, Usuario } from "@/types";

// Colecciones de Firestore:
//  - "turnos":   un documento por turno, con los datos del paciente.
//  - "horarios": un documento por horario ocupado, SIN datos personales.
//                Su id es profesional_fecha_hora, así es imposible que dos
//                turnos ocupen el mismo horario del mismo profesional.
const turnosCol = () => collection(db, "turnos");

/** Error con un mensaje para mostrar tal cual al usuario. */
export class TurnoError extends Error {}

function refHorario(profesionalId: string, fecha: string, hora: string) {
  return doc(db, "horarios", `${profesionalId}_${fecha}_${hora.replace(":", "")}`);
}

function aTurno(id: string, data: Record<string, unknown>): Turno {
  return { ...(data as Omit<Turno, "id">), id };
}

function ordenar(turnos: Turno[]): Turno[] {
  return turnos.sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));
}

// ---------------------------------------------------------------
// Ver horarios disponibles
// ---------------------------------------------------------------

/** Horarios libres de un profesional en una fecha, según su agenda. */
export async function horariosDisponibles(
  profesional: Profesional,
  fecha: string
): Promise<{ hora: string; libre: boolean }[]> {
  if (!profesional.dias.includes(diaDeSemana(fecha))) return [];

  const snap = await getDocs(
    query(
      collection(db, "horarios"),
      where("profesionalId", "==", profesional.id),
      where("fecha", "==", fecha)
    )
  );
  const ocupados = new Set(snap.docs.map((d) => d.data().hora as string));
  const esHoy = fecha === hoyISO();
  const ahora = ahoraHHMM();

  return generarHorarios(profesional.horaInicio, profesional.horaFin, profesional.duracion)
    .filter((hora) => !esHoy || hora > ahora) // hoy no se muestran horarios que ya pasaron
    .map((hora) => ({ hora, libre: !ocupados.has(hora) }));
}

// ---------------------------------------------------------------
// Reservar turno
// ---------------------------------------------------------------

export async function reservarTurno(datos: {
  paciente: Usuario;
  profesional: Profesional;
  fecha: string;
  hora: string;
  motivo: string;
}): Promise<Turno> {
  const { paciente, profesional, fecha, hora } = datos;
  const turnoRef = doc(turnosCol());
  const horarioRef = refHorario(profesional.id, fecha, hora);

  const nuevo: Omit<Turno, "id"> = {
    pacienteId: paciente.uid,
    pacienteNombre: paciente.nombre,
    pacienteDni: paciente.dni,
    pacienteTelefono: paciente.telefono,
    pacienteEmail: paciente.email,
    profesionalId: profesional.id,
    profesionalNombre: profesional.nombre,
    especialidad: profesional.especialidad,
    fecha,
    hora,
    motivo: datos.motivo.trim().slice(0, 500),
    estado: "pendiente",
    creadoEn: new Date().toISOString(),
  };

  // La transacción evita que dos pacientes reserven el mismo horario a la vez
  await runTransaction(db, async (tx) => {
    const horario = await tx.get(horarioRef);
    if (horario.exists()) {
      throw new TurnoError("Ese horario se acaba de ocupar. Elegí otro, por favor.");
    }
    tx.set(horarioRef, {
      profesionalId: profesional.id,
      fecha,
      hora,
      turnoId: turnoRef.id,
      pacienteId: paciente.uid,
    });
    tx.set(turnoRef, nuevo);
  });

  return { ...nuevo, id: turnoRef.id };
}

// ---------------------------------------------------------------
// Ver, modificar o cancelar turnos
// ---------------------------------------------------------------

/** Turnos del paciente que inició sesión. */
export async function turnosDelPaciente(pacienteId: string): Promise<Turno[]> {
  const snap = await getDocs(query(turnosCol(), where("pacienteId", "==", pacienteId)));
  return ordenar(snap.docs.map((d) => aTurno(d.id, d.data())));
}

/** Cambia la fecha y hora de un turno (vuelve a quedar pendiente de confirmación). */
export async function modificarTurno(turno: Turno, fecha: string, hora: string): Promise<void> {
  const turnoRef = doc(db, "turnos", turno.id);
  const viejoRef = refHorario(turno.profesionalId, turno.fecha, turno.hora);
  const nuevoRef = refHorario(turno.profesionalId, fecha, hora);

  await runTransaction(db, async (tx) => {
    const nuevo = await tx.get(nuevoRef);
    const viejo = await tx.get(viejoRef);
    if (nuevo.exists()) {
      throw new TurnoError("Ese horario ya está ocupado. Elegí otro, por favor.");
    }
    if (viejo.exists() && viejo.data().turnoId === turno.id) tx.delete(viejoRef);
    tx.set(nuevoRef, {
      profesionalId: turno.profesionalId,
      fecha,
      hora,
      turnoId: turno.id,
      pacienteId: turno.pacienteId,
    });
    tx.update(turnoRef, { fecha, hora, estado: "pendiente" });
  });
}

/** Cancela un turno y libera el horario (lo usa el paciente o el consultorio). */
export async function cancelarTurno(turno: Turno): Promise<void> {
  const turnoRef = doc(db, "turnos", turno.id);
  const horarioRef = refHorario(turno.profesionalId, turno.fecha, turno.hora);

  await runTransaction(db, async (tx) => {
    const horario = await tx.get(horarioRef);
    if (horario.exists() && horario.data().turnoId === turno.id) tx.delete(horarioRef);
    tx.update(turnoRef, { estado: "cancelado" });
  });
}

// ---------------------------------------------------------------
// Profesionales y administrativos
// ---------------------------------------------------------------

/** Ver turnos reservados: todos (admin) o los de un profesional. */
export async function turnosReservados(profesionalId?: string): Promise<Turno[]> {
  const q = profesionalId
    ? query(turnosCol(), where("profesionalId", "==", profesionalId))
    : turnosCol();
  const snap = await getDocs(q);
  return ordenar(snap.docs.map((d) => aTurno(d.id, d.data())));
}

/** Confirmar turno. Para cancelar se usa cancelarTurno (así se libera el horario). */
export async function cambiarEstado(turno: Turno, estado: EstadoTurno): Promise<void> {
  if (estado === "cancelado") return cancelarTurno(turno);
  await runTransaction(db, async (tx) => {
    tx.update(doc(db, "turnos", turno.id), { estado });
  });
}
