# Plan: la imagen de Prodigia, primero en la web y después en la app

Empezado el 2026-12-17. Parte de la revisión del usuario (`REVISION_PAGINA_POR_PAGINA_2026-12-17.md`, aquí mismo) y sigue la estética oficial, `NOCHE_DE_PRODIGIA.md`. La revisión es una guía, no una orden al pie de la letra.

**Criterio de estilo:** manda la Noche de Prodigia. La revisión cita como referencia la piel «Prodigia con identidad» (papel crema), pero el usuario la descartó en octubre por tosca y el 2026-12-02 eligió la Noche neón. El crema queda solo donde la portada ya lo usa (el ticket).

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
| 2 | Aviso «¡Ya hay app!» | Completo arriba de la página; al bajar queda solo el ícono (sin la ✕). | Hecha, por revisar |
| 2b | La portada siempre en `/` | La portada se ve con o sin sesión (con sesión: «Ir a jugar»); el inicio de jugador pasa a su propia ruta y al iniciar sesión se llega ahí. | Propuesta, esperando el visto bueno |
| 3 | Portada | Banner de «Gánale al modelo» menos fuerte o debajo del hero; texto cortado del ticket. | Pendiente |
| 4 | Inicio: avisos | Los cinco avisos apilados pasan a una sola franja de la misma forma. | Pendiente |
| 5 | Inicio: retos | Diario, semanal y del finde en una fila de tarjetas iguales. | Pendiente |
| 6 | Inicio: tarjetas de mundo | Cada tarjeta con su ciudad de noche (ventanas del color del mundo) y estrellas, en vez del degradé plano. La pieza central. | Pendiente |
| 7 | Cabecera | Los 8 enlaces agrupados para que el perfil no caiga a otra fila. | Pendiente |
| 8 | Perfil y Recompensas | Nombre con buen contraste; letra más grande en los días del calendario. | Pendiente |
| 9 | Rankeds y Clanes | Menos peso en los banners apilados; colores de la barra de guerra según la Noche. | Pendiente |
| 10 | Social | Darle el carácter de la marca. | Pendiente |
| 11 | Tienda | «El Bazar» (cálido) pasa a la Noche. **Antes, el usuario decide si el cálido era a propósito.** | Por decidir |
| 12 | Partida | La operación no se parte en dos líneas en celular; el encabezado no se corta. Revisar que el botón de bastón navideño vuelva a violeta al terminar el evento. | Pendiente |
| 13 | Lo que no se revisó | Resultado de partida, duelo/ranked, los demás mundos y todo en 375 px. | Pendiente |

## App (después de la web, en el mismo orden)
Las mismas partes aprobadas en la web, llevadas a `mobile/` (paridad, `docs/PARIDAD_APP_WEB.md`): avisos y retos del Inicio, tarjetas de mundo con su ciudad, perfil, tienda y partida. Un commit por parte, igual que en la web.

## Notas de la revisión que no eran problema
- «Ganale al modelo» con voseo: en el código está «Gánale» (con tilde, tuteo). No se cambia.
