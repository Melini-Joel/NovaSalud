"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSesion } from "@/components/AuthProvider";
import { mensajeDeError, registrar } from "@/lib/auth";
import { Alerta, botonPrimario, inputClase, labelClase, tarjeta } from "@/components/ui";
import { destinoSegunRol } from "@/lib/flujo";
import CompletarPerfil from "@/components/CompletarPerfil";

const inicial = { nombre: "", dni: "", telefono: "", email: "", password: "", repetir: "" };

function validar(f: typeof inicial): string | null {
  if (f.nombre.trim().length < 3) return "Ingresá tu nombre y apellido.";
  if (!/^\d{7,8}$/.test(f.dni)) return "El DNI debe tener 7 u 8 números, sin puntos.";
  if (f.telefono.replace(/\D/g, "").length < 8) return "Ingresá un teléfono válido.";
  if (f.password.length < 6) return "La contraseña debe tener al menos 6 caracteres.";
  if (f.password !== f.repetir) return "Las contraseñas no coinciden.";
  return null;
}

export default function RegistroForm() {
  const router = useRouter();
  const volver = useSearchParams().get("volver");
  const { user, perfil, cargando, error: errorSesion, refrescarPerfil } = useSesion();
  const [form, setForm] = useState(inicial);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!cargando && user && perfil) router.replace(destinoSegunRol(perfil.rol, volver));
  }, [cargando, user, perfil, volver, router]);

  // La cuenta existe pero le falta el perfil (registro incompleto)
  if (!cargando && !enviando && user && !perfil && !errorSesion) return <CompletarPerfil />;

  const cambiar = (campo: keyof typeof inicial) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [campo]: campo === "dni" ? e.target.value.replace(/\D/g, "") : e.target.value }));

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const problema = validar(form);
    if (problema) {
      setError(problema);
      return;
    }
    setEnviando(true);
    setError("");
    try {
      await registrar(form);
      await refrescarPerfil();
    } catch (err) {
      setError(mensajeDeError(err));
      setEnviando(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-lg px-5 py-12">
      <form onSubmit={enviar} className={tarjeta}>
        <h1 className="font-serif text-3xl font-extrabold text-jungle-green-900">Crear cuenta</h1>
        <p className="mt-2 text-jungle-green-700">
          Registrate una sola vez y reservá tus turnos cuando quieras.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className={labelClase}>Nombre y apellido</span>
            <input required autoComplete="name" className={inputClase} value={form.nombre} onChange={cambiar("nombre")} />
          </label>
          <label>
            <span className={labelClase}>DNI</span>
            <input required inputMode="numeric" maxLength={8} placeholder="Sin puntos" className={inputClase} value={form.dni} onChange={cambiar("dni")} />
          </label>
          <label>
            <span className={labelClase}>Teléfono</span>
            <input required type="tel" autoComplete="tel" placeholder="11 1234-5678" className={inputClase} value={form.telefono} onChange={cambiar("telefono")} />
          </label>
          <label className="sm:col-span-2">
            <span className={labelClase}>Email</span>
            <input required type="email" autoComplete="email" className={inputClase} value={form.email} onChange={cambiar("email")} />
          </label>
          <label>
            <span className={labelClase}>Contraseña</span>
            <input required type="password" autoComplete="new-password" placeholder="Mínimo 6 caracteres" className={inputClase} value={form.password} onChange={cambiar("password")} />
          </label>
          <label>
            <span className={labelClase}>Repetir contraseña</span>
            <input required type="password" autoComplete="new-password" className={inputClase} value={form.repetir} onChange={cambiar("repetir")} />
          </label>
        </div>

        {error && <div className="mt-4"><Alerta>{error}</Alerta></div>}

        <button type="submit" disabled={enviando} className={`${botonPrimario} mt-6 w-full`}>
          {enviando ? "Creando cuenta..." : "Crear cuenta"}
        </button>

        <p className="mt-6 text-center text-jungle-green-700">
          ¿Ya tenés cuenta?{" "}
          <Link
            href={`/ingresar${volver ? `?volver=${encodeURIComponent(volver)}` : ""}`}
            className="font-semibold text-jungle-green-600 underline"
          >
            Iniciá sesión
          </Link>
        </p>
      </form>
    </main>
  );
}
