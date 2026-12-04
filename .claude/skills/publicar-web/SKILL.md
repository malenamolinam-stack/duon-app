---
name: publicar-web
description: Cambiar y publicar las páginas web de DU·ON - la página principal (duon.com.mx, carpeta web/ de duon-app) y la página de pruebas con el prototipo y la encuesta (prueba.duon.com.mx, repo duon-prueba). Úsala cuando Malena pida cambiar un texto, un botón, un link, una imagen o la encuesta, o diga "súbelo", "publícalo", "no se ve bien en el celular".
---

# Publicar web DU·ON

## Qué página es

| Página | Dónde vive el código | Cómo se publica |
|---|---|---|
| **duon.com.mx** (página principal) | `web/` en el repo `duon-app` | Sola: al hacer push a `main` con cambios en `web/`, GitHub Actions (`.github/workflows/pages.yml`) la publica en 1–2 minutos. |
| **prueba.duon.com.mx** (prototipo y encuesta) | Repo `malenamolinam-stack/duon-prueba` (`index.html`, `encuesta.html`…) | Push a la rama principal de ese repo (GitHub Pages). |

Si no está claro cuál, pregúntalo. La app de verdad (`src/`, `index.html` de la raíz) **no** es ninguna de estas.

## Pasos

1. **Guardar el estado:** `git status`. Si hay cambios sin guardar, haz commit primero.
2. **Leer antes de cambiar:** abre el archivo y busca el texto exacto que hay que cambiar. Las páginas son un solo HTML grande: cambia solo lo pedido, sin reformatear ni "limpiar" lo demás.
3. **Español e inglés:** en la página principal el texto en español está en el HTML (con su atributo `data-t`) y el inglés en el script del final, con la misma clave (por ejemplo `headline`). Si cambias un texto, cámbialo en los dos idiomas.
4. **Links:** usa solo los del perfil de marca (`docs/marca/brand-profile.md`). Nada de links viejos `*.chatgpt.site`.
5. **Probar en celular antes de publicar.** Sirve la página localmente y toma capturas con Playwright emulando un **iPhone** (Safari/WebKit) y un **Android** (Pixel, Chrome). Revisa que:
   - el cambio se vea y que el resto no se haya movido;
   - nada se salga de la pantalla ni se encime;
   - los botones y links lleven a donde deben;
   - en la encuesta: que se pueda llenar y enviar (sin mandar datos reales a la tabla; si hace falta enviar, avisa a Malena para que borre la prueba).
   Muéstrale a Malena las capturas de antes y después.
6. **Publicar (con su visto bueno):**
   - **Página principal:** commit y push a `main`. Revisa que el workflow "Publish website" termine bien.
   - **Página de pruebas:** si el repo `duon-prueba` está conectado a la sesión, commit y push ahí. Si no lo está, pide conectarlo (`add_repo` con acceso de escritura). Si no se puede, deja el archivo completo en la carpeta de trabajo, envíaselo y dale estos pasos:
     1. Abre https://github.com/malenamolinam-stack/duon-prueba
     2. **Add file → Upload files**, arrastra el archivo (mismo nombre, para que reemplace al viejo).
     3. Escribe qué cambió y pulsa **Commit changes**.
7. **Comprobar en vivo:** después de 1–2 minutos abre la página publicada (con `?v=` y un número al final para evitar la caché) y confirma el cambio. Pídele a Malena que la abra en su iPhone; en Android, cuando tenga uno.
8. Anota en la bitácora qué se cambió y si falta probar en Android.

## Reglas

- La encuesta guarda datos personales: no quites el aviso de privacidad ni la casilla del correo, y no cambies a dónde se envían las respuestas sin que Malena lo pida.
- Accesibilidad: cada imagen nueva lleva `alt` en los dos idiomas y el texto se tiene que poder leer sobre el fondo.
- Imágenes nuevas: comprímelas (menos de 300 KB) y ponles `width` y `height`.
