# Noche de Prodigia: la estética oficial (web y app)

Decidido el 2026-12-02: la estética de la presentación (`LandingPublica`, neón de la noche) pasa a ser **la** estética de Prodigia, en la web y en la app. Vista previa de la web y de la app en el lienzo «Noche de Prodigia» de claude.ai; el generador de ese lienzo está en `docs/rediseno/noche-de-prodigia-generar.py`.

Es solo piel: misma app, mismas pantallas, mismos flujos y textos (ver la memoria «rediseño = solo estética»).

## La idea
Prodigia es una ciudad de noche: cada mundo es un edificio con su letrero de neón. **Lo tuyo está encendido**; lo que falta es tubo de vidrio apagado.

## Las seis reglas
1. **Encendido quiere decir tuyo.** Brillan las ciudades que tienes, tu progreso, lo que ganaste y la pestaña activa. Lo que no tienes se ve como tubo apagado (se ve, no brilla).
2. **Núcleo blanco, color en el halo.** El texto encendido es casi blanco (el neón al 22 % con blanco) y el color sale en la sombra. Nunca color sobre color.
3. **Una luz por bloque.** Cada tarjeta enciende una sola cosa: el letrero, la barra o el número. Si todo brilla, nada brilla.
4. **Se enciende una vez y se queda.** Las letras prenden en desorden (unos 70 ms entre letras, 1,1 s con `steps(1, end)`) y quedan quietas. Una letra puede fallar a ratos (ciclo de 7,3 s), nunca más de 3 destellos por segundo. Nada late ni respira.
5. **La noche es lisa.** Fondo plano, estrellas quietas, ciudad dibujada. Prohibido: degradés de fondo, auroras, manchas borrosas, vidrio esmerilado, texto en degradé, destellos o emojis.
6. **Los botones no son neón.** Conservan el volumen (Boton3D: cara del color, labio inferior más oscuro, 5 px). El problema de la partida va en blanco puro.

## Tokens (iguales en web y app)
| Token | Valor | Uso |
|---|---|---|
| Noche | `#090C14` | fondo |
| Noche honda | `#05070D` | barra de pestañas, calle, franjas |
| Placa / Placa 2 / Placa 3 | `#12172A` / `#171D34` / `#1E2542` | tarjetas y capas encima |
| Borde | `#232B47` | bordes |
| Texto / Texto 2 | `#F4F6FB` / `#8892B0` | texto y secundario |
| Primario (cara / labio) | `#6C4CF1` / `#4A31B8` | botón principal |
| Neón primario / claro | `#9B85FF` / `#B9A8FF` | halo de marca, enlaces |
| Logro, Correcto, Error, Racha | `#FFB627`, `#3DDC97`, `#FF5D5D`, `#FF8A3D` | estados |
| Tubo apagado | neón de la ciudad al 20 % sobre `#1C2236` | lo que no tienes |

Cada ciudad usa el `neon` de `mobile/src/tema.ts` (`MUNDOS`) para su halo. En la web los mismos valores viven en `.noche-prodigia` (`src/app/globals.css`).

**Letra:** Space Grotesk 600/700 (títulos, letreros, botones) · Inter 400–700 (cuerpo, mínimo 12 px) · JetBrains Mono 500/700 (números, tiempos, marcadores). **Radios:** chip 12 · botón 16 · tarjeta 20 · partida 28.

## Recetas
- **Texto neón** (`.neon` de `globals.css`): `color: color-mix(in oklab, var(--n) 22%, #fff)` y `text-shadow: 0 0 1px #fff, 0 0 4px n, 0 0 11px n, 0 0 24px n, 0 0 52px n·55 %`.
- **Ícono o borde en tubo:** `drop-shadow(0 0 3px n) drop-shadow(0 0 9–10px n)`; borde `.tubo-neon`.
- **Barra encendida:** relleno del neón al 30 % con blanco y halo; el carril es `#0D1120` con borde.
- **Ciudad de noche** (`CiudadDeNoche` en `src/components/landing/neon.tsx`): un edificio por ciudad, ventanas del neón de la ciudad. En Inicio y Ciudades solo se encienden las ventanas de las ciudades que el jugador tiene.
- **En la app (React Native):** el texto neón se hace con `textShadow` en capas (o Skia para el halo grande); los íconos en tubo, con `boxShadow`/`brillo()` de `tema.ts`. Sin `color-mix`: precalcular el núcleo con `aclarar(neon, 0.78)`.

## Dónde va cada luz (pantallas clave)
- **Portada:** el letrero del titular y la ciudad activa de la rueda.
- **Inicio:** el glifo de «Continuar», el anillo de la meta diaria y la pestaña activa. El horizonte enciende tus ciudades.
- **Ciudades:** el glifo de cada ciudad tuya y su barra; las demás, apagadas, con su precio en Chispas.
- **Partida:** solo el letrero de la ciudad; el problema y el teclado no brillan.
- **Resultado:** solo el número ganado (`+80 Exp`).
- **Competir:** solo el rango.

## Temas comprables
Los temas de la tienda (`lib/recompensas/temas`, migración 0297) siguen funcionando: cambian los colores, y las reglas de arriba se aplican con su paleta. Noche de Prodigia es el tema clásico (el de siempre).

## Para aplicarla (pendiente)
1. Web: llevar `.noche-prodigia` y las piezas de `neon.tsx` del sitio público al resto de pantallas (inicio, ciudades, partida, resultado, competir, tienda, perfil).
2. App: el mismo tratamiento en `mobile/` (paridad obligatoria, `docs/PARIDAD_APP_WEB.md`), empezando por Inicio, Ciudades, Partida y Resultado.
3. Revisar cada pantalla en imagen (web y app) antes de dar por cerrado.
