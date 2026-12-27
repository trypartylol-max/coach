# Registro de cambios — Coach de técnica

Formato: fecha · versión de caché (sw.js) · qué cambia · estado de validación.
Estados: **validado en iPhone** · **probado en navegador** (Chromium, tamaño iPhone) · **sin probar**.

## 2026-12-27 · v24 · La app se actualiza sola
- Al abrirla o volver a ella busca una versión nueva y se recarga; si hay un video, cámara o análisis en marcha, muestra el botón «Versión nueva lista · Actualizar».
- iPhone girado: cabecera compacta en todas las pestañas, comparación siempre lado a lado y pantalla completa automática también si ya estaba girado al terminar el análisis.
- Los intentos en vivo de menos de 1 s (pérdidas de seguimiento) ya no cuentan en el historial de En vivo.

## 2026-12-27 · v23 · Análisis más rápido, figura nueva, pantalla completa y videos en el historial (restauración: `restauracion/antes-v23` = 7d07232)
- **Velocidad:** el modo Rápido toma ~5 muestras por segundo (7 en Calistenia y Rodilla) e interpola a 10 fps. Video de prueba de 22 s en ordenador sin GPU: 171 s (v20) → 66 s (v22) → 36–38 s, con la misma corrección principal (19,0 s y 17–19 % frente a 19,1 s y 21 %). Sin medir en iPhone.
- **Videos trabados:** «Detener» responde siempre; límite de tiempo en saltos, carga del modelo y primera detección; si no llegan fotogramas se cambia de método. Antes un video atascado dejaba la app «ocupada» y bloqueaba el siguiente.
- **Actualizaciones:** el modelo (~25 MB) se copia de la versión anterior en vez de descargarse otra vez.
- **Postura corregida:** figura con volumen, centrada y a tamaño fijo, con proporciones estables e izquierda/derecha sin cruzar (figure.js). Solo dibujo: las reglas de corrección no cambian.
- Aviso cuando no se ven los pies en más del 25 % del video.
- **Pantalla completa** en Videos: tu video a la izquierda y la corrección a la derecha; se abre sola al girar el teléfono o con el botón (también con el giro bloqueado).
- **Historial:** «Guardar en historial» guarda también el video (últimos 10, solo en el dispositivo, fuera de la copia de seguridad) y «Ver video» lo reabre sin analizar de nuevo.

## 2026-12-27 · v22 · Videos más rápidos
- Modo Rápido (por defecto): reproduce el video y analiza sobre la marcha en vez de saltar fotograma a fotograma; interpola a 10 fps. Video de prueba de 22 s en ordenador sin GPU: 171 s → 66 s (≈2,6×) con el mismo resultado (19,1 s; 20 % frente a 21 %; misma corrección principal). Detallado (15 fps, saltos) en Ajustes.
- Probado y descartado: modelo ligero (≈3,9×), porque cambiaba la corrección principal.
- Sin medir en iPhone.

## 2026-12-27 · v21 · Intentos de En vivo grabados
- Cada intento de ≥1 s se guarda en el dispositivo (imágenes con puntos y corrección, sin audio; hasta 30 intentos, 30 s cada uno). Se ven en Progreso → Handstand en vivo. No entran en la copia de seguridad.
- Subir un video ya no falla en silencio; si el detector no responde en 12 s, se reinicia.

## 2026-12-25 · v21 · Icono nuevo
- La parada de manos, más gruesa y sobre fondo naranja, para distinguirla de las otras apps. Fuente: `tools/icono.svg` (reemplaza a `tools/icons.py`). Probado en navegador; sin probar en iPhone.

## 2026-12-16 · v20 · Vista en móvil y escritorio (solo presentación)
- **Escritorio, En vivo:** mientras se espera el permiso de cámara la columna de la imagen quedaba vacía y los controles se veían angostos a la derecha. Ahora van centrados en una sola columna.
- **Pantalla completa en vertical:** la cámara ocupa el alto que queda y ya no se corta por abajo (la leyenda queda visible).
- **Videos:** en móvil, los botones −1 · ▶ · +1 · velocidad miden 44 px de alto y llenan la fila (antes 36 px). En escritorio quedan alineados a la izquierda con el resto de la barra.
- **Favoritos:** accesos rápidos y botón ☆ Favorito a 40 px de alto en móvil (antes 32–34 px).
- **Ajustes:** Idioma, Tema y Abrir la app en con selectores del mismo ancho; en móvil alineados con Objetivo, Frecuencia y Estilo.
- **Pantallas muy anchas (≥ 1800 px):** el contenido usa hasta 1360 px en vez de 1040 px.
- Icono de pestaña en el navegador (antes daba error 404 por favicon.ico en la consola).
- Motor, textos y estilo sin cambios. Probado en navegador (Chromium 390×844, 1440×900 y 2560×1400; español e inglés); sin probar en iPhone.

## 2026-12-15 · Licencias
- Nuevo `LICENSE` (MIT) para el código propio de Coach.
- Nuevo `THIRD_PARTY_NOTICES.md` y `LICENSES/Apache-2.0.txt`: avisos de MediaPipe Pose y Closure Library (Apache 2.0) y de las fuentes Inter y Outfit (OFL).
- Solo documentación; la app no cambia.

## 2026-12-15 · v19 · Fase 3 (4/4) — Personalización (restauración: `restauracion/antes-favoritos` = 7642d93)
- **Favoritos:** botón ☆/★ en cada ficha de la Biblioteca. Los favoritos aparecen como accesos rápidos arriba en Videos; un toque cambia de disciplina y ejercicio.
- **Abrir la app en** (Ajustes): En vivo, Videos, Estudio, Progreso o la última usada.
- La app recuerda el ejercicio elegido en cada disciplina (Calistenia, Rodilla).
- Español e inglés. Probado en navegador; sin probar en iPhone.

## 2026-12-15 · v18 · Controles de reproducción compactos
- En la pestaña Videos, los controles van en una sola fila: −1 · ▶/❚❚ · +1 · velocidad. Los nombres completos se mantienen en las etiquetas de accesibilidad.
- Exportar y Guardar siguen debajo, sin cambios. Probado en navegador (español/inglés, móvil y escritorio); sin probar en iPhone.

## 2026-12-15 · v17 · Fase 3 (3/4) — Biblioteca de ejercicios (restauración: `restauracion/antes-biblioteca` = d71a52e)
- El botón de la cabecera pasa a ser **Biblioteca** (library.js). Cada ejercicio tiene dos vistas: **Técnica** (nueva) y **Cómo grabar** (la guía de siempre). La app recuerda la última vista.
- Ficha de Técnica: nivel (rehabilitación → avanzado), **mapa muscular** delante/detrás con músculos principales y secundarios, claves de técnica, **errores frecuentes ilustrados** (figura correcta vs. error, con la misma corrección que usa el coach), **progresiones y regresiones** en escalera. Fichas: handstand, flexiones, dominadas, fondos, sentadillas, sentadilla/zancada/subida a escalón (rodilla, con aviso de fisio) y postura DJ (con ejercicios compensatorios).
- Traducido al inglés (~130 textos nuevos).
- Solo contenido; el motor no cambia. Probado en navegador (español e inglés, todas las fichas); sin probar en iPhone.

## 2026-12-15 · v16 · Caja de correcciones de altura fija
- Videos: la caja con las correcciones del momento ya no crece ni se encoge. Altura fija (2 correcciones visibles; si hay más, aparece «+N»). En móvil, texto hasta 2 líneas; en pantallas anchas, 1 línea.
- Solo presentación (core.js draw); el análisis no cambia. Probado en navegador (altura constante 158 px en móvil, 96 px en escritorio).

## 2026-12-15 · v15 · Fase 3 (2/4) — Identidad visual (restauración: `restauracion/antes-identidad` = d1a650d)
- **Logo e iconos nuevos:** figura en handstand sobre la vertical (manos en el suelo, pies en naranja). Icono de la app 180/192/512 + versión «maskable» (tools/icons.py). Logo en la cabecera.
- **Tipografías propias** alojadas en la app (Outfit para títulos, Inter para texto; licencia OFL en fonts/). Antes no se cargaban y se veía la fuente del sistema. Funcionan sin conexión.
- **Tema:** Ajustes → Tema: Automático (sigue al iPhone), Claro u Oscuro. Barra de estado del color del tema. Compatible con iOS < 17.5.
- **Transiciones suaves** al cambiar de pestaña y de vista (se desactivan con «Reducir movimiento»).
- Motor, correcciones, encuadre, voz y replay sin cambios.
- Estado: probado en navegador (claro/oscuro/automático, español e inglés, cámara en vivo, temporizador); sin probar en iPhone. El icono de la pantalla de inicio puede no cambiar hasta reinstalar la app.

## 2026-12-15 · v14 · Idioma inglés (restauración: `restauracion/antes-ingles` = ff621b2)
- Ajustes → **Idioma · Language**: Español (por defecto) o English. Cambia y recarga.
- Capa de traducción aparte (i18n.js + i18n-en.js generado por tools/i18n_en.py, ~640 textos + reglas para textos con números). Traduce la interfaz al mostrarse, **la voz** (frases en inglés con voz en-US), textos dibujados en el video exportado, avisos y fechas. El motor, las correcciones, el encuadre y el replay no se han modificado: en español la app funciona exactamente igual.
- El informe de Diagnóstico se queda en español (es para soporte).
- Estado: probado en navegador (interfaz completa recorrida en inglés: textos sin traducir = 0 salvo el informe; voz en inglés; vuelta a español); sin probar en iPhone. Pendiente: hebreo (requiere diseño de derecha a izquierda).

## 2026-12-15 · v13 · Fase 3 (1/4) — Copias de seguridad (restauración: `restauracion/antes-copias` = 6c170e4)
- Ajustes → **Copia de seguridad** (backup.js): «Guardar copia» crea un JSON con intentos en vivo, sesiones, notas y ajustes (en iPhone abre el menú de compartir → Guardar en Archivos). «Restaurar copia» muestra qué contiene y permite **Combinar** (añade lo que falte; notas distintas del mismo día se juntan) o **Reemplazar todo**, con confirmación.
- Recordatorio en Progreso si hay datos y no hay copia en 14 días.
- Estado: probado en navegador (guardar, combinar, reemplazar, archivo inválido); sin probar en iPhone.

## 2026-12-15 · v12 · Fase 2 — Entender tu progreso (restauración: `restauracion/antes-fase-2` = 9fae792)
- Progreso → nueva vista **Resumen** (progress.js), sin tocar motor, correcciones, encuadre, voz ni replay: solo lee los datos ya guardados.
  - **Récords personales:** más tiempo invertido, mejor tiempo en buena línea, mejor % en línea (intentos ≥ 2 s), racha de días (mejor y actual), más intentos en un día, mejor handstand en video.
  - **Calendario** mensual con intensidad por día, hoy marcado, punto naranja si hay nota; al tocar un día, detalle de intentos en vivo y análisis de video.
  - **Notas del día** (coach.notes.1), guardado automático en el dispositivo.
  - **Gráficos** por semanas o meses (12 periodos): intentos en vivo + videos; mejor tiempo en buena línea y % medio en línea.
  - Los intentos de menos de 1 s se excluyen de récords y gráficos (no se borran).
- Estado: probado en navegador (tamaño iPhone, datos simulados de 6 semanas); sin probar en iPhone.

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
