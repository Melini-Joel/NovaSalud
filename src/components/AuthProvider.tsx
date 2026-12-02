"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { auth, mensajeDeError } from "@/lib/auth";
import { obtenerUsuario } from "@/lib/usuarios";
import type { Usuario } from "@/types";

interface Sesion {
  user: User | null; // cuenta de Firebase Authentication
  perfil: Usuario | null; // datos y rol (colección "usuarios")
  cargando: boolean;
  error: string;
  refrescarPerfil: () => Promise<void>;
}

const SesionContext = createContext<Sesion>({
  user: null,
  perfil: null,
  cargando: true,
  error: "",
  refrescarPerfil: async () => {},
});

export function useSesion() {
  return useContext(SesionContext);
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [perfil, setPerfil] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let unsub = () => {};
    try {
      unsub = onAuthStateChanged(auth(), async (u) => {
        setUser(u);
        if (u) setCargando(true); // mientras se carga el perfil
        if (!u) {
          setPerfil(null);
          setError("");
          setCargando(false);
          return;
        }
        setError("");
        try {
          // Justo después de registrarse el perfil puede tardar un instante en existir
          let p = await obtenerUsuario(u.uid);
          if (!p) {
            await new Promise((r) => setTimeout(r, 1200));
            p = await obtenerUsuario(u.uid);
          }
          setPerfil(p);
          setError("");
        } catch (e) {
          setError(mensajeDeError(e));
        } finally {
          setCargando(false);
        }
      });
    } catch (e) {
      // Pasa si todavía no se cargaron los datos en src/lib/firebase.ts
      Promise.resolve().then(() => {
        setError(mensajeDeError(e));
        setCargando(false);
      });
    }
    return () => unsub();
  }, []);

  const refrescarPerfil = useCallback(async () => {
    if (user) setPerfil(await obtenerUsuario(user.uid));
  }, [user]);

  return (
    <SesionContext.Provider value={{ user, perfil, cargando, error, refrescarPerfil }}>
      {children}
    </SesionContext.Provider>
  );
}
