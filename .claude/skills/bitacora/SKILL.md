---
name: bitacora
description: Retomar o cerrar el día de trabajo de DU·ON con docs/bitacora.md. Úsala cuando Malena diga "¿dónde dejamos?", "me perdí", "¿qué sigue?", "pendientes de la semana", "retomemos", o cuando diga "terminamos por hoy", "cerremos el día", "ya mandé X" al final de la jornada.
---

# Bitácora DU·ON

La bitácora vive en `docs/bitacora.md`: una entrada por día, la más nueva arriba. Es la memoria entre sesiones; si algo no está ahí, la próxima sesión no lo sabe.

## Retomar ("¿dónde dejamos?")

1. Lee la entrada más nueva de `docs/bitacora.md` (y la anterior si la nueva no tiene **Mañana**).
2. Revisa el calendario de hoy y de los próximos 7 días (Google Calendar) si está conectado. Si no, dilo en una línea y sigue.
3. Responde corto, en español:
   - **Dónde quedamos**: 2–3 líneas.
   - **Hoy toca**: la lista de **Mañana** de la última entrada, en orden.
   - **Esperando respuesta**: lo que está pendiente de otra persona (correos, vet, Upwork), con la fecha en que se mandó.
   - **Reuniones**: si hay.
   - **Decisiones pendientes**: los títulos de `docs/decisiones-pendientes.md`, si hay alguna.
4. Si algo de la lista lleva más de 5 días esperando respuesta, propón un seguimiento.
5. No edites la bitácora al retomar.

## Cerrar el día ("terminamos por hoy")

1. Repasa la conversación de hoy: qué se hizo, qué se decidió, qué quedó pendiente. Lo que Malena dijo que ya hizo cuenta como hecho ("ya se mandaron los mails").
2. Agrega una entrada nueva arriba de las demás (debajo del encabezado). Si ya existe la de hoy, actualízala en vez de duplicarla:

   ```markdown
   ## AAAA-MM-DD (día de la semana)

   **Hecho hoy**
   - ...

   **Decidido hoy**
   - ...

   **Esperando respuesta**
   - Quién · qué se mandó · fecha · cuándo dar seguimiento

   **Pendiente**
   - ...

   **Mañana**
   - Máximo 3–5 cosas, en orden.
   ```

   Omite las secciones vacías. Pon links a los documentos que se crearon (`docs/...`).
3. Quita de **Pendiente** lo que ya se hizo; no lo repitas entre días.
4. Muéstrale a Malena la entrada en el chat y pregunta si falta algo. Con su sí (o si no corrige nada), haz commit y push a `main`: `Bitácora: cierre del AAAA-MM-DD`.

## Reglas

- Español, frases cortas, sin jerga técnica.
- No inventes avances: si no sabes si algo se hizo, pregúntalo.
- Fechas en formato AAAA-MM-DD, hora de Mérida (America/Merida).
- No borres entradas viejas.
