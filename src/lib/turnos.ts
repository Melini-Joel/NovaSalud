import {
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  where,
} from "firebase/firestore";
import type { EstadoTurno, NuevoTurno, Turno } from "@/types/turno";
import {
  DIAS_SIN_ATENCION,
  ESPECIALIDADES,
  HORARIOS,
  diaDeSemana,
  hoyISO,
} from "@/lib/config";
import { db } from "@/lib/firebase";

// Firestore tiene dos colecciones:
//  - "turnos":   un documento por turno, con los datos del paciente.
//  - "horarios": un documento por horario ocupado (sin datos personales).
//                Su id es fecha_hora_especialidad, así es imposible que
//                dos turnos ocupen el mismo horario.
const turnosCol = collection(db, "turnos");
const horariosCol = collection(db, "horarios");

/** Error que se muestra tal cual al usuario (por ejemplo, horario ocupado). */
export class TurnoError extends Error {}

function idHorario(fecha: string, hora: string, especialidad: string) {
  const esp = especialidad
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, "-");
  return `${fecha}_${hora.replace(":", "")}_${esp}`;
}

export async function listarTurnos(): Promise<Turno[]> {
  const snap = await getDocs(turnosCol);
  const turnos = snap.docs.map((d) => ({ ...(d.data() as Omit<Turno, "id">), id: d.id }));
  // Ordenamos acá para no necesitar un índice compuesto en Firestore
  return turnos.sort((a, b) =>
    `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`)
  );
}

/** Horarios ya tomados para una fecha y especialidad. */
export async function horariosOcupados(
  fecha: string,
  especialidad: string
): Promise<string[]> {
  const snap = await getDocs(
    query(
      horariosCol,
      where("fecha", "==", fecha),
      where("especialidad", "==", especialidad)
    )
  );
  return snap.docs.map((d) => d.data().hora as string);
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
  const turnoRef = doc(turnosCol); // id automático
  const horarioRef = doc(horariosCol, idHorario(datos.fecha, datos.hora, datos.especialidad));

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
  await runTransaction(db, async (tx) => {
    const horario = await tx.get(horarioRef);
    if (horario.exists()) {
      throw new TurnoError("Ese horario ya fue reservado. Elegí otro, por favor.");
    }
    tx.set(horarioRef, {
      fecha: nuevo.fecha,
      hora: nuevo.hora,
      especialidad: nuevo.especialidad,
      turnoId: turnoRef.id,
    });
    tx.set(turnoRef, nuevo);
  });

  return { ...nuevo, id: turnoRef.id };
}

export async function cambiarEstado(
  id: string,
  estado: EstadoTurno
): Promise<Turno | null> {
  const turnoRef = doc(turnosCol, id);

  return runTransaction(db, async (tx) => {
    const snap = await tx.get(turnoRef);
    if (!snap.exists()) return null;
    const turno = { ...(snap.data() as Omit<Turno, "id">), id: snap.id };

    const horarioRef = doc(horariosCol, idHorario(turno.fecha, turno.hora, turno.especialidad));
    const horario = await tx.get(horarioRef);
    const esDeEsteTurno = horario.exists() && horario.data().turnoId === id;

    if (estado === "cancelado") {
      // Al cancelar se libera el horario
      if (esDeEsteTurno) tx.delete(horarioRef);
    } else if (!esDeEsteTurno) {
      // Se reactiva un turno cancelado: el horario tiene que seguir libre
      if (horario.exists()) {
        throw new TurnoError("Ese horario ya lo tomó otro paciente.");
      }
      tx.set(horarioRef, {
        fecha: turno.fecha,
        hora: turno.hora,
        especialidad: turno.especialidad,
        turnoId: id,
      });
    }

    tx.update(turnoRef, { estado });
    return { ...turno, estado };
  });
}
