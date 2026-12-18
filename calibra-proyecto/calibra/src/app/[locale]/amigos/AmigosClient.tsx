"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";
import type { ArithmeticProblemType } from "@/types/database";
import Boton from "@/components/Boton";
import PlacaAmigo from "@/components/PlacaAmigo";
import type { UseAmigosReturn } from "@/app/[locale]/social/useAmigos";
import SelectorMundoDuelo, { QUIMIA_MODOS_INVITACION, useEtiquetasDuelo, useMundosDuelo } from "@/components/duelos/SelectorMundoDuelo";
import { hrefDuelo, type MundoDuelo } from "@/lib/duelos/rutas";

// Compara nombres ignorando mayúsculas y acentos — mismo criterio
// simple sugerido para el filtro local de "Tus amigos" (no hay otro
// filtro por nombre en el proyecto del que copiar un helper ya hecho).
export function normalizarNombre(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

// Fase 3 del rediseño de Social: ya no maneja su propio estado — recibe
// todo de useAmigos() (llamado una sola vez en SocialClient) para que la
// pestaña "Amigos" y la barra lateral del Feed compartan exactamente la
// misma fuente de verdad, nunca dos copias que puedan desincronizarse.
interface Props {
  amigosState: UseAmigosReturn;
}

export default function AmigosClient({ amigosState }: Props) {
  const t = useTranslations("Social");
  const mundosDuelo = useMundosDuelo();
  const {
    consulta,
    setConsulta,
    resultados,
    buscando,
    solicitudes,
    amigos,
    enviadas,
    error,
    buscar,
    enviarSolicitud,
    responder,
    retar,
    quitarAmigo,
  } = amigosState;
  const [retandoA, setRetandoA] = useState<string | null>(null);
  const [filtroAmigos, setFiltroAmigos] = useState("");

  const amigosFiltrados = useMemo(() => {
    const filtro = normalizarNombre(filtroAmigos.trim());
    if (!filtro) return amigos;
    return amigos.filter((a) => normalizarNombre(a.display_name ?? "").includes(filtro));
  }, [amigos, filtroAmigos]);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-10 px-4 py-12 sm:px-6">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight text-foreground">{t("amigos")}</h2>
        <p className="mt-1 text-sm text-texto-secundario">{t("subtitulo")}</p>
      </div>

      {/* Rediseño (2026-09-22): antes eran dos <section> genéricas
          idénticas, una debajo de la otra, con títulos parecidos
          ("Invitar a un amigo (sin cuenta todavía)" / "Invitar por
          link") — fáciles de confundir a primera vista aunque hacen
          cosas MUY distintas (una es un referido a la app, la otra un
          duelo puntual). Ahora son 2 tarjetas con borde/color/ícono
          bien diferenciados — sin tocar la lógica de ninguna de las
          dos, solo jerarquía visual y copy. */}
      <section className="flex flex-col gap-2 rounded-2xl border border-logro/50 bg-[#0D1122] p-4 shadow-[0_0_22px_-12px_var(--logro)]">
        <div>
          <h2 className="neon font-display text-sm font-bold" style={{ ["--n" as string]: "#FFB627" } as CSSProperties}>{t("invitarPorLink")}</h2>
          <p className="mt-0.5 text-xs text-texto-secundario">{t("invitarPorLinkDescripcion")}</p>
        </div>
        <InvitarPorLink />
      </section>

      <section className="flex flex-col gap-2 rounded-2xl border border-[#9B85FF]/50 bg-[#0D1122] p-4 shadow-[0_0_22px_-12px_#9B85FF]">
        <div>
          <h2 className="neon font-display text-sm font-bold" style={{ ["--n" as string]: "#9B85FF" } as CSSProperties}>{t("invitarSinCuenta")}</h2>
          <p className="mt-0.5 text-xs text-texto-secundario">{t("invitarSinCuentaDescripcion")}</p>
        </div>
        <InvitarAmigoSinCuenta />
      </section>

      <form onSubmit={(e) => { e.preventDefault(); buscar(consulta); }} className="flex gap-2">
        <input
          value={consulta}
          onChange={(e) => setConsulta(e.target.value)}
          placeholder={t("buscarPorNombre")}
          className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-foreground outline-none focus:border-primario"
        />
        <Boton type="submit" disabled={consulta.trim().length < 2} cargando={buscando} className="px-4 py-2.5 text-sm">
          {t("buscar")}
        </Boton>
      </form>

      {!buscando && !error && consulta.trim().length >= 2 && resultados.length === 0 && (
        <p className="text-sm text-texto-secundario">{t("noEncontramosANadie")}</p>
      )}

      {resultados.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-texto-secundario"><span className="h-1.5 w-1.5 rounded-full bg-[#5DE4FF] shadow-[0_0_6px_#5DE4FF]" />{t("resultados")}</h2>
          {resultados.map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3">
              <span className="font-medium text-foreground">{r.display_name ?? t("jugador")}</span>
              <Boton onClick={() => enviarSolicitud(r.id)} disabled={enviadas.has(r.id)} className="px-3 py-1.5 text-sm">
                {enviadas.has(r.id) ? t("enviada") : t("enviarSolicitud")}
              </Boton>
            </div>
          ))}
        </section>
      )}

      {solicitudes.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-texto-secundario"><span className="h-1.5 w-1.5 rounded-full bg-[#5DE4FF] shadow-[0_0_6px_#5DE4FF]" />{t("solicitudesPendientes")}</h2>
          {solicitudes.map((s) => (
            <div key={s.user_id} className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3">
              <span className="font-medium text-foreground">{s.display_name ?? t("jugador")}</span>
              <div className="flex gap-2">
                <Boton onClick={() => responder(s.user_id, true)} className="px-3 py-1.5 text-sm">
                  {t("aceptar")}
                </Boton>
                <Boton variante="secundario" onClick={() => responder(s.user_id, false)} className="px-3 py-1.5 text-sm">
                  {t("rechazar")}
                </Boton>
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-texto-secundario"><span className="h-1.5 w-1.5 rounded-full bg-[#5DE4FF] shadow-[0_0_6px_#5DE4FF]" />{t("tusAmigos")}</h2>
        {amigos.length === 0 ? (
          <p className="rounded-xl border border-border bg-surface px-4 py-6 text-center text-sm text-texto-secundario">
            {t("todaviaNoTenesAmigos")}
          </p>
        ) : (
          <>
            {/* Buscador de la lista YA agregada (filtro local, sin red) —
                distinto del buscador de arriba, que llama a buscar_usuarios
                para encontrar gente nueva. Solo tiene sentido mostrarlo con
                2+ amigos; con la lista corta filtrar no ahorra nada. */}
            {amigos.length > 1 && (
              <input
                value={filtroAmigos}
                onChange={(e) => setFiltroAmigos(e.target.value)}
                placeholder={t("buscarEnTusAmigos")}
                className="rounded-xl border border-border bg-background px-4 py-2 text-sm text-foreground outline-none focus:border-primario"
              />
            )}
            {amigosFiltrados.length === 0 ? (
              <p className="rounded-xl border border-border bg-surface px-4 py-6 text-center text-sm text-texto-secundario">
                {t("sinResultadosBusquedaAmigos")}
              </p>
            ) : (
              // Pedido en vivo (2026-09-24): cuadrícula de 2 columnas de "tarjetas
              // Prodigia" (cuadrado más alto que ancho), no una lista de placas
              // horizontales. El panel de "retar a duelo" ocupa el ancho completo
              // justo debajo de la fila de la tarjeta elegida (col-span-full), así
              // no deja un hueco al lado ni queda perdido al final de una lista larga.
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {amigosFiltrados.flatMap((a, i) => {
                  const elementos = [
                    <PlacaAmigo
                      key={a.friend_id}
                      variante="tarjeta"
                      amigo={a}
                      onRetar={() => setRetandoA(retandoA === a.friend_id ? null : a.friend_id)}
                      onQuitar={() => quitarAmigo(a.friend_id)}
                    />,
                  ];
                  const finDeFila = i % 2 === 1 || i === amigosFiltrados.length - 1;
                  const filaInicio = i - (i % 2);
                  const elegidoEnEstaFila = amigosFiltrados.slice(filaInicio, i + 1).find((x) => x.friend_id === retandoA);
                  if (finDeFila && elegidoEnEstaFila) {
                    elementos.push(
                      <div key={`retar-${elegidoEnEstaFila.friend_id}`} className="col-span-2 rounded-xl border border-border bg-surface px-4 py-3">
                        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-texto-secundario">
                          {t("placaAmigo.retarA", { nombre: elegidoEnEstaFila.display_name ?? t("jugador") })}
                        </p>
                        <SelectorMundoDuelo
                          mundos={mundosDuelo}
                          requiereSubopcion
                          onElegirSubopcion={(mundo, opcion) => retar(elegidoEnEstaFila.friend_id, mundo, opcion)}
                        />
                      </div>
                    );
                  }
                  return elementos;
                })}
              </div>
            )}
          </>
        )}
      </section>

      {error && <p className="text-sm text-error">{error}</p>}
    </div>
  );
}

// Fase de pulido: vivía en Rankeds, pero retar por link no tiene nada
// que ver con el competitivo (ELO/matchmaking) — es un duelo casual con
// quien sea, ni siquiera hace falta que sea tu amigo.
//
// Generalizado a los 4 mundos (antes solo ofrecía las 4 operaciones de
// Numeria — "retar a un amigo" ya se había generalizado en una tanda
// anterior, pero este flujo de código es distinto, con su propia tabla
// duel_invites, y quedó afuera). Mismo SelectorMundoDuelo que ya usa
// "retar a un amigo" más arriba en este archivo, para elegir ciudad
// primero y luego operación/continente/categoría/modo según corresponda.
function InvitarPorLink() {
  const t = useTranslations("Social");
  const mundosDuelo = useMundosDuelo();
  const { nombreMundo, etiquetaOpcion } = useEtiquetasDuelo();
  const router = useRouter();
  const [seleccion, setSeleccion] = useState<{ mundo: MundoDuelo; opcion: string } | null>(null);
  const [estado, setEstado] = useState<"idle" | "generando" | "esperando" | "error">("idle");
  const [link, setLink] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const inviteIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (estado !== "esperando" || !inviteIdRef.current || !seleccion) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`invitacion:${inviteIdRef.current}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "duel_invites",
          filter: `id=eq.${inviteIdRef.current}`,
        },
        (payload) => {
          const fila = payload.new as { estado: string; duel_id: string | null };
          if (fila.estado === "usada" && fila.duel_id) {
            const operationType = seleccion.mundo === "numeria" ? (seleccion.opcion as ArithmeticProblemType) : null;
            router.push(hrefDuelo(seleccion.mundo, operationType, fila.duel_id, seleccion.opcion));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado]);

  async function generarLink() {
    if (!seleccion) return;
    setEstado("generando");
    const supabase = createClient();
    const { data, error } = await supabase.rpc("crear_invitacion_duelo", {
      p_mundo: seleccion.mundo,
      p_operation_type: seleccion.mundo === "numeria" ? seleccion.opcion : null,
      p_sub_tipo: seleccion.mundo === "numeria" ? null : seleccion.opcion,
    });
    if (error || !data) {
      setEstado("error");
      return;
    }
    inviteIdRef.current = data as string;
    setLink(`${window.location.origin}/duelo/invitacion/${data}`);
    setEstado("esperando");
  }

  async function cancelar() {
    if (inviteIdRef.current) {
      const supabase = createClient();
      await supabase.rpc("cancelar_invitacion_duelo", { p_invite_id: inviteIdRef.current });
    }
    inviteIdRef.current = null;
    setLink(null);
    setEstado("idle");
  }

  async function copiar() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Clipboard puede fallar por permisos del navegador — el link ya
      // está visible en pantalla para copiar a mano igual.
    }
  }

  if (estado === "esperando" && link) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-primario/30 bg-primario/5 px-6 py-10 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primario/30 border-t-primario" />
        <div>
          <p className="font-display text-lg font-bold text-foreground">{t("esperandoQueSeUnan")}</p>
          <p className="mt-1 text-xs text-texto-secundario">
            {seleccion ? `${nombreMundo(seleccion.mundo)} · ${etiquetaOpcion(seleccion.mundo, seleccion.opcion)}` : ""} · {t("noHaceFaltaQueSeaAmigo")}
          </p>
        </div>
        <div className="flex w-full max-w-sm items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2">
          <span className="flex-1 truncate font-mono text-xs text-texto-secundario">{link}</span>
          <button onClick={copiar} className="shrink-0 rounded-lg bg-primario px-3 py-1.5 text-xs font-semibold text-white">
            {copiado ? t("copiadoCheck") : t("copiar")}
          </button>
        </div>
        <button
          onClick={cancelar}
          className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-error/40 hover:text-error"
        >
          {t("cancelar")}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {estado === "error" && (
        <div className="rounded-xl border border-border bg-surface px-4 py-3 text-center text-sm text-texto-secundario">
          {t("noPudimosGenerarLink")}
        </div>
      )}
      <div className="flex flex-col gap-2 rounded-2xl border border-border bg-surface px-5 py-4">
        <p className="text-xs font-medium uppercase tracking-wide text-texto-secundario">{t("elegiCiudadYModo")}</p>
        <SelectorMundoDuelo
          mundos={mundosDuelo}
          requiereSubopcion
          subopcionesPorMundo={{ quimia: QUIMIA_MODOS_INVITACION }}
          onElegirSubopcion={(mundo, opcion) => setSeleccion({ mundo, opcion })}
        />
        {seleccion && (
          <p className="text-xs text-texto-secundario">
            {t("elegido")} <span className="font-medium text-foreground">{nombreMundo(seleccion.mundo)} · {etiquetaOpcion(seleccion.mundo, seleccion.opcion)}</span>
          </p>
        )}
      </div>
      <button
        onClick={generarLink}
        disabled={estado === "generando" || !seleccion}
        className="w-full rounded-2xl px-6 py-5 font-display text-lg font-semibold text-white shadow-lg disabled:opacity-60"
        style={{ background: "linear-gradient(120deg, var(--primario), var(--logro))" }}
      >
        {estado === "generando" ? t("generando") : t("generarLinkDeInvitacion")}
      </button>
      <p className="text-center text-xs text-texto-secundario">{t("compartiseloAQuienQuieras")}</p>
    </div>
  );
}

// Sección 10.2: distinto de InvitarPorLink de arriba (que es para un
// duelo puntual, con o sin cuenta amiga) — esto es un link de
// referido personal para gente que TODAVÍA no tiene cuenta en
// Prodigia: si se registran entrando por acá, quedan conectados como
// amigos automáticamente (conectar_por_invitacion, disparada desde
// RegistroForm.tsx o /auth/callback según si hace falta confirmar el
// email).
// Fix de seguridad (auditoría IDOR, ver 0133): el link usaba el user_id
// real, que no es secreto — buscar_usuarios() permite resolver
// nombre→id de cualquiera, así que cualquiera podía forzarle una
// amistad "aceptada" a un tercero sin su consentimiento. Ahora usa
// profiles.token_invitacion, un uuid random separado del id real y sin
// forma de derivarlo por búsqueda.
function InvitarAmigoSinCuenta() {
  const t = useTranslations("Social");
  const [link, setLink] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    let cancelado = false;
    async function cargar() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data: perfil } = await supabase.from("profiles").select("token_invitacion").eq("id", user.id).single();
      if (!cancelado && perfil?.token_invitacion) {
        setLink(`${window.location.origin}/registro?ref=${perfil.token_invitacion}`);
      }
    }
    cargar();
    return () => {
      cancelado = true;
    };
  }, []);

  async function copiar() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Clipboard puede fallar por permisos del navegador — el link ya
      // está visible en pantalla para copiar a mano igual.
    }
  }

  if (!link) return null;

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-border bg-surface px-5 py-4">
      <p className="text-sm text-texto-secundario">{t("quienSeRegistre")}</p>
      <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
        <span className="flex-1 truncate font-mono text-xs text-texto-secundario">{link}</span>
        <button onClick={copiar} className="shrink-0 rounded-lg bg-primario px-3 py-1.5 text-xs font-semibold text-white">
          {copiado ? t("copiadoCheck") : t("copiar")}
        </button>
      </div>
    </div>
  );
}
