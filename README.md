# VC Pomodoro

Aplicación web de temporizador Pomodoro con integración de música SoundCloud, tareas y racha diaria.

## Colores

| Variable | Valor | Uso |
|---|---|---|
| `--primary` | `#ff66cc` | Color principal, acentos, borde del timer en modo foco |
| `--secondary` | `#66ccff` | Acento secundario (descansos cortos) |
| `--tertiary` | `#66ffcc` | Acento terciario (descansos largos) |
| `--background` | `#000000` | Fondo del proyecto |
| `--surface` | `#000000` | Superficie de tarjetas |
| `--surface-container` | `#111111` | Fondos de controles |
| `--surface-container-high` | `#1a1a1a` | Superficies elevadas |
| `--on-background` | `#ffffff` | Texto sobre fondo oscuro |
| `--on-primary` | `#000000` | Texto sobre color principal (botones) |
| `--outline` | `#66ccff` | Bordes de focus |
| `--outline-variant` | `#ff66cc` | Bordes alternativos |
| `--error` | `#ff4444` | Estados de error |
| `--primary-fixed` | `#ff99dd` | Variante clara del primario |

## Características del Timer

- **Modos de temporizador:**
  - **Enfoque (Focus):** 25 minutos por sesión — color rosa (`--primary`)
  - **Descanso corto (Short break):** 5 minutos — color verde (`--tertiary`)
  - **Descanso largo (Long break):** 15 minutos — color azul (`--secondary`)

- **Ciclos:** 4 sesiones de enfoque antes de un descanso largo. Cada descanso corto avanza al siguiente ciclo.

- **Display:** Temporizador con dígitos tipo "flap" animados en formato `MM:SS`.

- **Barra de progreso visual (Runway):** Barra gradiente que se llena progresivamente durante la sesión. Indicador con efecto glow en el color del modo actual.

- **Controles:**
  - Iniciar/Pausar
  - Reiniciar
  - Silenciar alarma
  - Configuración (ajustar duraciones de cada modo y número de ciclos)

- **Alarma:** Sonido generado con Web Audio API (triángulo) al finalizar cada sesión.

## Características Adicionales

- **Música SoundCloud:** Reproductor integrado con controles de reproducción, pausa, siguiente/anterior y control de volumen (porcentaje).
- **Racha diaria:** Widget flotante en la esquina superior izquierda que muestra los días consecutivos de visita (`localStorage`).
- **Diseño oscuro:** Estética oscura con fondo de cuadrícula y efecto de foco de luz que sigue el cursor del ratón.
- **Responsive:** Diseño adaptable a pantallas de distintos tamaños.

## Estructura del Proyecto

```
pomodoro_page/
├── index.html      # Estructura HTML principal
├── css/
│   └── styles.css  # Estilos CSS (variables, diseño responsivo)
└── js/
    └── script.js   # Lógica JavaScript completa
```

## Tecnologías

- HTML5
- CSS3 (variables CSS, animaciones, Flexbox)
- JavaScript (ES6+, Vanilla JS — sin frameworks)
- SoundCloud Widget API (reproductor de música)
- Web Audio API (sonidos de alarma)