# Registro de cambios — Coach de técnica

Formato: fecha · versión de caché (sw.js) · qué cambia · estado de validación.
Estados: **validado en iPhone** · **probado en navegador** (Chromium, tamaño iPhone) · **sin probar**.

## 2026-12-15 · v11 · Validación (rama de restauración: `restauracion/antes-validacion` = 765eaab)
- Nuevo: panel **Diagnóstico** en Ajustes (diag.js). Genera un informe del dispositivo (iOS, instalada o no, WebGL2, WASM SIMD, voces en español, Wake Lock, export, compartir, caché, espacio, rendimiento real de detección en vivo y en video, errores) con botón Copiar. No envía nada. — probado en navegador
- Nuevo: la pantalla se mantiene encendida (Wake Lock) con la cámara activa, en pantalla completa y durante el descanso (wake.js). — probado en navegador; **sin probar en iPhone**
- Arreglo: el service worker borra las cachés de versiones anteriores (antes cada versión dejaba ~25 MB). — probado en navegador
- Arreglo: exportar comparación ofrece «Guardar o compartir» (hoja de compartir de iOS) cuando el dispositivo puede compartir archivos; en iPhone oculta el enlace de descarga. — sin probar en iPhone
- Arreglo: colores de respaldo para iOS anterior a 17.5 (sin `light-dark()`). — probado en navegador
- Aviso en iPhone: desactivar el modo silencio para oír voz y tonos.
- Docs: este registro, DECISIONES.md y VALIDACION.md.
- Observado (sin cambiar todavía): en vivo, pérdidas breves de seguimiento crean intentos de menos de 1 s que cuentan como «Primero/Mejor» en Progreso. Revisar con datos del iPhone antes de subir el mínimo.

## 2026-12-15 · v10 · Fase 1 (765eaab) — punto anterior: tag `antes-fase-1` (449e481)
- Pantalla completa, temporizador de descanso configurable con pausa y tono, adaptación vertical/horizontal.
- Probado en navegador el 15-dic (ver diagnóstico): todo funciona; sin validar en iPhone.

## Antes de la Fase 1 (1064a21 → 449e481)
- Publicación en GitHub Pages con análisis local y modo sin conexión; coach en vivo de handstand con encuadre y voz en español; replay temporal, progreso, escena 3D; pestañas En vivo / Videos / Estudio / Progreso / Ajustes.
