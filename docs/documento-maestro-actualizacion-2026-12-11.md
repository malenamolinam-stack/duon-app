# Documento maestro: actualización de Google Cloud, Supabase y app móvil (11 y 25 dic 2026)

Corrige las secciones 7.2, 7.3, 8.1, 8.4, 10 y 17 del documento maestro (corte 10 dic 2026,
`docs/documento-maestro-2026-12-10.pdf`). Lo que no aparece aquí sigue igual que en el documento.

## Decisión (Malena, 11 dic 2026)

**Camino B: Google Cloud es la plataforma principal y Supabase queda de respaldo.**
Esto reemplaza lo que decía la sección 8.4 («Supabase permanecerá como primera opción»).

## Dónde está cada cosa hoy

| Qué | Dónde | Estado |
|---|---|---|
| Página web (duon.com.mx) | Firebase Hosting (Google) | Publicada. GitHub Pages apagado. |
| App (duon.com.mx/app/) | Firebase Hosting | Publicada |
| Inicio de sesión | Firebase Auth, enlace al correo | Probado en iPhone y Android |
| Perfiles de persona y perro | Firestore (Google) | Probado en iPhone y Android |
| Respaldo de perfiles | Supabase (`backup_people`, `backup_dogs`), copia cada noche 3:17 | Encendido y probado |
| Encuesta y Brevo | Supabase (`survey_responses`) | Sin cambios |

- Base de datos principal: **Firestore**, no Cloud SQL. No necesita servidor y hoy no cuesta nada.
- Supabase deja de ser la base principal de la app. Las tablas `people`, `dogs`, `sessions` y `feedback`
  ya no reciben datos nuevos de la app.
- Las correcciones de seguridad del 10 dic en Supabase (permisos de `notify_brevo_sync`, 4 índices)
  ya están hechas. La sección 7.3 decía «no confirmadas».

## Google Cloud y facturación

| Concepto | Dato |
|---|---|
| Proyecto | `alpine-sentry-517314-d0` (número 1035932660006) |
| Cuenta de facturación | 0151AE-054E62-0CF0DA, **conectada** |
| Plan de Firebase | Blaze, con prueba gratis de 89 días |
| Crédito | $5,895.19, vence cerca del 11 mar 2027 (moneda por confirmar) |
| Alerta de presupuesto | «DU·ON \| Alertas de prueba»: 1,800 MXN al mes, avisos al 50, 90 y 100 % del gasto real (sin descontar créditos), toda la cuenta de facturación (14 dic) |

La sección 8.1 decía «no se había activado la facturación de pago». Eso ya cambió: hay cuenta
de facturación conectada. Una alerta de presupuesto **solo avisa por correo, no detiene el gasto**.

## Riesgo que hay que vigilar

- Los créditos vencen en marzo de 2027. Antes de esa fecha hay que revisar cuánto cuesta Google
  sin créditos. Con el uso de hoy, Firebase Hosting, Auth y Firestore caben en la capa gratis.
- El documento pedía no tener dos bases ni dos logins. Hoy hay dos bases a propósito: Firestore
  para la app y Supabase como respaldo y para la encuesta. Hay un solo login (Firebase Auth).

## App móvil: Expo en vez de Flutter (actualizado 25 dic 2026)

Corrige las secciones 10 y 17. El documento decía que la app se haría con Flutter y que el
inicio de sesión sería con Supabase Auth.

| Componente | Documento (10 dic) | Hoy |
|---|---|---|
| Aplicación móvil | Flutter | **Expo (React Native)**, carpeta `movil/`, identificador `mx.com.duon.app` |
| Autenticación | Supabase Auth | **Firebase Auth**, enlace al correo (el mismo de la web) |
| Base de datos | Supabase | **Firestore**; Supabase de respaldo |
| GPS | Por decidir | `expo-location` |
| Voz | Servicios nativos o API | `expo-speech` (voz del teléfono) |

- **Por qué Expo:** el 10 dic se decidió probar el GPS primero con Expo y pasar a Flutter solo si
  fallaba. La prueba pasó con la pantalla bloqueada en iPhone (18 dic: 4.1 km, ningún hueco de más
  de 1 min) y en Android (22 dic: 4.8 km, 44 min, ningún hueco de más de 1 min). Flutter ya no hace falta.
- **Ya en `main`:** entrar, perfil, evaluación inicial y paseo con GPS (PR 25), avisos por voz y
  campanita (PR 27), prueba de GPS (PR 22).
- **Las versiones de prueba** de iPhone y Android se arman en la nube de Expo, sin depender de la iMac.

## Fecha del MVP (decidido 22 dic 2026)

Corrige la sección 17. El calendario de 12 semanas pasa a ser una meta fija: **el MVP sale completo,
con las 20 funciones obligatorias de la sección 4, antes del 10 de marzo de 2027**, un día antes de
que venza el crédito de Google Cloud (cerca del 11 mar 2027).
