# Bitácora DU·ON

Una entrada por día, la más nueva arriba. Plan que seguimos: «Plan 3 — app actual (PWA + Supabase)».

## 2026-12-04 (viernes)

**Hecho hoy**
- Repaso de todas las sesiones desde el 11 de noviembre para ver qué tareas se repiten.
- Todas las ramas sueltas quedaron juntas en `main`: bitácora, marca, guiones, competencia, especialistas, comunidad, íconos y agente de crecimiento. Las 11 pruebas pasan.
- Skills nuevas: `bitacora` (retomar y cerrar el día), `guion-duon` (reels: cómic, Ootto e IA realista), `correo-contacto` (correos y seguimientos) y `publicar-web` (duon.com.mx y prueba.duon.com.mx, probando en iPhone y Android).
- Agente nuevo: `investigador-duon` (busca y entrega tablas con fuentes en `docs/investigacion/`).
- Agente `duon-crecimiento` terminado: ya tiene el link de la app y el de la encuesta, con etiquetas para saber de qué red llega la gente.
- Tabla de contactos nueva: `docs/contactos.md`.
- Lista de decisiones pendientes nueva: `docs/decisiones-pendientes.md`.

**Decidido hoy**
- La skill de rondas de íconos se queda fuera.
- El formulario de feedback es la encuesta: https://prueba.duon.com.mx/encuesta.html
- La decisión sobre personas hechas con IA en los videos se platica aparte (tarjeta "Decidir política de personas hechas con IA").

**Esperando respuesta** (sin confirmar si ya contestaron)
- Canine Rehabilitation Institute · revisión veterinaria · 2026-11-18 · seguimiento ya vencido
- ACVSMR · revisión veterinaria · 2026-11-18 · seguimiento ya vencido
- 3 perfiles de Upwork · cotización · 2026-11-18 · seguimiento ya vencido
- Páginas de Facebook de Mérida · permiso para publicar · 2026-11-18 · seguimiento ya vencido (era el 2026-11-23)
- UADY · revisión de reglas · enero 2027

**Pendiente**
- Completar `docs/contactos.md`: quién contestó, nombres de los 3 perfiles de Upwork y a qué páginas de Facebook se les escribió.
- Conectar el repo `duon-prueba` en la próxima sesión que toque la encuesta, para publicar sin subir archivos a mano.
- Conseguir un Android para pruebas.
- Probar la encuesta en Android.

**Mañana**
- Llenar `docs/contactos.md` y mandar los seguimientos que hagan falta (skill `correo-contacto`).
- Tener la plática de personas hechas con IA.
- Probar `guion-duon` con el primer guion de la serie "primer paso" (el chavo de los videojuegos y su perro).

## 2026-11-18 (miércoles)

**Hecho hasta hoy**
- Mac listo: Xcode, Homebrew, Node, npm, git, Claude Code y EAS instalados y funcionando.
- Repo clonado en `~/duon-app` (Mac).
- Día 3 aprobado: idea en 3 frases, «¿por qué ahora?» y persona (Ana, 32, Mérida, perro mestizo mediano).

**Hecho hoy**
- `npm test`: 11 pruebas, 0 fallos.
- La app abre en el Mac (`python3 -m http.server 8000`), `localhost:8000` agregado en Supabase y el enlace del correo regresa a la app.
- Claude Code local explicó el proyecto en 10 líneas: Día 2 completo.
- Nota: el correo de Supabase sigue en inglés; la versión en español está en `docs/magic-link-email-es.md` (se cambia junto con el código de 6 dígitos).
- La cuenta de Apple Developer NO hace falta en este plan (app web); solo para los planes de app nativa.

**Decidido hoy**
- La app tiene que funcionar en iPhone y en Android, no solo en la web. Se agregaron pruebas en Android al plan (Día 1: conseguir un Android prestado).

**Hecho también hoy (tarde)**
- Día 3: veterinario. UADY puede ayudar hasta enero. Perfil y correos listos en `docs/buscar-especialista.md` (Upwork + Canine Rehabilitation Institute + ACVSMR). Preguntas en español en `docs/preguntas-veterinario.md`.
- Día 4: competencia hecha (EE. UU., México y Google Play) en `docs/competencia.md`.
- Día 5: NO hace falta Carrd ni comprar dominio. Ya existen la página https://duon-dos-ritmos.malenamolinam.chatgpt.site/, el prototipo con encuesta https://two-stride-demo.malenamolinam.chatgpt.site/ y el dominio duon.com.mx.
- A la encuesta se le agregó correo opcional (si responde «Sí» o «Tal vez» a otra prueba), con casilla aparte, guardado en tabla separada. Aviso de privacidad actualizado (versión 2026-11-18) con privacidad@duon.com.mx.

**Pendiente**
- Día 1: conseguir un Android para pruebas (prestado sirve).
- Día 3: HECHO (2026-11-18). 3 perfiles de Upwork elegidos y contactados; correos enviados al Canine Rehabilitation Institute y a ACVSMR. Esperando respuestas.
- Día 5: la encuesta con correo YA FUNCIONA (probado 2026-11-18: el correo de prueba llegó a «Correos para futuras pruebas»). Probada en iPhone. Falta probarla en Android. Correo de prueba ya borrado: la tabla empieza en 0 (meta: 50).
- Día 5: HECHO. duon-dos-ritmos → prototipo → «Cuéntanos cómo te fue» → encuesta. (Opcional: el enlace usa la dirección vieja aptscarf16, que redirige sola a la nueva.)

**Día 6 (empezado hoy)**
- Lista de comunidades, preguntas y mensaje directo en `docs/dia-6-comunidades.md`.
- Correos enviados a páginas de Facebook de Mérida pidiendo permiso para publicar (2026-11-18). Si no contestan, seguimiento corto por Messenger/WhatsApp el 2026-11-23.
- El correo 2 (asesoría) se manda a los adiestradores solo después de que respondan.

**Mañana**
- Revisar respuestas de los correos. Publicar en el grupo «Amigos Corredores en Mérida» (leer reglas) y empezar los 20 mensajes directos.
- Revisar respuestas de Upwork, Canine Rehabilitation Institute y ACVSMR. Comparar precios antes de decidir.
- Conseguir Android.
- Después: Día 7, videos cortos.
