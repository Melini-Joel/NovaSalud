// Protección simple del panel del dueño mediante una clave.
// La clave se define en el archivo .env.local con la variable ADMIN_PASSWORD.

export function claveAdmin(): string {
  return process.env.ADMIN_PASSWORD ?? "novasalud2026";
}

export function esAdmin(request: Request): boolean {
  const clave = request.headers.get("x-admin-key");
  return !!clave && clave === claveAdmin();
}
