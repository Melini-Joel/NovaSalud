# NovaSalud – Consultorio médico

Web del consultorio NovaSalud, hecha con **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4** y **Firebase (Firestore)**.

- **Pacientes:** reservan un turno eligiendo especialidad, fecha y uno de los horarios libres.
- **Dueño del consultorio:** entra a `/admin` con una clave, ve todos los turnos, los filtra y los confirma o cancela.

## Configurar Firebase (una sola vez)

1. En https://console.firebase.google.com creá un proyecto y agregá una **app web** (ícono `</>`).
2. Copiá el `firebaseConfig` que te muestra y pegá tus datos en **`src/lib/firebase.ts`** (`apiKey`, `authDomain`, `projectId`, etc.).
3. Andá a **Firestore Database → Crear base de datos** y elegí la ubicación `southamerica-east1` (São Paulo).
4. En la pestaña **Reglas**, pegá el contenido de `firestore.rules` y tocá **Publicar**.
5. Copiá `.env.example` como `.env.local` si querés cambiar la clave del panel.

> ⚠️ Con la conexión web, las reglas tienen que permitir leer la colección `turnos`, así que los datos
> de los pacientes no quedan privados. Está bien para un proyecto escolar o de prueba, no para pacientes reales.

## Cómo levantarlo

```bash
npm install
npm run dev
```

- Sitio: http://localhost:3000
- Panel del dueño: http://localhost:3000/admin (clave en `ADMIN_PASSWORD`, por defecto `novasalud2026`)
- Los turnos aparecen en Firebase Console → Firestore → colección `turnos`.

## Publicarlo en Vercel

Los datos de Firebase ya van en el código. En Vercel solo hace falta cargar `ADMIN_PASSWORD`
en **Settings → Environment Variables**.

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
    ├── lib/                    → config, firebase (tus datos de Firebase), turnos (Firestore), auth
    └── types/turno.ts
```

## Reglas de los turnos

- Lunes a viernes, de 08:00 a 18:00, turnos de 30 minutos (se cambia en `src/lib/config.ts`).
- No se pueden reservar fechas pasadas ni fines de semana.
- Un horario no se puede reservar dos veces para la misma especialidad; si el dueño cancela un turno, el horario se libera.

## Cómo se guardan los datos

- **`turnos`**: un documento por turno, con los datos del paciente y el estado.
- **`horarios`**: un documento por horario ocupado, sin datos personales. Su id es `fecha_hora_especialidad`,
  así es imposible que dos turnos tomen el mismo horario. Al cancelar un turno, el horario se borra y queda libre.
- La reserva usa una **transacción** de Firestore para que, si dos pacientes eligen el mismo horario a la vez, solo uno lo consiga.
