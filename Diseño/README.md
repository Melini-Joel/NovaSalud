# Carpeta de Diseño – NovaSalud

Esta carpeta es para el diseñador. Acá va todo el material de diseño del proyecto.
**No forma parte del código**: Next.js no la usa ni la publica.

## Estructura

```
Diseño/
├── Logo/          → Logo en todas sus versiones (PNG, SVG, isotipo, versión blanca, etc.)
├── Mockups/       → Pantallas y prototipos (Figma exportado, PNG, PDF)
└── Exportables/   → Imágenes y recursos finales listos para usar en la web
```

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
