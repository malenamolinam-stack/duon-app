# Bitácora DU·ON

Una entrada por día, la más nueva arriba. Plan que seguimos: «Plan 3 — app actual (PWA + Supabase)».

## 2026-12-22 (martes)

**MVP con GPS: plan aprobado y parte 1 empezada**
- Prueba de GPS larga en Android (Samsung) PASÓ: 44 min, 4.8 km, 0 huecos de más de 1 min. GPS con Expo validado en iPhone y Android.
- PR 22 (prueba de GPS) unido a `main`.
- Decidido: el MVP sale completo, con las 20 funciones obligatorias del documento maestro, antes del 10 de marzo de 2027 (vence el crédito de Google Cloud, aprox. 11 de marzo). Plan: https://claude.ai/artifact/Lknh7agGSzL78V21TtaLgc
- Parte 1 (22 dic → 4 ene): app nueva en `movil/` (Expo, identificador `mx.com.duon.app`), mismo Firebase que la web. Pantallas Entrar, Perfil y Evaluación inicial.

**Pendiente / siguiente**
- Registrar las apps de iPhone y Android en Firebase para que el enlace del correo abra la app.
- Probar la parte 1 en iPhone y en Android.
- Escribir a la UADY para la revisión de las reglas (las necesita la parte 4).
- Actualizar el documento maestro: Expo en vez de Flutter, Firebase en vez de Supabase.

## 2026-12-11 (viernes)

**Migración a Google Cloud (camino B: mover todo, Supabase queda de respaldo)**
- Proyecto de Google: `alpine-sentry-517314-d0` (número 1035932660006), facturación 0151AE-054E62-0CF0DA.
- GitHub ya se conecta a Google sin llave guardada (Workload Identity Federation, solo para este repositorio).
- Etapa 1 HECHA: la landing (`web/`) se publica sola en Firebase Hosting en cada cambio a `main`. Link: https://alpine-sentry-517314-d0.web.app — falta probarlo en iPhone y Android.
- duon.com.mx sigue en GitHub Pages. No hacer privado el repositorio hasta mover el dominio (si no, la web se cae).
- Etapa 2 (login) PUBLICADA: la app está en https://alpine-sentry-517314-d0.web.app/app/ con login por enlace al correo de Firebase. El correo ya llega en español y firmado por «DU·ON».
- Base de datos: Firestore (no Cloud SQL: sin servidor y gratis con el uso actual). Reglas en `firestore.rules` (cada persona solo ve `people/{uid}/**`); se pegan a mano en la consola, el robot de GitHub no tiene permiso sobre la base.
- La encuesta (`survey_responses` + Brevo) se queda en Supabase.
- El proyecto está en plan Blaze (prueba gratis de 89 días): poner presupuesto con alerta.

**Pendiente / siguiente**
- Probar el link nuevo en iPhone y Android.
- HECHO: entrar y salir con el enlace funciona en iPhone (Safari) y Android (Chrome).
- Confirmar que las reglas de Firestore están publicadas en la consola.
- Dominio: DNS en Squarespace YA CAMBIADO (2026-12-11). duon.com.mx → A 199.36.158.100 + TXT hosting-site; www → CNAME alpine-sentry-517314-d0.web.app (redirige a duon.com.mx). MX (correo Google Workspace), SPF y Brevo intactos: no tocarlos nunca.
- Esperando que Firebase Hosting diga «Connected» y active el candado (hasta 24 h). A las 18:30 UTC: duon.com.mx ya verificado y con el tráfico en Google, certificado «validating»; www con el error viejo de GitHub, falta que Firebase vuelva a revisar. Luego: probar duon.com.mx y duon.com.mx/app/ en iPhone y Android, borrar `.github/workflows/pages.yml` (apagar GitHub Pages) y hacer privado el repositorio.
- Opcional: terminar la verificación del dominio en Authentication → Templates para que los correos salgan de @duon.com.mx.
- NUEVO en la app: pantalla «Tu perfil y el de tu perro» (nombre, cómo te mueves, nombre/tamaño/edad del perro), se guarda en Firestore en `people/{uid}` y `people/{uid}/dogs/principal`. Mismos campos y valores que las tablas de Supabase. Probado en Chromium como iPhone y Android y en los celulares de verdad (iPhone y Android): guarda y se conserva al volver a entrar.
- GitHub Pages apagado (se borró `pages.yml`): duon.com.mx ya apunta a Google.
- Claude puede subir a `main` y correr tests sin preguntar (`.claude/settings.json`), elegido por Malena hoy.
- DISEÑO publicado: la app ya tiene la cara de DU·ON del prototipo V17 (logo, verdes y crema, campos redondeados, botón naranja). El texto del botón naranja es verde oscuro y no blanco: blanco sobre ese naranja casi no se lee (contraste 2.6). Si Malena prefiere blanco, se puede oscurecer el naranja del botón a #b85a1c. Pendiente: probarlo en iPhone y Android.
- COPIA NOCTURNA ENCENDIDA y probada (2026-12-11): cada noche a las 3:17 copia Firestore → Supabase (`backup_people`, `backup_dogs`). Primera copia: 1 persona y 1 perro, coinciden con lo guardado en la app. Robot `firestore-backup` solo lectura; llave `SUPABASE_SECRET_KEY` en los secretos de GitHub.
- La iMac tiene gcloud con sesión de hola@duon.com.mx y el proyecto elegido; se puede conectar a la sesión con Remote Control.
- Aviso de privacidad (lo pide la ley en México antes de abrir la app al público).
- Poner presupuesto con alerta en Google Cloud si no está.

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
