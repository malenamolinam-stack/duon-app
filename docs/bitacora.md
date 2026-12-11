# Bitácora DU·ON

Una entrada por día, la más nueva arriba. Plan que seguimos: «Plan 3 — app actual (PWA + Supabase)».

## 2026-12-11 (viernes)

**Hecho hoy**
- Pruebas automáticas: GitHub corre `npm test` en cada cambio (`.github/workflows/tests.yml`). Hoy: 11 pruebas, 0 fallos.
- Supabase avisó el 9 de diciembre que iba a pausar el proyecto `duon` por falta de uso (ya lo había pausado una vez en noviembre). Si se pausa, la encuesta deja de guardar respuestas. Se agregó `.github/workflows/supabase-despierto.yml`, que lo visita lunes, miércoles y viernes. Empieza a funcionar cuando esta rama se una a `main`.
- Rutina automática «Rutina DU·ON de la mañana»: de lunes a viernes a las 7:45 (hora de Mérida) revisa los correos, deja borradores (nunca envía) y escribe aquí el resumen. Sábados y domingos no corre. Primera vez: lunes 14 de diciembre.
- Gmail revisado del 18 de noviembre a hoy:
  - Upwork: propuestas de Mina E., Maria C., Hari N. y Benjamin F. (veterinario en Australia, 11 años, USD 100 por hora). Maria C. volvió a escribir el 27 de noviembre preguntando si sigue en pie. Mina E. solo escribió «Hello» (19 de noviembre).
  - Páginas de Facebook (6 correos desde hola@duon.com.mx: yucapeek, peraltala29, Club Manada Canina, La Gran Manada, Más Contentas, Hogar Colitas): ninguna contestó.
  - Canine Rehabilitation Institute y ACVSMR: no hay respuestas en ninguna de las dos cuentas (tampoco se ve el correo enviado; quizá se mandó por formulario web).

**Pendiente**
- Tú: entrar a Upwork, comparar las 4 propuestas y contestarle a Maria C. (sí o no).
- Tú: seguimiento por Messenger/WhatsApp a las 6 páginas de Facebook (tocaba el 23 de noviembre).
- Tú: en la rutina automática, agregar el conector de Gmail (si no, no puede leer los correos).
- Conseguir Android y probar la encuesta ahí.
- Día 7: videos cortos.

**Lunes**
- Leer el primer resumen automático aquí arriba.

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
