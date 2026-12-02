# Carpeta de Diseño – NovaSalud

Esta carpeta es para el diseñador. Acá va todo el material de diseño del proyecto.
**No forma parte del código**: Next.js no la usa ni la publica.

## Estructura

```
Diseño/
├── UX Research/   → Entregas de diseño centrado en el usuario (ver abajo)
├── Logo/          → Logo en todas sus versiones (PNG, SVG, isotipo, versión blanca, etc.)
├── Mockups/       → Pantallas y prototipos (Figma exportado, PNG, PDF)
└── Exportables/   → Imágenes y recursos finales listos para usar en la web
```

## UX Research

| Archivo | Contenido |
|---------|-----------|
| `1 - NOVA SALUD - Problema, objetivo y solución.pptx` | Hipótesis, contexto, actores, facilitadores, obstaculizadores, objetivo y solución |
| `2 - NOVA SALUD - Proto-persona y benchmarking.pptx` | Benchmarking (Doctoralia, Calendly) y proto-personas Marisol Domínguez y Carlos Fernández |
| `3 - NOVA SALUD - POV y MVP.pptx` | POV (declaración principal y secundaria), funciones básicas del MVP y storytelling |

## Del diseño a la web (trazabilidad)

Cómo se implementó cada definición del equipo de diseño en el sitio.

### MVP · Pacientes

| # | Función del MVP | Dónde está en la web | Código |
|---|-----------------|----------------------|--------|
| 1 | Registro e inicio de sesión | `/registro` y `/ingresar` (Firebase Authentication) | `src/app/registro`, `src/app/ingresar`, `src/lib/auth.ts` |
| 2 | Buscar profesional por especialidad | `/reservar` → paso 1 **Especialidad** y paso 2 **Profesional** | `src/app/reservar/Reserva.tsx`, `src/lib/profesionales.ts` |
| 3 | Ver horarios disponibles | `/reservar` → paso 3 **Fecha y hora** (según la agenda del profesional; los ocupados aparecen tachados) | `horariosDisponibles()` en `src/lib/turnos.ts` |
| 4 | Reservar turno (fecha y hora) | `/reservar` → paso 4 **Confirmar** | `reservarTurno()` en `src/lib/turnos.ts` |
| 5 | Ver, modificar o cancelar turnos | `/mis-turnos`: **ver** y **cancelar**. *Modificar se quitó por decisión del equipo* (ver nota) | `src/app/mis-turnos`, `cancelarTurno()` |
| 6 | Recordatorios por notificación | Notificación del navegador y aviso dentro de la web 48 h antes del turno | `src/lib/recordatorios.ts`, `src/components/Recordatorios.tsx` |

> **Nota sobre "modificar":** el MVP del equipo de diseño incluye modificar turnos. En la implementación se
> decidió no ofrecer ese botón para simplificar la gestión del consultorio. Para cambiar un turno, el paciente
> lo cancela (el horario queda libre al instante) y reserva uno nuevo en el flujo de 4 pasos.

### MVP · Profesionales y administrativos

| # | Función del MVP | Dónde está en la web | Código |
|---|-----------------|----------------------|--------|
| 1 | Inicio de sesión | `/ingresar` (los lleva a `/panel` según su rol) | `src/lib/flujo.ts` → `destinoSegunRol()` |
| 2 | Cargar y administrar la agenda | `/panel` → **Mi agenda** / **Profesionales y agendas** (días, horario y duración de turnos) | `src/app/panel/Agenda.tsx` |
| 3 | Ver turnos reservados | `/panel` → **Turnos reservados** (con filtros) | `src/app/panel/TurnosReservados.tsx` |
| 4 | Confirmar o cancelar turnos | `/panel` → botones **Confirmar** y **Cancelar** | `cambiarEstado()` en `src/lib/turnos.ts` |

Además, la pestaña **Equipo** (solo administrativos) asigna los roles, porque los actores del proyecto son
pacientes, profesionales de la salud y personal administrativo.

### Para versiones futuras (no incluido en el MVP)

Chat paciente-consultorio · Historial de turnos y consultas · Filtro por obra social ·
Opiniones y valoraciones · Consulta en línea.

### Flujo de reserva

```
Iniciar sesión → 1. Especialidad → 2. Profesional → 3. Fecha y hora → 4. Confirmar → Recordatorio
```

Los pasos están definidos en un solo lugar (`src/lib/flujo.ts`) y los usan la portada
("Cómo reservar tu turno") y la barra de progreso de `/reservar`.

### Decisiones tomadas a partir del research

| Fuente | Decisión en la web |
|--------|--------------------|
| POV de **Carlos** (67 años, poca experiencia): "pocos pasos y botones grandes" | Botones y campos de mínimo 48 px de alto, un paso por pantalla, barra de progreso, campos y textos principales de 16 px o más |
| POV de **Marisol** (42 años, poco tiempo, usa el celular) | Diseño pensado primero para celular, reserva en 4 pasos, recordatorios para no olvidar los turnos |
| Frustración: "no encontrar horarios disponibles" | Solo se muestran los días que atiende el profesional y los horarios ocupados aparecen tachados |
| Frustración: "olvidar la fecha o el horario" | Recordatorios 48 h antes (aviso en la web y notificación del navegador) |
| Benchmarking (vocabulario de Doctoralia): "Reservar turno", "Especialidad", "Profesional" | Se usan exactamente esos términos en botones y títulos |
| Benchmarking (Calendly): elegir fecha y hora en pocos pasos | Selector de días como botones y grilla de horarios en la misma pantalla |
| Storytelling: "en un minuto reserva su turno. Sin llamadas, sin esperas." | Título principal de la portada |


## Paleta de colores (jungle-green)

| Token | Hex       | Uso sugerido                         |
|-------|-----------|--------------------------------------|
| 50    | `#effaf5` | Fondo general de la web              |
| 100   | `#d9f2e6` | Fondos suaves, tarjetas destacadas   |
| 200   | `#b5e5d0` | Bordes de inputs                     |
| 300   | `#85d0b5` | Detalles, hover claros               |
| 400   | `#52b594` | Botón principal sobre fondo oscuro   |
| 500   | `#36ab88` | Acentos, íconos                      |
| 600   | `#217a61` | Botón principal, links               |
| 700   | `#1a6250` | Hover de botones                     |
| 800   | `#174e40` | Textos secundarios                   |
| 900   | `#144036` | Títulos, header del panel            |
| 950   | `#0a241f` | Texto principal, footer              |

En el código se usan como clases de Tailwind, por ejemplo: `bg-jungle-green-600`, `text-jungle-green-900`.

## Tipografías

- **Títulos:** Fraunces (serif, peso 800), cercana al estilo del logo.
- **Textos:** Figtree (sans-serif).

## Cómo pasar un recurso a la web

1. Subí el archivo a `Diseño/Exportables/`.
2. El desarrollador lo copia a `public/` y lo usa en el código.
