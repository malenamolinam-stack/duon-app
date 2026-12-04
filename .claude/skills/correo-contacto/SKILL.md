---
name: correo-contacto
description: Escribir correos y mensajes para contactar a alguien en nombre de DU·ON (veterinarios y especialistas, refugios, clubes, páginas y grupos de Facebook, adiestradores, posibles aliados o clientes), y darles seguimiento. Úsala cuando Malena diga "escríbele a…", "redacta un correo", "un mensaje para…", "pídeles permiso", "dales seguimiento", "ya lo mandé" o "me contestó".
---

# Correo de contacto DU·ON

## Antes de escribir

1. Lee `docs/marca/brand-profile.md`: la voz, los links actuales y lo que no se dice.
2. Lee `docs/contactos.md` para ver si ya se le escribió a esa persona o página (y qué se le dijo). Si ya hay un contacto, escribe un **seguimiento**, no un primer correo.
3. Si no sabes quién es el destinatario, búscalo o usa el agente `investigador-duon`. Hace falta saber qué hace y **algo concreto de su trabajo** para mencionarlo.
4. Si falta algo, pregúntalo una sola vez: a quién va, para qué (permiso, asesoría, cotización, alianza, invitar a probar) y por qué medio (correo, Messenger, WhatsApp, DM de Instagram, Upwork).

## Cómo se escriben

- **Una sola petición por mensaje**, clara y fácil de contestar con un sí o un no.
- **Primero ellos:** abre con algo concreto de su trabajo, no con DU·ON.
- **DU·ON en una frase:** "una app gratuita, hecha en Mérida, para que las personas empiecen a caminar o correr con su perro, cuidando primero el bienestar del perro". Di que es un prototipo.
- **Dinero:** pregunta su tarifa ("¿cuánto cobrarían por…?"). No ofrezcas un presupuesto. Puedes decir que es un proyecto autofinanciado.
- **Facilítales el sí:** el alcance en concreto (cuántas preguntas, cuánto tiempo) y, si se pide permiso para publicar, el texto exacto que se publicaría.
- **Ofrece algo a cambio** cuando se pueda: compartir sus campañas o adopciones, dar crédito en la app.
- **Links:** usa solo los del perfil de marca (prueba de la app, encuesta o redes). No uses los links viejos `*.chatgpt.site`.
- **Largo:** correo de 120–180 palabras; Messenger, WhatsApp o DM de 40–70 palabras, sin asunto.
- **Idioma:** español para México y Latinoamérica, con "ustedes" para páginas y negocios. Inglés para especialistas o instituciones de otros países.
- **Firma:** `Malena Molina · DU·ON · Mérida, Yucatán` y el link de la app. No pongas su teléfono ni su correo personal si ella no lo pide.

## Variantes que se repiten

Toma como base los correos que ya funcionaron en vez de empezar de cero:

- **Especialista o veterinario, cotización:** `docs/buscar-especialista.md`.
- **Página o grupo de Facebook, permiso para publicar:** `docs/correos-paginas-facebook.md` (correo 1, con sus líneas extra para refugio, guardería, negocio pequeño y adiestradores).
- **Adiestradores, asesoría:** el mismo archivo, correo 2. Solo se manda después de que contesten el primero.
- **Comunidades y DM:** `docs/dia-6-comunidades.md`.

## Seguimiento

- Si a los **5 días hábiles** no hubo respuesta, manda un seguimiento corto por el mismo medio o por otro (por ejemplo, del correo a Messenger), de 2 a 3 líneas que recuerden la petición. Como máximo, un solo seguimiento.
- Si contestan que no, agradece en una línea y márcalo como cerrado.

## Al terminar

1. Muéstrale a Malena el mensaje listo para copiar: el asunto y el texto en un bloque cada uno.
2. **Nunca lo envíes tú.** Si Gmail está conectado y ella lo pide, déjalo como **borrador** en Gmail para que ella lo revise y lo mande.
3. Cuando ella diga que ya lo mandó (o que le contestaron), actualiza `docs/contactos.md`. Crea el archivo si no existe:

   ```markdown
   | Quién | Medio | Para qué | Enviado | Seguimiento | Estado | Notas |
   |---|---|---|---|---|---|---|
   | Hogar Colitas MID | Correo | Permiso para publicar | 2026-11-18 | 2026-11-25 | Esperando | |
   ```

   Estados: Esperando · Contestó · Sí · No · Cerrado.
4. Con su visto bueno, haz commit y push a `main`. La skill `bitacora` toma de aquí la lista de "Esperando respuesta".
