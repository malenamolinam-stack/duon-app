---
name: guion-duon
description: Escribir guiones de Reels, TikToks y videos de DU·ON (cómic de Milo, video para Ootto, o tomas para generar con IA en Runway/Magnific). Úsala cuando Malena pida "un guion", "una idea de reel", "un video", "prompts para Runway", "algo para Ootto", o una serie de episodios.
---

# Guion DU·ON

## Antes de escribir

1. Lee `docs/marca/brand-profile.md` completo. Ahí están la voz, las audiencias, Milo, las palabras prohibidas y los límites de salud. Esta skill no los repite: los obedece.
2. Mira `docs/contenido/` para no repetir una idea ya hecha y para seguir la numeración (`03-...`, `04-...`).
3. Si falta algo de esto, pregunta una sola vez, todo junto:
   - **Formato** (abajo): cómic, Ootto o IA realista.
   - **Para quién:** segmento 1 (30–40, casero, videojuegos; IG/TikTok) o segmento 2 (50+, ya camina en el parque; Facebook).
   - **Objetivo:** que la conozcan, que la prueben, o que contesten la encuesta.

## Cómo suenan los guiones de DU·ON

- **Poco drama.** La filosofía primero: "un ritmo, una dupla", los dos importan igual. La historia del golpe de calor solo si Malena la pide.
- **Casos ficticios con los que la gente se identifique**, en escenas cotidianas. Ejemplo que dio Malena: un chavo lleva horas jugando videojuegos, su perro mira la ventana con ilusión, el chavo voltea, se da cuenta y abre DU·ON para salir. Nada profesional: solo el primer paso.
- **Poco a poco.** En series, cada episodio avanza un paso pequeño (primera salida, encuentran su ritmo, días de calor, ya es costumbre). Nadie se transforma en un video.
- **Ambiente natural de Mérida/Yucatán:** calles con casas de colores, parques, árboles, luz de mañana temprano o de tarde. Nunca mediodía con sol fuerte, salvo para mostrar que mejor no se sale.
- Una sola idea y un solo llamado a la acción por video. Gancho claro en los primeros 3 segundos.

## Formatos

### A. Cómic de Milo (lo dibuja Malena)
Como `docs/contenido/01-milo-te-presenta-duon.md`: tabla por beat (tiempo · qué dibujar · texto en pantalla · globo de Milo), sin voz, música de la biblioteca de la app, 15–20 s, 1080×1920 con zona segura. Termina con la **lista de dibujos** que Malena tiene que hacer.

### B. Video para Ootto
Como `docs/contenido/02-por-que-nacio-duon-ootto.md`: tabla de escenas con voz en off, más un bloque **"Texto para pegar en Ootto"** que incluya: voz de la biblioteca (nunca clonada), 2D y nunca 3D, Milo como en las ilustraciones subidas, subtítulos visibles, sin cifras, y "No lo publiques: muéstramelo primero". Antes de crear algo en Ootto, pide permiso a Malena.

### C. Tomas para IA realista (Runway, Magnific, Kling, Veo)
- Guion en español (tabla de escenas) y, para cada toma, **un prompt en inglés** listo para pegar: sujeto, acción, lugar, luz, cámara (plano, movimiento, lente), duración de 5–10 s, y "photorealistic, natural light, handheld feel".
- **Mismo personaje en todas las tomas:** escribe una vez una "ficha" del perro y de la persona (raza o tipo, color, tamaño, ropa) y repítela igual en cada prompt.
- **Personas:** se pueden crear personas con IA, con cara, en cualquier formato (también hablando a cámara) y en anuncios. Nunca: testimonios o reseñas falsas, presentarla como usuaria, tester, clienta, veterinaria o del equipo, parecidos a gente real o famosa, ni que diga datos, logros o resultados de salud como reales. Si un guion pide algo de esto, avísale a Malena y propón otra toma. Regla completa en `docs/marca/brand-profile.md` (IA y medios sintéticos).
- **Perros:** nunca sufriendo, jadeando de más ni en peligro. Si es de nariz chata, nada de esfuerzo fuerte en pantalla.
- La pantalla del celular se agrega después en edición con capturas reales de la app. No dejes que la IA invente la app.

## Cada guion lleva

1. Encabezado: formato, duración, objetivo, segmento, idea única.
2. Tabla de escenas.
3. Caption en español neutro, con máximo 5 hashtags (incluye #MiloDeDUON si sale Milo) y un solo llamado a la acción con el link del perfil de marca.
4. Texto alternativo o descripción para accesibilidad.
5. Si se usó IA, el recordatorio: activar la etiqueta de IA donde la red tenga el botón (Instagram, Facebook, TikTok y anuncios de TikTok; en anuncios de Meta la pone Meta sola).
6. **"Antes de publicar"**: checklist corto. Si el guion toca salud, calor o cansancio, agrega "que lo vea el veterinario".

## Revisión final (antes de mostrarlo)

- [ ] Sin minutos, distancias, temperaturas ni rutinas concretas.
- [ ] Sin palabras prohibidas ("dueño", "sin excusas", "quema calorías"…) ni promesas ("previene", "cura").
- [ ] Sin culpa ni burla; el perro y la persona salen ganando los dos.
- [ ] Milo, si sale, en 2D y nunca en 3D.
- [ ] Si sale una persona IA: no es testimonio, no se presenta como usuaria ni del equipo, no se parece a nadie real y no da datos como reales.
- [ ] Solo se muestra lo que la app de verdad hace hoy.
- [ ] Pasa el texto por la skill `humanizer` para que no suene a IA.

## Guardar

Guarda el guion en `docs/contenido/NN-titulo-corto.md`, muéstrale a Malena un resumen en el chat (la idea, las escenas en una línea cada una y qué necesita hacer ella), y con su visto bueno haz commit y push a `main`.
