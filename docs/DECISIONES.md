# Decisiones — Coach de técnica

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-12-15 | El repo `trypartylol-max/coach` es la fuente de verdad; el artifact de Claude original queda obsoleto. | Evitar dos versiones divergentes. |
| 2026-12-15 | Una sola app con En vivo + Videos (no dos apps). | Comparten motor de análisis, historial y guía. |
| 2026-12-15 | Todo el procesamiento es local (MediaPipe Pose en el navegador); sin APIs de pago. | Privacidad, sin conexión, sin coste. |
| 2026-12-15 | Historial en el dispositivo (localStorage). Sincronización (p. ej. Supabase) solo si hace falta más adelante. | Sin login ni servidor por ahora. |
| 2026-12-15 | Revisión de pantalla de Estudio: la app prepara capturas e instrucciones; la revisión se hace pegándolas en Claude. | Fuera del artifact no hay acceso a Claude sin API de pago. |
| 2026-12-15 | Puntos de restauración como **ramas** `restauracion/<nombre>` además de tags. | Desde la sesión de Claude no se pueden subir tags; las ramas sí. |
| 2026-12-15 | Prioridad: validar en iPhone real antes de añadir funciones. | Nada se da por validado sin comprobarlo en el dispositivo. |
| 2026-12-15 | Hoja de ruta: Fase 1 entrenar mejor (hecha) · Fase 2 progreso (calendario, gráficos, récords, notas) · Fase 3 profesionalizar (rediseño, biblioteca, copias, personalización). Motor, correcciones, encuadre, voz y replay intactos hasta validar en iPhone. | Avanzar sin interferir con la validación. |
| 2026-12-15 | Progreso ignora intentos < 1 s (sin borrarlos). | Suelen ser pérdidas breves de seguimiento y falseaban «Primero/Mejor». |
| 2026-12-15 | Traducción como capa aparte (diccionario + reglas aplicados al mostrarse) en vez de reescribir los textos en cada archivo. | No tocar el motor pendiente de validar; añadir idiomas sin riesgo. |
| 2026-12-15 | La biblioteca vive en el panel de la guía (Técnica / Cómo grabar) y no como sexta pestaña. | En iPhone 5 pestañas ya llenan la barra; ficha y grabación van juntas. |

## Pendiente de decidir
- Cámara por defecto en vivo: frontal (actual, te ves en pantalla) o trasera (mejor calidad, solo voz).
- Copia de seguridad del historial: exportar/importar JSON (propuesto como siguiente paso).
