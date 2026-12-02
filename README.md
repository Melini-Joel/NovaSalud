# NovaSalud – Consultorio médico

Web del consultorio NovaSalud, hecha con **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4** y **Firebase (Firestore)**.

- **Pacientes:** reservan un turno eligiendo especialidad, fecha y uno de los horarios libres.
- **Dueño del consultorio:** entra a `/admin` con una clave, ve todos los turnos, los filtra y los confirma o cancela.

## Configurar Firebase (una sola vez)

1. Entrá a https://console.firebase.google.com y creá un proyecto (por ejemplo `novasalud`).
2. Menú **Compilación → Firestore Database → Crear base de datos**. Elegí la ubicación `southamerica-east1` (São Paulo) y el **modo de producción**.
3. En la pestaña **Reglas**, pegá el contenido de `firestore.rules` y publicalo. Bloquea el acceso directo desde el navegador; todo pasa por la API de Next.
4. **⚙️ Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada**. Se descarga un JSON. **No lo subas a GitHub.**
5. Copiá `.env.example` como `.env.local` y completá con los datos de ese JSON:
   - `FIREBASE_PROJECT_ID` → `project_id`
   - `FIREBASE_CLIENT_EMAIL` → `client_email`
   - `FIREBASE_PRIVATE_KEY` → `private_key` (entre comillas, con los `\n` tal cual)

## Cómo levantarlo

```bash
npm install
npm run dev
```

- Sitio: http://localhost:3000
- Panel del dueño: http://localhost:3000/admin (clave en `ADMIN_PASSWORD`, por defecto `novasalud2026`)
- Los turnos aparecen en Firebase Console → Firestore → colección `turnos`.

## Publicarlo en Vercel

En **Settings → Environment Variables** cargá las mismas variables de `.env.local`
(`ADMIN_PASSWORD`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`) y volvé a desplegar.

## Estructura

```
novasalud/
├── Diseño/                     → Carpeta del diseñador (logo, mockups, exportables)
├── firestore.rules             → Reglas de seguridad de Firestore
├── firebase.json               → Config para el emulador / Firebase CLI
├── public/logo-novasalud.png
└── src/
    ├── app/
    │   ├── page.tsx            → Página principal + formulario de reserva
    │   ├── admin/page.tsx      → Panel del dueño
    │   ├── api/turnos/         → GET (listar, con clave) / POST (reservar)
    │   ├── api/turnos/[id]/    → PATCH (confirmar / cancelar)
    │   ├── api/disponibilidad/ → Horarios ocupados de una fecha
    │   ├── layout.tsx
    │   └── globals.css         → Paleta jungle-green (@theme de Tailwind 4)
    ├── components/             → Header, Footer, ReservaForm, AdminPanel
    ├── lib/                    → config, firebase (conexión), turnos (Firestore), auth
    └── types/turno.ts
```

## Reglas de los turnos

- Lunes a viernes, de 08:00 a 18:00, turnos de 30 minutos (se cambia en `src/lib/config.ts`).
- No se pueden reservar fechas pasadas ni fines de semana.
- Un horario no se puede reservar dos veces para la misma especialidad; si el dueño cancela un turno, el horario se libera.

## Cómo se guardan los datos

- Cada turno es un documento en la colección `turnos` de Firestore.
- La reserva usa una **transacción**: si dos pacientes eligen el mismo horario al mismo tiempo, solo uno lo consigue.
- La conexión usa el **SDK de administrador** (`firebase-admin`) y corre solo en el servidor. Las credenciales nunca llegan al navegador.

## Probar sin tocar la base real (opcional)

```bash
npm install -g firebase-tools
firebase emulators:start --only firestore --project demo-novasalud
```
En `.env.local` poné `FIREBASE_PROJECT_ID=demo-novasalud` y `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080`. El emulador necesita Java instalado.
