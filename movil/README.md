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

- HECHO (2026-12-22): apps registradas en Firebase. iPhone `1:1035932660006:ios:84fabfb10e6cba485b91e7` (Team ID A96THSV4L2) y Android `1:1035932660006:android:82f070a9c27f21ba5b91e7`. El proyecto ya usaba `mobileLinksConfig.domain = HOSTING_DOMAIN`.
- HECHO en Android (2026-12-22): proyecto de Expo @mmolinam/duon; huella SHA-256 de la firma de Expo `1B:5E:82:ED:EB:4F:F7:64:28:05:F9:DB:FD:94:79:2F:0B:01:41:DB:80:AF:8F:E0:E3:7B:F4:2E:BD:CC:B5:00` registrada en Firebase.

## Pruebas

```bash
npm test
```

Desde la raíz del repo, `npm test` también corre las pruebas de esta carpeta.

- Android: las reglas `extraProguardRules` de `expo-build-properties` evitan que la app se cierre al abrir (react-native-maps 1.29.11 + R8, issue react-native-maps#6044). Quitarlas cuando react-native-maps traiga sus propias reglas.
