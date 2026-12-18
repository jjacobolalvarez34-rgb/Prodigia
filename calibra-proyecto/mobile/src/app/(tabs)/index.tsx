import { celebracionDe, saludoDe } from "@/lib/temas/celebracion";
import { useTemaHoy } from "~/lib/temporada";
import { Redirect, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { cargarMiClan, reclamarMision, type Mision } from "~/lib/clanes";
import { fraseGuerra, textoCierreGuerra, type EstadoGuerra } from "@/lib/clanes/guerra";
import { textoVence, cargarCompetitivo, finDeSemanaUtc, rankingSemanal, rechazarDuelo, textoFaltan, type DueloPendiente } from "~/lib/competir";
import { sonar, vibrar } from "~/lib/efectos";
import { fijarChispas, recargarJugador, useJugador } from "~/lib/jugador";
import { progresoMundo, ultimoJugado, type Continuar, type ProgresoMundo } from "~/lib/mundos";
import { mundoDobleExperiencia, msHastaFinDelEvento } from "@/lib/eventos/dobleExperiencia";
import { recargarPendientes, totalPendientes, usePendientes } from "~/lib/recompensas";
import { estadoRetosHoy } from "~/lib/retos";
import { useSesion } from "~/lib/sesion";
import RepararRacha from "~/ui/RepararRacha";
import CartelTemporada from "~/ui/temas/CartelTemporada";
import CartelAlineacion from "~/ui/alineacion/CartelAlineacion";
import CartelPlegable from "~/ui/temas/CartelPlegable";
import { GrillaAvisos, PastillaAviso, TarjetaAviso } from "~/ui/temas/tarjetaAviso";
import IconoEvento from "~/ui/temas/IconoEvento";
import { sincronizar, useSinConexion } from "~/lib/sinConexion";
import { mensajeError, supabase } from "~/lib/supabase";
import Anillo from "~/ui/Anillo";
import { mostrarAviso } from "~/ui/Aviso";
import Barra from "~/ui/Barra";
import Boton3D from "~/ui/Boton3D";
import Ciudad from "~/ui/Ciudad";
import Destacados, { type NovedadDestacada } from "~/ui/Destacados";
import { IconoChispa, IconoCompetir, IconoLlama, IconoParacaidas, IconoTrazo } from "~/ui/Iconos";
import NumeroAnimado from "~/ui/NumeroAnimado";
import { PantallaPestana, TituloSeccion } from "~/ui/Pantalla";
import PrimerosPasos from "~/ui/PrimerosPasos";
import Tarjeta from "~/ui/Tarjeta";
import TareasInicio from "~/ui/curso/TareasInicio";
import { useAncla } from "~/lib/anclas";
import Texto from "~/ui/Texto";
import MinieventoFiesta from "~/ui/temas/minieventos/MinieventoFiesta";
import { color, conAlfa, MUNDO_POR_SLUG, mundoDe } from "~/tema";

export default function Hoy() {
  const temaHoy = useTemaHoy();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const { sesion } = useSesion();
  const userId = sesion?.user.id;
  const { placa, resumen, mundos, esInvitado } = useJugador();
  const red = useSinConexion();
  // Anclas del tutorial guiado (RecorridoSeccion).
  const anclaContinuar = useAncla("inicio-continuar");
  const anclaRecompensas = useAncla("inicio-recompensas");
  const [continuar, setContinuar] = useState<Continuar | null>(null);
  const [progreso, setProgreso] = useState<ProgresoMundo | null>(null);
  const [retos, setRetos] = useState<{ diario: number | null; semanal: number | null } | null>(null);
  const [mision, setMision] = useState<{ clanId: string; tag: string | null; m: Mision } | null>(null);
  const [guerra, setGuerra] = useState<{ color: string; e: EstadoGuerra } | null>(null);
  const [liga, setLiga] = useState<{ puesto: number; total: number } | null>(null);
  const [pendientes, setPendientes] = useState<DueloPendiente[]>([]);
  const [novedades, setNovedades] = useState<NovedadDestacada[]>([]);
  const [reclamando, setReclamando] = useState(false);
  const [ahora, setAhora] = useState(() => new Date());
  const recompensas = usePendientes();

  const cargar = useCallback(async () => {
    if (!userId) return;
    setAhora(new Date());
    const tareas: Promise<unknown>[] = [
      recargarJugador(),
      ultimoJugado(userId).then(async (c) => {
        setContinuar(c);
        setProgreso(await progresoMundo(userId, c.mundo));
      }),
      Promise.resolve(supabase.rpc("anuncios_pendientes")).then(({ data }) => setNovedades(((data ?? []) as NovedadDestacada[]).slice().reverse())),
    ];
    if (!esInvitado) {
      tareas.push(
        estadoRetosHoy(userId).then(setRetos),
        cargarMiClan().then((d) => {
          setMision(d.clan && d.mision ? { clanId: d.clan.clan_id, tag: d.clan.tag, m: d.mision } : null);
          setGuerra(d.clan && d.guerra ? { color: d.clan.color_estandarte, e: d.guerra } : null);
        }),
        rankingSemanal(null, false).then((r) => {
          const i = r.findIndex((f) => f.placa.id === userId);
          setLiga(i >= 0 ? { puesto: i + 1, total: r.length } : { puesto: 0, total: r.length });
        }),
        cargarCompetitivo().then((c) => setPendientes(c.pendientes)),
        recargarPendientes()
      );
    }
    await Promise.allSettled(tareas);
  }, [userId, esInvitado]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  async function reclamar() {
    setReclamando(true);
    try {
      const r = await reclamarMision();
      sonar("recompensa");
      vibrar.exito();
      fijarChispas(r.total);
      mostrarAviso(`¡+${r.chispas.toLocaleString("es")} Chispas para ti!`, "logro");
      await cargar();
    } catch (e) {
      mostrarAviso(mensajeError(e), "error");
    } finally {
      setReclamando(false);
    }
  }

  // Invitado recién llegado: sigue la bienvenida (partida de prueba → 2 mundos → cuenta).
  if (esInvitado && !placa) return <View style={{ flex: 1, backgroundColor: color.bg }} />;
  if (placa && mundos.length < 2) return <Redirect href={esInvitado ? "/bienvenida" : "/elegir-mundos"} />;

  const nombre = esInvitado ? "Invitado" : placa?.nombre ?? "…";
  const xpHoy = resumen?.xpHoy ?? 0;
  const meta = Math.max(1, resumen?.metaDiaria ?? 100);
  const fraccionMeta = Math.min(1, xpHoy / meta);
  const partidasFaltan = Math.max(0, Math.ceil((meta - xpHoy) / 120));
  const rachaEnRiesgo = (resumen?.racha ?? 0) > 0 && xpHoy === 0 && ahora.getHours() >= 18;
  const mundoContinuar = continuar ? MUNDO_POR_SLUG[continuar.mundo] : null;
  const finLiga = finDeSemanaUtc(ahora);

  // Durante un evento, el saludo es el de la fecha (celebracion.ts).
  const saludo = saludoDe(celebracionDe(temaHoy), nombre) ?? `Hola, ${nombre}`;

  let indice = 0;
  return (
    <PantallaPestana>
      <Texto v="h1">{saludo}</Texto>

      {(red.sinRed || red.pendientes > 0) && (
        <Tarjeta indice={indice++} acento={color.racha} onPress={() => sincronizar()}>
          <Texto v="h3">{red.sinRed ? "Sin conexión" : "Subiendo tu progreso…"}</Texto>
          <Texto v="nota">
            {red.pendientes > 0
              ? `Tienes ${red.pendientes} ${red.pendientes === 1 ? "respuesta guardada" : "respuestas guardadas"} en el teléfono. Se suben solas cuando vuelva internet (toca para intentar ahora).`
              : "Puedes seguir practicando: tus partidas se guardan en el teléfono. Duelos, tienda y chat necesitan internet."}
          </Texto>
        </Tarjeta>
      )}

      {/* Los avisos del día como tarjetas iguales, en cuadrícula de tres (imagen parte 4, igual que la web). */}
      <GrillaAvisos titulo="Hoy en Prodigia">
      <CartelAlineacion />
      <CartelTemporada />
      {temaHoy && celebracionDe(temaHoy)?.minievento && !["ranked", "amigos"].includes(celebracionDe(temaHoy)!.minievento.donde) && (
        // Minimizado en una franja como los carteles de evento (CartelPlegable).
        <CartelPlegable
          id={`mini-${temaHoy.tema.id}-${temaHoy.hoy.rango.desde}`}
          franja={{
            icono: <IconoEvento tema={temaHoy.tema} />,
            eyebrow: "Minievento",
            titulo: celebracionDe(temaHoy)!.minievento.nombre,
            acento: temaHoy.tema.acento,
            colores: [`${temaHoy.tema.acento}40`, "#0B0A1A"],
          }}
        >
          <Tarjeta indice={indice++} acento={temaHoy.tema.acento} brillo={0.18} esquina>
            <Texto v="micro" c={temaHoy.tema.acento}>
              MINIEVENTO
            </Texto>
            <Texto v="h3">{celebracionDe(temaHoy)!.minievento.nombre}</Texto>
            <Texto v="nota" tam={12.5} style={{ marginRight: 34 }}>
              {celebracionDe(temaHoy)!.minievento.texto}
            </Texto>
            <MinieventoFiesta tema={temaHoy} ancho={width - 60} />
            {temaHoy.tema.id === "dia_pi" && <Boton3D titulo="Jugar" tamano="sm" sonido="jugar" estilo={{ marginTop: 8 }} onPress={() => router.push("/pi")} />}
          </Tarjeta>
        </CartelPlegable>
      )}
      {(() => {
        const slugDoble = mundoDobleExperiencia();
        const m = MUNDO_POR_SLUG[slugDoble];
        const horas = Math.floor(msHastaFinDelEvento(ahora) / 3_600_000);
        return (
          <TarjetaAviso
            icono={<IconoParacaidas tam={24} c={color.logro} />}
            eyebrow="Doble Exp · hoy"
            titulo={m.nombre}
            acento={color.logro}
            etiqueta={`Doble Exp en ${m.nombre}, termina en ${horas} h`}
            abajo={<PastillaAviso acento={color.logro} relleno>Jugar</PastillaAviso>}
            onPress={() => router.push(slugDoble === "numeria" || slugDoble === "geografia" ? `/${slugDoble}` : { pathname: "/[mundo]", params: { mundo: slugDoble } })}
          />
        );
      })()}
      </GrillaAvisos>
      {!esInvitado && <RepararRacha indice={indice++} />}

      {continuar && mundoContinuar && (
        <View ref={anclaContinuar} collapsable={false}>
        <Tarjeta indice={indice++} relleno={0} acento={mundoContinuar.neon} brillo={0.18} esquina>
          <Ciudad semilla={mundoContinuar.slug} acento={mundoContinuar.neon} alto={84} radio={0} />
          <View style={{ padding: 14, gap: 10 }}>
            <View style={styles.entre}>
              <View>
                <Texto v="micro" c={mundoContinuar.neon}>
                  Continuar
                </Texto>
                <Texto v="h3">
                  {mundoContinuar.nombre} · {continuar.tema}
                </Texto>
              </View>
              <Texto v="mono" tam={13}>
                Nv {progreso?.nivel ?? 1}
              </Texto>
            </View>
            <Barra valor={progreso?.avance ?? 0} acento={mundoContinuar.base} />
            <Boton3D titulo={celebracionDe(temaHoy)?.boton ?? "Jugar"} acento={mundoContinuar.base} brillo sonido="jugar" onPress={() => router.push(continuar.ruta)} />
          </View>
        </Tarjeta>
        </View>
      )}

      {!esInvitado && <TareasInicio />}

      {!esInvitado && (
        <View ref={anclaRecompensas} collapsable={false}>
        <Animated.View entering={FadeInDown.delay(120).duration(300)} style={[styles.fila, { alignItems: "stretch" }]}>
          <PrimerosPasos />
          <Pressable onPress={() => router.push("/recompensas")} style={({ pressed }) => [styles.chico, totalPendientes(recompensas) > 0 && { borderColor: color.logro, boxShadow: `0px 0px 14px ${conAlfa(color.logro, 0.35)}` }, pressed && { transform: [{ scale: 0.97 }] }]}>
            <View style={styles.entre}>
              <Texto v="micro" c={color.logro}>
                Recompensas
              </Texto>
              {totalPendientes(recompensas) > 0 && (
                <View style={styles.insignia}>
                  <Texto v="mono" tam={11} c="#2A1A00">
                    {totalPendientes(recompensas)}
                  </Texto>
                </View>
              )}
            </View>
            <Texto v="fuerte" tam={13.5}>
              {totalPendientes(recompensas) > 0 ? "Para reclamar" : "Constelaciones"}
            </Texto>
            <Texto v="nota" tam={11}>
              Misiones y calendario
            </Texto>
          </Pressable>
        </Animated.View>
        </View>
      )}

      {rachaEnRiesgo && (
        <Tarjeta indice={indice++} acento={color.racha} brillo={0.3} onPress={() => router.push(continuar?.ruta ?? "/numeria")}>
          <View style={styles.fila}>
            <IconoLlama tam={34} estado="llamas" />
            <View style={{ flex: 1 }}>
              <Texto v="h3">¡Tu racha de {resumen?.racha} días está en riesgo!</Texto>
              <Texto v="nota">Juega una partida antes de medianoche para mantenerla.</Texto>
            </View>
          </View>
        </Tarjeta>
      )}

      {pendientes.slice(0, 2).map((p) => {
        const m = mundoDe(p.mundo);
        return (
          <Tarjeta key={p.duel_id} indice={indice++} acento={m?.neon ?? color.primario} brillo={0.3}>
            <View style={styles.fila}>
              <View style={[styles.iconoCirculo, { backgroundColor: (m?.base ?? color.primario) + "44" }]}>
                <IconoCompetir tam={20} c={m?.neon ?? color.primarioClaro} />
              </View>
              <View style={{ flex: 1 }}>
                <Texto v="h3">{p.retador_nombre ?? "Alguien"} te retó</Texto>
                <Texto v="nota">
                  {m?.nombre ?? p.mundo} · {p.retador_elo} ELO{textoVence(p.expira_at) ? ` · ${textoVence(p.expira_at)}` : ""}
                </Texto>
              </View>
            </View>
            <View style={[styles.fila, { marginTop: 10 }]}>
              <Boton3D
                titulo="Rechazar"
                variante="secundario"
                tamano="sm"
                estilo={{ flex: 1 }}
                onPress={async () => {
                  await rechazarDuelo(p.duel_id);
                  setPendientes((l) => l.filter((x) => x.duel_id !== p.duel_id));
                }}
              />
              <Boton3D titulo="Aceptar" tamano="sm" acento={m?.base} estilo={{ flex: 1 }} onPress={() => router.push({ pathname: "/duelo/[id]", params: { id: p.duel_id } })} />
            </View>
          </Tarjeta>
        );
      })}

      <Tarjeta indice={indice++}>
        <View style={styles.fila}>
          <Anillo valor={fraccionMeta} tam={66} grosor={7} acento={fraccionMeta >= 1 ? color.correcto : color.logro}>
            <Texto v="mono" tam={13}>
              {Math.round(fraccionMeta * 100)}%
            </Texto>
          </Anillo>
          <View style={{ flex: 1, gap: 2 }}>
            <Texto v="h3">{fraccionMeta >= 1 ? "¡Meta del día cumplida!" : "Meta diaria"}</Texto>
            <Texto v="nota">
              <NumeroAnimado valor={xpHoy} v="mono" c={color.texto} estilo={{ fontSize: 13 }} /> / {meta} Exp
              {fraccionMeta < 1 ? ` · ${partidasFaltan} ${partidasFaltan === 1 ? "partida" : "partidas"} más` : " · racha a salvo"}
            </Texto>
          </View>
        </View>
      </Tarjeta>


      {!esInvitado && (
        <View style={styles.fila}>
          <View style={{ flex: 1 }}>
            {/* Los retos con la forma de los avisos (imagen parte 5, igual que la web). */}
            <TarjetaAviso
              icono={<IconoTrazo nombre={retos?.diario != null ? "check" : "reloj"} tam={20} c={color.logro} />}
              eyebrow="Hoy"
              titulo="Reto diario"
              acento={color.logro}
              etiqueta={retos?.diario != null ? `Reto diario hecho: ${retos.diario} de 5` : "Reto diario: 5 preguntas"}
              abajo={<PastillaAviso acento={retos?.diario != null ? color.correcto : color.logro} relleno>{retos?.diario != null ? `Hecho ${retos.diario}/5` : "Jugar"}</PastillaAviso>}
              onPress={() => router.push({ pathname: "/reto/[tipo]", params: { tipo: "diario" } })}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TarjetaAviso
              icono={<IconoTrazo nombre="grafico" tam={20} c="#9B85FF" />}
              eyebrow="Esta semana"
              titulo="Reto semanal"
              acento="#9B85FF"
              etiqueta={`Reto semanal: ${retos?.semanal ?? 0} de 45`}
              abajo={
                <View style={{ gap: 6 }}>
                  <PastillaAviso acento="#9B85FF" relleno>{`${retos?.semanal ?? 0}/45`}</PastillaAviso>
                  <Barra valor={(retos?.semanal ?? 0) / 45} />
                </View>
              }
              onPress={() => router.push({ pathname: "/reto/[tipo]", params: { tipo: "semanal" } })}
            />
          </View>
        </View>
      )}

      {mision && (
        <Tarjeta
          indice={indice++}
          acento={mision.m.completada && !mision.m.reclamada ? color.logro : undefined}
          brillo={mision.m.completada && !mision.m.reclamada ? 0.3 : 0}
          onPress={() => router.push({ pathname: "/social", params: { seccion: "clan" } })}
        >
          <View style={styles.entre}>
            <Texto v="h3">Misión del clan</Texto>
            <Texto v="mono" tam={12} c={color.texto2}>
              {Math.min(mision.m.progreso_actual, mision.m.objetivo_cantidad).toLocaleString("es")}/{mision.m.objetivo_cantidad.toLocaleString("es")} Exp
            </Texto>
          </View>
          <Barra valor={mision.m.progreso_actual / Math.max(1, mision.m.objetivo_cantidad)} colores={["#B87800", "#FFB627"]} estilo={{ marginTop: 9 }} />
          {mision.m.completada && !mision.m.reclamada ? (
            <Boton3D
              titulo={`Reclamar ${mision.m.recompensa_chispas.toLocaleString("es")}`}
              icono={<IconoChispa tam={16} />}
              variante="logro"
              tamano="sm"
              cargando={reclamando}
              estilo={{ marginTop: 12 }}
              onPress={reclamar}
            />
          ) : mision.m.reclamada ? (
            <Texto v="nota" c={color.correcto} style={{ marginTop: 6 }}>
              Recompensa reclamada ✓
            </Texto>
          ) : null}
        </Tarjeta>
      )}

      {/* Guerra de clanes en el Inicio (2026-10-29): antes solo se veía dentro del clan. */}
      {guerra && (
        <Tarjeta indice={indice++} acento={guerra.color} onPress={() => router.push({ pathname: "/social", params: { seccion: "clan" } })}>
          <View style={styles.entre}>
            <View style={{ flex: 1 }}>
              <Texto v="h3">Guerra de clanes {guerra.e.puesto > 0 ? `· #${guerra.e.puesto} de ${guerra.e.total}` : ""}</Texto>
              <Texto v="nota">{fraseGuerra(guerra.e)}</Texto>
              <Texto v="nota" c={color.texto2}>
                Cierra en {textoCierreGuerra(guerra.e.cierraMs, ahora.getTime())}
              </Texto>
            </View>
            <Texto v="mono" c={color.primarioClaro}>
              →
            </Texto>
          </View>
        </Tarjeta>
      )}

      {liga && liga.total > 0 && (
        <Tarjeta indice={indice++} onPress={() => router.push({ pathname: "/competir", params: { seccion: "liga" } })}>
          <View style={styles.entre}>
            <View>
              <Texto v="h3">Liga semanal {liga.puesto > 0 ? `· #${liga.puesto} de ${liga.total}` : ""}</Texto>
              <Texto v="nota">Termina en {textoFaltan(finLiga, ahora)}</Texto>
            </View>
            <Texto v="mono" c={color.primarioClaro}>
              →
            </Texto>
          </View>
        </Tarjeta>
      )}

      {novedades.length > 0 && (
        <>
          <TituloSeccion>Destacados</TituloSeccion>
          <Destacados novedades={novedades} />
        </>
      )}
    </PantallaPestana>
  );
}

const styles = StyleSheet.create({
  insignia: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, alignItems: "center", justifyContent: "center", backgroundColor: color.logro },
  chico: { flex: 1, gap: 4, padding: 12, borderRadius: 16, backgroundColor: color.surface1, borderWidth: 1, borderColor: color.border },
  fila: { flexDirection: "row", alignItems: "center", gap: 12 },
  entre: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  iconoCirculo: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
});

export { default as ErrorBoundary } from "~/ui/PantallaError";
