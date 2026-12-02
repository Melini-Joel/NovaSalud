"use client";

import { useState } from "react";
import { useSesion } from "@/components/AuthProvider";
import { crearPerfil, mensajeDeError, salir } from "@/lib/auth";
import { Alerta, botonPrimario, botonSecundario, inputClase, labelClase, tarjeta } from "@/components/ui";

/**
 * Se muestra cuando la cuenta existe en Firebase Authentication pero no tiene
 * perfil en la colección "usuarios" (por ejemplo, si el registro se cortó a la mitad).
 */
export default function CompletarPerfil() {
  const { user, refrescarPerfil } = useSesion();
  const [nombre, setNombre] = useState(user?.displayName ?? "");
  const [dni, setDni] = useState("");
  const [telefono, setTelefono] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (nombre.trim().length < 3) return setError("Ingresá tu nombre y apellido.");
    if (!/^\d{7,8}$/.test(dni)) return setError("El DNI debe tener 7 u 8 números, sin puntos.");
    if (telefono.replace(/\D/g, "").length < 8) return setError("Ingresá un teléfono válido.");
    setEnviando(true);
    setError("");
    try {
      await crearPerfil(user.uid, { nombre, dni, telefono, email: user.email ?? "" });
      await refrescarPerfil();
    } catch (err) {
      setError(mensajeDeError(err));
      setEnviando(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-lg px-5 py-12">
      <form onSubmit={guardar} className={tarjeta}>
        <h1 className="font-serif text-3xl font-extrabold text-jungle-green-900">Completá tus datos</h1>
        <p className="mt-2 text-jungle-green-700">
          Tu cuenta ({user?.email}) está creada, pero faltan tus datos para poder reservar turnos.
        </p>
        <div className="mt-6 grid gap-4">
          <label>
            <span className={labelClase}>Nombre y apellido</span>
            <input required className={inputClase} value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </label>
          <label>
            <span className={labelClase}>DNI</span>
            <input required inputMode="numeric" maxLength={8} placeholder="Sin puntos" className={inputClase} value={dni} onChange={(e) => setDni(e.target.value.replace(/\D/g, ""))} />
          </label>
          <label>
            <span className={labelClase}>Teléfono</span>
            <input required type="tel" placeholder="11 1234-5678" className={inputClase} value={telefono} onChange={(e) => setTelefono(e.target.value)} />
          </label>
        </div>
        {error && <div className="mt-4"><Alerta>{error}</Alerta></div>}
        <div className="mt-6 grid gap-3">
          <button type="submit" disabled={enviando} className={botonPrimario}>
            {enviando ? "Guardando..." : "Guardar y continuar"}
          </button>
          <button type="button" onClick={() => salir()} className={botonSecundario}>
            Salir
          </button>
        </div>
      </form>
    </main>
  );
}
