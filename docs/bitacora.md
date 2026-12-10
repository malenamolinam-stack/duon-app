# Bitácora DU·ON

Una entrada por día, la más nueva arriba. Plan que seguimos: app móvil con Flutter + Supabase (desde 2026-12-10; antes «Plan 3 — PWA + Supabase»).

## 2026-12-10 (miércoles)

**Hecho hoy**
- Claude leyó el documento maestro de ChatGPT y lo comparó con GitHub: `docs/comparacion-chatgpt-2026-12-10.md`.

**Decidido hoy**
- La app móvil se hace con Flutter + Supabase, porque el GPS real con pantalla bloqueada es obligatorio. Desarrollo propio con ayuda de IA antes de contratar a Softrek/Eduardo.

**Pendiente**
- URGENTE: el Codespace se borra el 13 dic. Si ahí está DU·ON 0.5 (perfil, guía, registro, historial), subirla a una rama de GitHub. En GitHub no aparece.
- Instalar Flutter y probar el GPS en un iPhone con la pantalla bloqueada.
- Conseguir un Android prestado.
- La entrada del 2026-12-04 está en la rama `claude/compassionate-newton-ulaw37` y no en `main`.

**Mañana**
- Rescatar el Codespace. Decidir qué entra en la beta (ver punto 3 de la comparación).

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
