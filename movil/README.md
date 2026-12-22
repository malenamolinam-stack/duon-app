# App DU·ON para iPhone y Android (Expo)

La app de verdad, hecha a partir de la prueba de GPS (`gps-prueba/`). Usa el mismo Firebase que la web (`src/config.js`): las cuentas, los perfiles y las reglas son los mismos. La lógica de entrar y del perfil se comparte con la web (`src/storage/auth-service.js` y `profile-service.js`).

Parte 1 (plan del MVP): **Entrar** con enlace al correo, **Tu perfil y el de tu perro** y **Evaluación inicial** (preguntas del prototipo V17). Las respuestas se guardan en `people/{uid}/evaluations/inicial`.

## Probar en el iPhone (por cable, desde el Mac)

```bash
cd ~/duon-app/movil
```

```bash
npm install
```

```bash
npx expo run:ios --device --configuration Release
```

## Probar en el Android

```bash
cd ~/duon-app/movil
```

```bash
npx eas-cli init
```

```bash
npx eas-cli build --platform android --profile preview
```

Al terminar, Expo da un enlace (y un QR) para bajar el APK en el Android.

## Para que el enlace del correo abra la app (se hace una vez)

Firebase ya no usa Dynamic Links: el enlace del correo pasa por `alpine-sentry-517314-d0.firebaseapp.com/__/auth/links`, y el teléfono lo abre en la app si la app está registrada en Firebase ([guía de Firebase](https://firebase.google.com/docs/auth/android/email-link-migration)).

1. En la consola de Firebase → Configuración del proyecto → Tus apps: agregar la app de iOS `mx.com.duon.app` con el Team ID de Apple, y la de Android `mx.com.duon.app` con la huella SHA-256 de su firma (la da `npx eas-cli credentials` para el APK de Expo).
2. Decirle a Firebase que use ese dominio para los enlaces de apps (`mobileLinksConfig.domain = FIREBASE_HOSTING_DOMAIN`).

Mientras falte esto, el enlace del correo abre la página web en lugar de la app.

## Pruebas

```bash
npm test
```

Desde la raíz del repo, `npm test` también corre las pruebas de esta carpeta.
