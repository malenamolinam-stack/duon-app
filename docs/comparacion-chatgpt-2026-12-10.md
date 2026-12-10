# Comparación: documento maestro de ChatGPT vs. GitHub (2026-12-10)

Fuente: «DU·ON | Documento maestro de actualización y continuidad» (ChatGPT, corte 10 dic 2026).
Lo de «GitHub» es lo que está guardado en el repo `duon-app` (14 ramas revisadas). Claude no recuerda conversaciones pasadas: su registro es el repo.

## Tabla

| Área | Dice ChatGPT | Dice GitHub | Diferencia | Acción |
|---|---|---|---|---|
| Plan técnico | Flutter (decidido 10 dic) | Bitácora decía «Plan 3: PWA + Supabase» | El cambio no estaba anotado | Anotado en la bitácora el 10 dic |
| DU·ON 0.5 | Rama aparte con perfil, guía, registro, historial y 11 pruebas | Ninguna de las 14 ramas tiene perfil, guía ni historial. Las 11 pruebas son de inicio de sesión por correo y textos ES/EN | Probablemente vive solo en el Codespace | **Urgente: subirla a GitHub antes del 13 dic** |
| Herramientas del Mac | Xcode «pendiente de comprobar» | Bitácora 18 nov: Xcode, Homebrew, Node, git y EAS funcionando | ChatGPT desactualizado | Solo faltan Flutter y Android Studio |
| Apple Developer | Sirve para TestFlight | Bitácora decía «no hace falta» (plan web) | Con Flutter sí hace falta | Ninguna, ya está pagada |
| Android | Google Play «después» | CLAUDE.md: toda tarea se prueba en iPhone y Android | Hay que alinear | Conseguir Android prestado |
| Supabase | Proyecto `isqnnbbttxgotlnqxnkr` | Mismo proyecto en `src/config.js` | Coinciden | — |
| Lo que ChatGPT no sabe | — | Skills y agentes, reels de Ootto, `docs/contactos.md`, seguimientos vencidos (CRI, ACVSMR, Upwork, Facebook), regla de personas con IA, ramas unidas en `main` (4 dic) | Falta un mes de trabajo | Pasárselo con este archivo |

## Puntos de vista de Claude

1. **Urgente:** el Codespace se borra el 13 dic. Si ahí está la 0.5, subirla a una rama hoy.
2. **Flutter tiene sentido:** el GPS con pantalla bloqueada no es confiable en una app web en iPhone. El código web actual (inicio de sesión, textos) no pasa a Flutter; sí se reutilizan Supabase, las tablas y los textos. La primera prueba debe ser el GPS en iPhone con pantalla bloqueada.
3. **MVP más chico:** la tabla tiene 20 cosas obligatorias; el criterio de éxito (4.1) pide menos. Para la beta: registro, perro, salida real con teléfono en el bolsillo, indicaciones por voz y ver el recorrido. Panel administrativo y motor adaptativo después. El motor no sale sin validación veterinaria: la beta usa reglas fijas y conservadoras. Clima: WeatherKit viene con la cuenta de Apple Developer.
4. **Un asistente escribe, el otro revisa.** Nunca los dos en la misma parte del código.
5. **No duplicar en Drive.** Usar lo que ya existe en el repo:
   - MASTER → `docs/que-es-este-proyecto.md`
   - CHANGELOG → `docs/bitacora.md`
   - BACKLOG → GitHub Issues
   - TECH → `docs/tech.md` (por crear)
6. **Créditos no son dinero.** No depender de los créditos de Google (vencen 11 mar 2027). Supabase gratis se pausa por inactividad (riesgo en la beta). Cerrar el permiso público de `notify_brevo_sync` y `unsubscribe_survey_email`. La alerta de contraseñas filtradas casi no aplica: el inicio de sesión es por enlace al correo.
7. **Validación primero:** la encuesta tiene pocas respuestas y los seguimientos del 18 nov siguen sin hacerse.

## No verificado por Claude

Codespace, Supabase, Google Cloud, AWS y Microsoft: datos tomados del documento de ChatGPT.
