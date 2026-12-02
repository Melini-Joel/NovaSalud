"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSesion } from "@/components/AuthProvider";
import { ingresar, mensajeDeError, recuperarClave } from "@/lib/auth";
import { destinoSegunRol } from "@/lib/flujo";
import CompletarPerfil from "@/components/CompletarPerfil";
import { Alerta, botonPrimario, inputClase, labelClase, tarjeta } from "@/components/ui";

export default function IngresarForm() {
  const router = useRouter();
  const volver = useSearchParams().get("volver");
  const { user, perfil, cargando, error: errorSesion } = useSesion();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Si ya hay sesión (o recién se inició), redirige según el rol
  useEffect(() => {
    if (!cargando && user && perfil) router.replace(destinoSegunRol(perfil.rol, volver));
  }, [cargando, user, perfil, volver, router]);

  // La cuenta existe pero le falta el perfil (registro incompleto)
  if (!cargando && user && !perfil && !errorSesion) return <CompletarPerfil />;

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");
    setAviso("");
    try {
      await ingresar(email, password);
      // la redirección la hace el useEffect cuando se carga el perfil
    } catch (err) {
      setError(mensajeDeError(err));
      setEnviando(false);
    }
  }

  async function olvideClave() {
    if (!email) {
      setError("Escribí tu email y después tocá “Olvidé mi contraseña”.");
      return;
    }
    try {
      await recuperarClave(email);
      setAviso("Te enviamos un email para crear una nueva contraseña.");
      setError("");
    } catch (err) {
      setError(mensajeDeError(err));
    }
  }

  return (
    <main className="mx-auto w-full max-w-md px-5 py-12">
      <form onSubmit={enviar} className={tarjeta}>
        <h1 className="font-serif text-3xl font-extrabold text-jungle-green-900">Iniciar sesión</h1>
        <p className="mt-2 text-jungle-green-700">
          Pacientes, profesionales y administrativos ingresan desde acá.
        </p>

        <label className="mt-6 block">
          <span className={labelClase}>Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            className={inputClase}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <label className="mt-4 block">
          <span className={labelClase}>Contraseña</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            className={inputClase}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <button type="button" onClick={olvideClave} className="mt-2 text-sm font-semibold text-jungle-green-600 underline">
          Olvidé mi contraseña
        </button>

        <div className="mt-4 space-y-3">
          {error && <Alerta>{error}</Alerta>}
          {!error && errorSesion && user && <Alerta>{errorSesion}</Alerta>}
          {aviso && <Alerta tipo="ok">{aviso}</Alerta>}
        </div>

        <button type="submit" disabled={enviando && !errorSesion} className={`${botonPrimario} mt-6 w-full`}>
          {enviando && !errorSesion ? "Ingresando..." : "Iniciar sesión"}
        </button>

        <p className="mt-6 text-center text-jungle-green-700">
          ¿No tenés cuenta?{" "}
          <Link
            href={`/registro${volver ? `?volver=${encodeURIComponent(volver)}` : ""}`}
            className="font-semibold text-jungle-green-600 underline"
          >
            Registrate
          </Link>
        </p>
      </form>
    </main>
  );
}
