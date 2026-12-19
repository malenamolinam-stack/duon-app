# Prueba de GPS de DU·ON (Expo)

App mínima para una sola pregunta: **¿el iPhone sigue grabando el recorrido con la pantalla bloqueada?**

No es la app de DU·ON. No guarda nada en Supabase ni pide cuenta. Los puntos se guardan en un archivo del teléfono (`recorrido.txt`), así que no se pierden si la app o el teléfono se reinician. Si la grabación se corta antes de tocar **Terminar**, la app lo dice y cuenta como **Falla**.

Decisión del 2026-12-10: la prueba se hace primero con Expo. Si falla, se repite con Flutter antes de construir cualquier otra pantalla.

## Cómo se prueba

1. Instala la app en tu iPhone (pasos abajo).
2. Ábrela, toca **Empezar** y acepta la ubicación con la opción **Siempre**.
3. Bloquea la pantalla, guarda el teléfono en el bolsillo y sal 30 minutos con tu perro.
4. Al volver, desbloquea y toca **Terminar**.
5. Toma captura de la pantalla de resultados.

**Pasa** si no hubo ningún hueco de más de 1 minuto sin puntos. **Falla** si hubo alguno, o si la app se cerró sola.

Repite la prueba en un Android cuando haya uno.

## Instalarla en el iPhone con TestFlight

Se compila en la nube de Expo (EAS) y llega a TestFlight. Hace falta una cuenta gratuita de Expo y tu cuenta de Apple Developer.

Bajar la rama en tu Mac:

```bash
cd ~/duon-app && git fetch origin claude/prueba-gps-expo && git checkout claude/prueba-gps-expo
```

Instalar lo que usa la prueba:

```bash
cd ~/duon-app/gps-prueba && npm install
```

Entrar a tu cuenta de Expo:

```bash
npx eas-cli login
```

Compilar y mandar a TestFlight (te pedirá entrar con tu Apple ID; acepta lo que proponga):

```bash
npx eas-cli build --platform ios --auto-submit
```

Cuando termine (unos 20 a 40 minutos), instala la app **TestFlight** en el iPhone y abre desde ahí «DU·ON GPS prueba».

## Para quien programa

- `App.js`: pantalla y tarea de ubicación en segundo plano (`expo-location` + `expo-task-manager`).
- `track.js`: distancia y huecos. Pruebas: `npm test`.
- `app.json`: activa `location` en `UIBackgroundModes` de iOS y el servicio en primer plano de Android.
