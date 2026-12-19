# Plan: la imagen de Prodigia, primero en la web y después en la app

Empezado el 2026-12-17. Parte de la revisión del usuario (`REVISION_PAGINA_POR_PAGINA_2026-12-17.md`, aquí mismo) y sigue la estética oficial, `NOCHE_DE_PRODIGIA.md`. La revisión es una guía, no una orden al pie de la letra.

**Criterio de estilo:** manda la Noche de Prodigia, con la vibra de la portada: luces de neón de tubo (2026-12-17, el usuario: «esas vibras quiero para la web y después para la app»). La revisión cita como referencia la piel «Prodigia con identidad» (papel crema), pero el usuario la descartó en octubre por tosca y el 2026-12-02 eligió la Noche neón. El crema queda solo donde la portada ya lo usa (el ticket).

## Cómo se trabaja
1. Cada parte es **un commit** en `main`, que se sube enseguida (Vercel publica la web en unos minutos).
2. Al terminar cada parte reviso el cambio en el sitio publicado (captura) y aviso qué mirar y dónde.
3. El usuario lo mira: **si le gusta, se queda; si no, se devuelve** con `git revert <commit>` y push. Nunca se reescribe la historia.
4. No se empieza la parte siguiente hasta que la anterior esté aprobada o devuelta.
5. Lo de la app se ve en el próximo APK (solo se compila cuando el usuario lo pida) o en capturas.

## Web
| # | Parte | Qué cambia | Estado |
|---|---|---|---|
| 1 | Textos y enlaces | Descripción para compartir, manifiesto e imagen de redes dicen «15 ciudades» (decían «cálculo mental y lógica»); etiquetas en las cifras del panel de docentes; `/ranking` lleva a `/leaderboard`. Sin cambio visual. | Hecha y publicada (cf405488) |
| 2 | Aviso «¡Ya hay app!» | Completo arriba de la página; al bajar queda solo el ícono (sin la ✕). | Aprobada (f5b8692b) |
| 2b | La portada siempre en `/` | La portada se ve con o sin sesión (con sesión: «Ir a jugar»); el inicio de jugador pasa a su propia ruta y al iniciar sesión se llega ahí. | Aprobada (cdfa1431) |
| 3 | Portada | Banner de «Gánale al modelo» menos fuerte o debajo del hero; texto cortado del ticket. | Cancelada: la portada no se toca (usuario, 2026-12-17) |
| 4 | Inicio: avisos | Los avisos del día (Alineación, festividad, minievento, «Gánale al modelo», doble experiencia) son tarjetas casi cuadradas iguales en un bloque «Hoy en Prodigia», en cuadrícula de 3 columnas (dos filas), con borde de tubo neón de su color (`franjaAviso.tsx`). La portada conserva su cartel de «Gánale». | Aprobada (0eea27ca, a43ed31a, 079bc370) |
| 5 | Inicio: retos | Diario, semanal y del finde en una fila de tarjetas iguales, con la misma forma neón de los avisos (ícono, cuándo, nombre, descripción desde tableta y botón). | Aprobada (4628d805) |
| 6 | Inicio: tarjetas de mundo | Cada tarjeta es su ciudad de noche: fondo liso oscuro, borde de tubo del neón del mundo, el nombre en letrero que se enciende letra por letra, estrellas y al pie un horizonte con ventanas de su color y letreros con su glifo (`landing/neon.tsx`). Bloqueadas y próximas: el mismo tubo, apagado. «×2 Exp hoy» sin emoji. Luces prendidas que se apagan con el patrón de cada mundo, en capas (sin lag). | Aprobada (e0650031 y la optimización) |
| 7 | Cabecera | Desde 1024 px los 7 enlaces van juntos en una cápsula (el activo encendido en neón) y la cabecera es más ancha; más angosto, un botón «Menú» despliega los enlaces en grilla (con punto si hay mensajes sin leer). En celular el logo queda solo con su ícono. Todo en una fila. | Aprobada (ef5453f0) |
| 8 | Perfil y Recompensas | Nombre del perfil (propio y público) en tubo de neón: el color elegido en el halo y el centro casi blanco; las animaciones con degradé o neón propio y los fondos de perfil claros quedan igual (`lib/nombreNeon.ts`). Calendario: letra de 12–14 px, el día de hoy encendido e íconos de trazo en vez de emojis. | Hecha (7f981938) |
| 9 | Rankeds y Clanes | Rankeds: la temporada y el minievento van en una sola franja fina de dos renglones arriba de las pestañas (antes, dos carteles apilados). Clanes: la barra de guerra son dos tubos de neón del color de cada clan que se encuentran en una chispa; nombres en tubo, legibles aunque el color sea oscuro; cartel con halo. | Hecha, por revisar |
| 10 | Social | Cabecera con «Social» en letrero de neón cian sobre una franja de ciudad de noche con estrellas (la ciudad liviana de las tarjetas de mundo); tarjetas de invitar como tubos de neón dorado y violeta con su título encendido; rótulos de las listas con un punto de luz. | Hecha, por revisar |
| 11 | Tienda | «El Bazar» de noche: fondo nocturno, el nombre en letrero de neón rosa, cada estante con su nombre en neón del color de la sección y un tubo debajo, artículos en tarjetas oscuras, lo elegido encendido en violeta. Emojis de las ayudas, candados, trofeo y etiqueta cambiados por íconos dibujados. El botón «Comprar por…» ya no anima letra por letra (se cortaba). | Hecha, por revisar |
| 12 | Partida | La partida no se toca (decisión del usuario, 2026-12-17). | Cancelada |
| 13 | Lo que no se revisó | 13a (hecha, por revisar): barrido de emojis decorativos fuera de la partida: medallas del podio y del ranking de Rankeds como discos de neón con el número; recompensas, cápsulas, regalos, logros, constelaciones, trofeo de clanes, chats (papelera dibujada), avisos de invitado y de duelo con íconos dibujados; ⚠️/🚫 quitados. Quedan a propósito: signos musicales y de naipes, ★, los emotes (cosmético comprado), la imagen para compartir logro, el Feed (desactivado) y todo lo de la partida (no se toca). 13b (hecha, por revisar): emojis fuera de los textos traducidos (es y en, 35 cada uno; quedan ★ y ☾ de la leyenda) y del resultado de partida (meta en píldora neón con corona). Revisado a 375 px en capturas: Inicio, Tienda y Social bien, cabecera en una fila; Rankeds no se pudo ver (la cuenta de prueba no llega al nivel 5); Clanes y Ranking no cargaron en la captura. | Hecha, por revisar |

## App (después de la web, en el mismo orden)
Las mismas partes aprobadas en la web, llevadas a `mobile/` (paridad, `docs/PARIDAD_APP_WEB.md`): avisos y retos del Inicio, tarjetas de mundo con su ciudad, perfil, tienda y partida. Un commit por parte, igual que en la web.

| # | Parte en la app | Qué cambia | Estado |
|---|---|---|---|
| 4–5 | Inicio: avisos y retos | Avisos (Alineación, festividad, minievento, doble Exp) como tarjetas de neón en cuadrícula de tres «Hoy en Prodigia» (`ui/temas/tarjetaAviso.tsx`; CartelPlegable cerrado es tarjeta y abierto ocupa todo el ancho); retos diario y semanal con la misma tarjeta. Se ve en el próximo APK. | Hecha, por revisar |
| 6 | Mundos | La app ya tenía la ciudad de neón en cada tarjeta; se agrega el nombre como letrero (halo del color de su ciudad). Emojis: la app ya no tiene decorativos (quedan ☆ y los emotes, cosmético). | Hecha, por revisar |
| 7 | Cabecera | No aplica: la app usa pestañas abajo. | — |
| 8 | Perfil y Recompensas | Nombre de la placa del perfil en tubo de neón (sin animación de color); calendario con letra de 12/11 (antes 10/9,5), el día de hoy encendido y ★ como en la web. | Hecha, por revisar |
| 9 | Rankeds y Clanes | Temporada de Rankeds como franja fina (menos relleno, sin brillo, explicación corta); barra de guerra con dos tubos de neón del color de cada clan y una chispa, nombres con halo. | Hecha, por revisar |
| 10 | Social | Cabecera con la ciudad cian de Social y el título en neón, como la web. | Hecha, por revisar |
| 11 | Tienda | «Bazar» como letrero rosa de neón; en la Vitrina, las monedas y el plan mensual de Pro pasan de sombra dura y crema a tubos de neón sobre noche (en tema claro queda como estaba). | Hecha, por revisar |
| 13 | Emojis | Revisado: la app no tiene emojis decorativos; solo símbolos (✓, ★, ☾, glifos de los mundos) y las reacciones del chat, que elige el jugador. Nada que cambiar. | — |

## Fuera de las partes
- Siempre de noche (pedido 2026-12-18): la web ya no sigue el modo claro del sistema; `data-theme="dark"` fijo en `<html>` y sin el interruptor de tema (menú de perfil, Ajustes y cabeceras). La app ya arrancaba siempre en la paleta de noche. Los temas comprados en la Tienda se respetan en las dos.
- Podio del ranking (web y app): la base de cada puesto ya no es más ancha que su tarjeta (con un solo jugador quedaba un bloque gris de todo el ancho); el número de la base en neón de su medalla. Visto a 375 px junto con Clanes, que se ve bien.
- Efectos de Navidad visibles aunque el navegador pida menos movimiento: aprobado (22c3fedf).
- Nieve más liviana (menos lag): sprites pre-dibujados, 30 cuadros por segundo, 70 % de copos, sin giro (a7e42775).

## Notas de la revisión que no eran problema
- «Ganale al modelo» con voseo: en el código está «Gánale» (con tilde, tuteo). No se cambia.
