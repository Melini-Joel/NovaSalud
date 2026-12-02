# NovaSalud – Consultorio médico

Plataforma web para gestionar turnos médicos, hecha con **Next.js 16 (App Router)**, **TypeScript**,
**Tailwind CSS 4** y **Firebase** (Authentication + Firestore).

Implementa el **MVP definido por el equipo de diseño** (ver `Diseño/UX Research/3 - NOVA SALUD - POV y MVP.pptx`).
La correspondencia completa entre cada función del MVP y la web está en **`Diseño/README.md`**.

| Pacientes | Profesionales y administrativos |
|-----------|---------------------------------|
| Registro e inicio de sesión | Inicio de sesión |
| Buscar profesional por especialidad | Cargar y administrar la agenda |
| Ver horarios disponibles | Ver turnos reservados |
| Reservar turno (fecha y hora) | Confirmar o cancelar turnos |
| Ver, modificar o cancelar turnos | |
| Recordatorios por notificación | |

## Flujo de reserva

```
Iniciar sesión → 1. Especialidad → 2. Profesional → 3. Fecha y hora → 4. Confirmar → Recordatorio
```

## Páginas

| Ruta | Quién | Para qué |
|------|-------|----------|
| `/` | Todos | Portada: storytelling, pasos para reservar, funciones y especialidades |
| `/registro` | Pacientes | Crear cuenta |
| `/ingresar` | Todos | Iniciar sesión (después redirige según el rol) |
| `/reservar` | Pacientes | Reservar turno en 4 pasos (también se usa para **modificar** un turno) |
| `/mis-turnos` | Pacientes | Ver, modificar y cancelar turnos; activar recordatorios |
| `/panel` | Profesionales y administrativos | Turnos reservados, agenda y equipo |

## Configurar Firebase (una sola vez)

1. En https://console.firebase.google.com creá un proyecto y agregá una **app web** (ícono `</>`).
2. Pegá tu `firebaseConfig` en **`src/lib/firebase.ts`** (`apiKey`, `authDomain`, `projectId`, etc.).
3. **Authentication → Comenzar → Método de acceso → Correo electrónico/contraseña → Habilitar.**
4. **Firestore Database → Crear base de datos** (ubicación `southamerica-east1`, São Paulo).
5. En **Firestore → Reglas**, pegá el contenido de `firestore.rules` y tocá **Publicar**.

### Crear el primer administrativo

Todas las cuentas nuevas son de **paciente**. Para el primer administrativo:

1. Registrate en la web (`/registro`).
2. En **Firestore → colección `usuarios`**, abrí el documento con tu email y cambiá el campo `rol` de
   `paciente` a `admin`.
3. Recargá la web: vas a entrar a `/panel`.

Desde ahí ya no hace falta tocar Firebase:

- **Profesionales y agendas:** la web ya trae un plantel de 12 profesionales (2 por especialidad, en
  `src/lib/profesionalesBase.ts`), así que **se puede reservar desde el primer momento**. Desde acá editás sus
  agendas, los desactivás o agregás profesionales nuevos.
- **Equipo:** cuando un profesional crea su cuenta, le asignás el rol *Profesional* y su ficha. A partir de ahí
  ve sus turnos y administra su propia agenda.

## Cómo levantarlo

```bash
npm install
npm run dev
```

Abrí http://localhost:3000.

## Publicarlo en Vercel

Los datos de Firebase ya van en el código, así que no hace falta cargar variables de entorno.
Después de publicarlo, agregá el dominio de Vercel en
**Firebase → Authentication → Configuración → Dominios autorizados**.

## Estructura

```
novasalud/
├── Diseño/                        → Material del diseñador + trazabilidad diseño → web
│   └── UX Research/               → Problema/objetivo/solución, proto-personas, POV y MVP
├── firestore.rules                → Reglas de seguridad de Firestore (por rol)
├── firebase.json                  → Config para la Firebase CLI / emulador
├── public/logo-novasalud.png
└── src/
    ├── app/
    │   ├── page.tsx               → Portada
    │   ├── registro/  ingresar/   → Registro e inicio de sesión
    │   ├── reservar/              → Flujo de reserva (Especialidad → Profesional → Fecha y hora → Confirmar)
    │   ├── mis-turnos/            → Ver, modificar o cancelar turnos + recordatorios
    │   ├── panel/                 → Turnos reservados, Agenda, Equipo
    │   ├── layout.tsx             → Header, recordatorios y footer comunes
    │   └── globals.css            → Paleta jungle-green (@theme de Tailwind 4)
    ├── components/                → AuthProvider (sesión), RequiereSesion, Header, Footer, Recordatorios, ui
    ├── lib/
    │   ├── firebase.ts            → TUS DATOS DE FIREBASE
    │   ├── auth.ts                → Registro, inicio de sesión y mensajes de error
    │   ├── flujo.ts               → Pasos del flujo de reserva
    │   ├── turnos.ts              → Reservar, modificar, cancelar, confirmar
    │   ├── profesionales.ts       → Profesionales y agendas
    │   ├── profesionalesBase.ts   → Plantel inicial (12 profesionales)
    │   ├── usuarios.ts            → Perfiles y roles
    │   ├── recordatorios.ts       → Notificaciones y Google Calendar
    │   └── config.ts              → Especialidades y funciones de fechas
    └── types/index.ts             → Usuario, Profesional, Turno
```

## Datos en Firestore

| Colección | Contenido | Quién puede leer |
|-----------|-----------|------------------|
| `usuarios` | Nombre, DNI, teléfono, email y **rol** de cada cuenta | La propia persona y el consultorio |
| `profesionales` | Profesionales agregados o editados desde el panel (el plantel inicial está en el código) | Todos (para buscar profesionales) |
| `turnos` | Un documento por turno, con los datos del paciente y el estado | El paciente dueño del turno y el consultorio |
| `horarios` | Un documento por horario ocupado, **sin datos personales** | Todos (para mostrar disponibilidad) |

- El id de cada documento de `horarios` es `profesional_fecha_hora`, así es imposible que dos turnos ocupen
  el mismo horario. Reservar, modificar y cancelar usan **transacciones** de Firestore.
- Al cancelar un turno, el horario se libera para otro paciente. Los turnos nunca se borran.

## Recordatorios

- Aviso dentro de la web y **notificación del navegador** para los turnos de las próximas 48 h
  (el paciente las activa en “Mis turnos”). Se muestran cuando el paciente abre NovaSalud.
- Botón **Agregar a Google Calendar** en cada turno: Calendar le avisa aunque no abra la web.
- Para enviar notificaciones push o emails automáticos con la web cerrada hace falta un servidor
  (Firebase Cloud Functions + Cloud Messaging, plan Blaze). Queda como mejora futura.
