# NovaSalud – Consultorio médico

Web del consultorio NovaSalud, hecha con **Next.js 16 (App Router)**, **TypeScript** y **Tailwind CSS 4**.

- **Pacientes:** reservan un turno eligiendo especialidad, fecha y uno de los horarios libres.
- **Dueño del consultorio:** entra a `/admin` con una clave, ve todos los turnos, los filtra y los confirma o cancela.

## Cómo levantarlo

```bash
npm install
cp .env.example .env.local   # y cambiá ADMIN_PASSWORD
npm run dev
```

- Sitio: http://localhost:3000
- Panel del dueño: http://localhost:3000/admin (clave por defecto: `novasalud2026`)

## Estructura

```
novasalud/
├── Diseño/                     → Carpeta del diseñador (logo, mockups, exportables)
├── data/turnos.json            → Se crea solo al reservar el primer turno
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
    ├── lib/                    → config (especialidades, horarios), turnos, auth
    └── types/turno.ts
```

## Reglas de los turnos

- Lunes a viernes, de 08:00 a 18:00, turnos de 30 minutos (se cambia en `src/lib/config.ts`).
- No se pueden reservar fechas pasadas ni fines de semana.
- Un horario no se puede reservar dos veces para la misma especialidad; si el dueño cancela un turno, el horario se libera.

## Importante antes de publicarlo

Los turnos se guardan en `data/turnos.json`. Funciona bien en tu computadora o en un servidor propio,
pero **en Vercel el disco no es permanente**, así que los turnos se perderían. Para publicarlo ahí,
reemplazá las funciones de `src/lib/turnos.ts` por una base de datos (Firebase, Supabase, Neon, etc.).
El resto del código no cambia.
