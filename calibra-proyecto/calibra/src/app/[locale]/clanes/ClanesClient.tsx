"use client";

import IconoTrazo from "@/components/IconoTrazo";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "@/i18n/navigation";
import Boton from "@/components/Boton";
import Avatar from "@/components/Avatar";
import EstandarteClan from "@/components/clanes/EstandarteClan";
import EscenaCiudad from "@/components/clanes/EscenaCiudad";
import ChatDeClan from "@/components/clanes/ChatDeClan";
import SubirImagenClan from "@/components/clanes/SubirImagenClan";
import InvitarAAmigos from "@/components/clanes/InvitarAAmigos";
import CountdownSemanal from "@/components/CountdownSemanal";
import { estadoGuerra, textoCierreGuerra, type EstadoGuerra, type UltimaGuerra } from "@/lib/clanes/guerra";

type Rol = "fundador" | "guia" | "miembro";

const COSTO_CREAR_CLAN = 10000;

export interface MiClan {
  clan_id: string;
  nombre: string;
  tag: string | null;
  color_estandarte: string;
  descripcion: string;
  rol: Rol;
  cantidad_miembros: number;
  nivel_clan: number;
  guerras_ganadas: number;
  imagen_url: string | null;
  // Fase 7 (auditoría de estabilización, 2026-08-30): crudo, para
  // calcular el progreso al próximo nivel — nivel_clan por sí solo ya
  // viene calculado, no alcanza para armar una barra de progreso.
  xp_acumulado_historico: number;
}

export interface ClanRanking {
  clan_id: string;
  nombre: string;
  tag: string | null;
  color_estandarte: string;
  xp_semana: number;
  cantidad_miembros: number;
  nivel_clan: number;
}

export interface ClanBusqueda {
  id: string;
  nombre: string;
  tag: string | null;
  color_estandarte: string;
  descripcion: string;
  cantidad_miembros: number;
}

export interface Miembro {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  rol: Rol;
  chispas_semana: number;
  xp_aportado: number;
  unido_at: string;
}

export interface Mision {
  id: string;
  objetivo_cantidad: number;
  progreso_actual: number;
  recompensa_chispas: number;
  completada: boolean;
  semana_inicio: string;
  reclamada: boolean;
}

export interface RivalClan {
  clan_id: string;
  nombre: string;
  tag: string | null;
  color_estandarte: string;
  xp_semana: number;
  mi_xp_semana: number;
}

const COLORES_PRESET = ["#6C4CF1", "#0E9F6E", "#1E7A8C", "#C026D3", "#FF8A3D", "#3FB88B", "#FFC53D", "#FF6B6B"];

interface Props {
  miClanInicial: MiClan | null;
  miembrosIniciales: Miembro[];
  misionInicial: Mision | null;
  rankingInicial: ClanRanking[];
  ultimaGuerra: UltimaGuerra | null;
  miUserId: string;
  misChispas: number;
}

export default function ClanesClient({
  miClanInicial,
  miembrosIniciales,
  misionInicial,
  rankingInicial,
  ultimaGuerra,
  miUserId,
  misChispas,
}: Props) {
  const t = useTranslations("Clanes");
  const router = useRouter();
  const [reclamando, setReclamando] = useState(false);
  const [miClan, setMiClan] = useState(miClanInicial);
  const [miembros, setMiembros] = useState(miembrosIniciales);
  const [mision, setMision] = useState(misionInicial);
  const [ranking] = useState(rankingInicial);
  const [chispas, setChispas] = useState(misChispas);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function recargarMiClan() {
    const supabase = createClient();
    const { data } = await supabase.rpc("mi_clan");
    const fila = (data as MiClan[] | null)?.[0] ?? null;
    setMiClan(fila);
    if (fila) {
      await supabase.rpc("asegurar_mision_semanal", { p_clan_id: fila.clan_id });
      const [{ data: miembrosRows }, { data: misionRows }] = await Promise.all([
        supabase.rpc("miembros_de_clan", { p_clan_id: fila.clan_id }),
        supabase.rpc("mision_actual_de_clan", { p_clan_id: fila.clan_id }),
      ]);
      setMiembros((miembrosRows as Miembro[] | null) ?? []);
      setMision((misionRows as Mision[] | null)?.[0] ?? null);
    } else {
      setMiembros([]);
      setMision(null);
    }
    const { data: perfil } = await supabase.from("profiles").select("puntos_total").eq("id", miUserId).single();
    if (perfil) setChispas(perfil.puntos_total);
  }

  async function salirDelClan() {
    if (!confirm(t("confirmarSalir"))) return;
    setCargando(true);
    setError(null);
    const supabase = createClient();
    const { error: err } = await supabase.rpc("salir_del_clan");
    setCargando(false);
    if (err) {
      setError(err.message);
      return;
    }
    await recargarMiClan();
  }

  function onImagenSubida(url: string) {
    setMiClan((prev) => (prev ? { ...prev, imagen_url: url } : prev));
  }

  async function reclamarMision() {
    setError(null);
    setReclamando(true);
    const supabase = createClient();
    const { data, error: err } = await supabase.rpc("reclamar_mision_clan");
    setReclamando(false);
    if (err) {
      setError(err.message);
      return;
    }
    const fila = (data as { out_chispas: number; out_puntos_total: number }[] | null)?.[0];
    if (fila) setChispas(fila.out_puntos_total);
    setMision((prev) => (prev ? { ...prev, completada: true, reclamada: true } : prev));
    router.refresh();
  }

  async function cambiarRol(userId: string, nuevoRol: "guia" | "miembro") {
    setError(null);
    const supabase = createClient();
    const { error: err } = await supabase.rpc("cambiar_rol_miembro", { p_user_id: userId, p_nuevo_rol: nuevoRol });
    if (err) {
      setError(err.message);
      return;
    }
    if (miClan) {
      const { data } = await supabase.rpc("miembros_de_clan", { p_clan_id: miClan.clan_id });
      setMiembros((data as Miembro[] | null) ?? []);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 py-12 sm:px-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">{t("titulo")}</h1>
        <p className="mt-1 text-sm text-texto-secundario">{t("subtitulo")}</p>
      </div>

      {error && <p className="text-sm text-error">{error}</p>}

      {miClan ? (
        <MiClanView
          clan={miClan}
          miembros={miembros}
          mision={mision}
          guerra={estadoGuerra(ranking, miClan.clan_id)}
          ultimaGuerra={ultimaGuerra}
          miUserId={miUserId}
          onSalir={salirDelClan}
          onCambiarRol={cambiarRol}
          onReclamarMision={reclamarMision}
          reclamando={reclamando}
          onImagenSubida={onImagenSubida}
          cargando={cargando}
        />
      ) : (
        <SinClanView onUnido={recargarMiClan} onCreado={recargarMiClan} misChispas={chispas} />
      )}

      {/* Pedido en vivo (2026-09-15): esta tabla es el ranking semanal de
          TODOS los clanes, no la guerra 1v1 en sí (esa es `rival`, ver
          arriba, dentro de MiClanView) — pero mostrarla a alguien sin
          clan, bajo el título "Guerra de clanes", daba a entender que
          está participando de algo de lo que no es parte. Ahora solo se
          muestra si tienes clan. */}
      {miClan && (
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">{t("guerraSemana")}</h2>
            <CountdownSemanal className="mt-0.5" />
          </div>
          {ranking.length === 0 ? (
            <p className="rounded-xl border border-border bg-surface px-4 py-6 text-center text-sm text-texto-secundario">
              {t("rankingVacio")}
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {ranking.map((c, i) => (
                <div key={c.clan_id} className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
                  <span className="w-6 shrink-0 text-center font-mono text-sm font-bold text-texto-secundario">{i + 1}</span>
                  <EstandarteClan color={c.color_estandarte} nivel={c.nivel_clan} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {c.nombre} {c.tag && <span className="text-texto-secundario">[{c.tag}]</span>}
                    </p>
                    <p className="text-xs text-texto-secundario">{t("miembrosCantidad", { n: c.cantidad_miembros })}</p>
                  </div>
                  <span className="font-mono text-sm font-bold text-foreground">{t("expSemana", { n: c.xp_semana })}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function MiClanView({
  clan,
  miembros,
  mision,
  guerra,
  ultimaGuerra,
  miUserId,
  onSalir,
  onCambiarRol,
  onReclamarMision,
  reclamando,
  onImagenSubida,
  cargando,
}: {
  clan: MiClan;
  miembros: Miembro[];
  mision: Mision | null;
  guerra: EstadoGuerra;
  ultimaGuerra: UltimaGuerra | null;
  miUserId: string;
  onSalir: () => void;
  onCambiarRol: (userId: string, nuevoRol: "guia" | "miembro") => void;
  onReclamarMision: () => void;
  reclamando: boolean;
  onImagenSubida: (url: string) => void;
  cargando: boolean;
}) {
  const t = useTranslations("Clanes");
  const misionCumplida = !!mision && (mision.completada || mision.progreso_actual >= mision.objetivo_cantidad);
  const progresoPct = mision ? Math.min(100, Math.round((mision.progreso_actual / mision.objetivo_cantidad) * 100)) : 0;
  const soyFundador = clan.rol === "fundador";
  const puedoInvitar = clan.rol === "fundador" || clan.rol === "guia";

  // Fase 7 (auditoría de estabilización, 2026-08-30): "progreso de
  // nivel de clan invisible" — no había ningún lugar donde ver cuánto
  // faltaba para el próximo nivel. xp_requerido_nivel_clan() (0070) ya
  // existe y es la fuente real de la curva — se llama acá en vez de
  // reimplementar la fórmula en TS, mismo criterio que ya usa /perfil
  // para el nivel de cuenta (xp_requerido_nivel_cuenta).
  const [umbralesNivelClan, setUmbralesNivelClan] = useState<{ actual: number; siguiente: number } | null>(null);
  useEffect(() => {
    let cancelado = false;
    const supabase = createClient();
    Promise.all([
      supabase.rpc("xp_requerido_nivel_clan", { p_nivel: clan.nivel_clan }),
      supabase.rpc("xp_requerido_nivel_clan", { p_nivel: clan.nivel_clan + 1 }),
    ]).then(([{ data: actual }, { data: siguiente }]) => {
      if (!cancelado && typeof actual === "number" && typeof siguiente === "number") {
        setUmbralesNivelClan({ actual, siguiente });
      }
    });
    return () => {
      cancelado = true;
    };
  }, [clan.nivel_clan]);

  const progresoNivelClanPct = umbralesNivelClan
    ? Math.min(
        100,
        Math.max(
          0,
          Math.round(
            ((clan.xp_acumulado_historico - umbralesNivelClan.actual) / Math.max(1, umbralesNivelClan.siguiente - umbralesNivelClan.actual)) * 100
          )
        )
      )
    : 0;

  return (
    <section className="flex flex-col gap-5">
      <EscenaCiudad nivelClan={clan.nivel_clan} colorEstandarte={clan.color_estandarte} miembros={miembros} className="h-44 w-full" />

      <div className="flex items-center gap-4 rounded-2xl border-2 px-6 py-6" style={{ borderColor: `${clan.color_estandarte}55` }}>
        <EstandarteClan color={clan.color_estandarte} nivel={clan.nivel_clan} size={72} imagenUrl={clan.imagen_url} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-bold text-foreground">
            {clan.nombre} {clan.tag && <span className="text-texto-secundario">[{clan.tag}]</span>}
          </p>
          <p className="mt-1 text-sm text-texto-secundario">{clan.descripcion}</p>
          <p className="mt-1 text-xs text-texto-secundario">
            {t("nivelLabel", { nivel: clan.nivel_clan })} · {t("miembrosCantidad", { n: clan.cantidad_miembros })} ·{" "}
            {t("esRol", { rol: t(`roles.${clan.rol}`) })}
            {clan.guerras_ganadas > 0 && <> · <IconoTrazo nombre="corona" className="h-3.5 w-3.5 text-logro" /> {t("guerraGanada", { n: clan.guerras_ganadas })}</>}
          </p>
          {umbralesNivelClan && (
            <div className="mt-2.5 flex flex-col gap-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-foreground/10">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${progresoNivelClanPct}%`, background: clan.color_estandarte }}
                />
              </div>
              <span className="text-[10px] text-texto-secundario">
                {t("expParaNivel", {
                  n: Math.max(0, umbralesNivelClan.siguiente - clan.xp_acumulado_historico).toLocaleString(),
                  siguiente: clan.nivel_clan + 1,
                })}
              </span>
            </div>
          )}
          {soyFundador && (
            <div className="mt-2">
              <SubirImagenClan clanId={clan.clan_id} onSubida={onImagenSubida} />
            </div>
          )}
        </div>
      </div>

      <Link href="/clanes/mundo" className="w-fit text-xs font-semibold text-primario hover:underline">
        {t("verMundo")}
      </Link>

      {/* Guerra de clanes SIEMPRE visible (2026-10-29): antes solo aparecía con un
          clan justo por encima; si ibas primero o tu clan aún no sumaba Exp no se veía. */}
      <CartelGuerra clan={clan} guerra={guerra} ultimaGuerra={ultimaGuerra} />

      {mision && (
        <div className="flex flex-col gap-2 rounded-2xl border border-border bg-surface px-5 py-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">{t("misionTitulo")}</h3>
            <span className="text-xs text-texto-secundario">{t("misionRecompensa", { n: mision.recompensa_chispas })}</span>
          </div>
          <p className="text-xs text-texto-secundario">
            {t("misionDescripcion", { objetivo: mision.objetivo_cantidad, progreso: mision.progreso_actual })}
          </p>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-foreground/10">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${progresoPct}%`, background: misionCumplida ? "var(--correcto)" : clan.color_estandarte }}
            />
          </div>
          {misionCumplida && <p className="text-xs font-semibold text-correcto">{t("misionCumplida")}</p>}
          {misionCumplida && !mision.reclamada && (
            <Boton onClick={onReclamarMision} cargando={reclamando} className="w-fit">
              {t("misionReclamar", { n: mision.recompensa_chispas.toLocaleString() })}
            </Boton>
          )}
          {misionCumplida && mision.reclamada && (
            <p className="text-xs text-texto-secundario">{t("misionReclamada")}</p>
          )}
        </div>
      )}

      <ChatDeClan clanId={clan.clan_id} miUserId={miUserId} />

      {puedoInvitar && <InvitarAAmigos />}

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-foreground">{t("miembrosTitulo")}</h3>
        {miembros.map((m) => (
          <div key={m.user_id} className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-2.5">
            <Link href={`/perfil/${m.user_id}`} className="flex min-w-0 flex-1 items-center gap-3 hover:opacity-80">
              <Avatar url={m.avatar_url} nombre={m.display_name} size={32} />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                {m.display_name ?? t("jugadorDefault")}
                {m.rol !== "miembro" && (
                  <span className={`ml-1.5 text-xs ${m.rol === "fundador" ? "text-logro" : "text-primario"}`}>
                    {m.rol === "fundador" ? t("fundadorBadge") : t("guiaBadge")}
                  </span>
                )}
              </span>
            </Link>
            <span className="shrink-0 font-mono text-xs text-texto-secundario" title={t("aporteHistoricoTitle")}>
              {t("expAportada", { n: m.xp_aportado })}
            </span>
            {soyFundador && m.user_id !== miUserId && (
              <button
                onClick={() => onCambiarRol(m.user_id, m.rol === "guia" ? "miembro" : "guia")}
                className="shrink-0 rounded-lg border border-border px-2 py-1 text-[10px] font-medium text-texto-secundario hover:text-foreground"
              >
                {m.rol === "guia" ? t("bajarAMiembro") : t("nombrarGuia")}
              </button>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={onSalir}
        disabled={cargando}
        className="w-fit text-xs font-medium text-texto-secundario hover:text-error disabled:opacity-50"
      >
        {t("salirDelClan")}
      </button>
    </section>
  );
}

function SinClanView({
  onUnido,
  onCreado,
  misChispas,
}: {
  onUnido: () => void;
  onCreado: () => void;
  misChispas: number;
}) {
  const t = useTranslations("Clanes");
  const [consulta, setConsulta] = useState("");
  const [resultados, setResultados] = useState<ClanBusqueda[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [uniendoId, setUniendoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [crearAbierto, setCrearAbierto] = useState(false);

  const [nombre, setNombre] = useState("");
  const [tag, setTag] = useState("");
  const [color, setColor] = useState(COLORES_PRESET[0]);
  const [descripcion, setDescripcion] = useState("");
  const [creando, setCreando] = useState(false);

  async function buscar(q: string) {
    setConsulta(q);
    setBuscando(true);
    const supabase = createClient();
    const { data } = await supabase.rpc("buscar_clanes", { p_query: q });
    setBuscando(false);
    setResultados((data as ClanBusqueda[] | null) ?? []);
  }

  async function unirse(id: string) {
    setUniendoId(id);
    setError(null);
    const supabase = createClient();
    const { error: err } = await supabase.rpc("unirse_a_clan", { p_clan_id: id });
    setUniendoId(null);
    if (err) {
      setError(err.message);
      return;
    }
    onUnido();
  }

  async function crear() {
    if (nombre.trim().length < 3) {
      setError(t("sinClan.errorNombreCorto"));
      return;
    }
    if (misChispas < COSTO_CREAR_CLAN) {
      setError(t("sinClan.errorFaltanChispas", { costo: COSTO_CREAR_CLAN, tienes: misChispas }));
      return;
    }
    setCreando(true);
    setError(null);
    const supabase = createClient();
    const { error: err } = await supabase.rpc("crear_clan", {
      p_nombre: nombre,
      p_tag: tag,
      p_color: color,
      p_descripcion: descripcion,
    });
    setCreando(false);
    if (err) {
      setError(err.message);
      return;
    }
    onCreado();
  }

  return (
    <section className="flex flex-col gap-4">
      <Link href="/clanes/mundo" className="w-fit text-xs font-semibold text-primario hover:underline">
        {t("verMundo")}
      </Link>
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold text-foreground">{t("sinClan.buscarTitulo")}</p>
        <input
          value={consulta}
          onChange={(e) => buscar(e.target.value)}
          placeholder={t("sinClan.buscarPlaceholder")}
          className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground outline-none focus:border-primario"
        />
        {error && <p className="text-sm text-error">{error}</p>}
        {buscando && <p className="text-xs text-texto-secundario">{t("sinClan.buscando")}</p>}
        {!buscando && consulta.trim().length > 0 && resultados.length === 0 && (
          <p className="text-xs text-texto-secundario">{t("sinClan.sinResultados")}</p>
        )}
        {resultados.map((c) => (
          <div key={c.id} className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
            <EstandarteClan color={c.color_estandarte} nivel={1} size={32} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {c.nombre} {c.tag && <span className="text-texto-secundario">[{c.tag}]</span>}
              </p>
              <p className="truncate text-xs text-texto-secundario">
                {t("miembrosCantidad", { n: c.cantidad_miembros })} · {c.descripcion}
              </p>
            </div>
            <Boton onClick={() => unirse(c.id)} cargando={uniendoId === c.id} className="shrink-0 px-4 py-2 text-xs">
              {t("sinClan.unirme")}
            </Boton>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-surface">
        <button
          onClick={() => setCrearAbierto((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-4 text-left"
        >
          <span className="text-sm font-semibold text-foreground">
            {t("sinClan.crearClanTitulo")}{" "}
            <span className="font-normal text-texto-secundario">{t("sinClan.costoChispas", { n: COSTO_CREAR_CLAN })}</span>
          </span>
          <span className="text-texto-secundario">{crearAbierto ? "−" : "+"}</span>
        </button>
        {crearAbierto && (
          <div className="flex flex-col gap-3 border-t border-border px-5 py-5">
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder={t("sinClan.nombrePlaceholder")}
              className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primario"
            />
            <input
              value={tag}
              onChange={(e) => setTag(e.target.value.toUpperCase().slice(0, 5))}
              placeholder={t("sinClan.tagPlaceholder")}
              className="w-40 rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primario"
            />
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder={t("sinClan.descripcionPlaceholder")}
              rows={2}
              className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primario"
            />
            <div className="flex items-center gap-2">
              {COLORES_PRESET.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="h-8 w-8 rounded-full transition-transform"
                  style={{
                    background: c,
                    transform: color === c ? "scale(1.1)" : undefined,
                    boxShadow: color === c ? `0 0 0 2px var(--surface), 0 0 0 4px ${c}` : undefined,
                  }}
                  aria-label={t("sinClan.elegirColor", { color: c })}
                />
              ))}
            </div>
            <p className="text-xs text-texto-secundario">
              {t("sinClan.tienesChispas", { n: misChispas })}{" "}
              {misChispas < COSTO_CREAR_CLAN && t("sinClan.noAlcanza")}
            </p>
            <Boton onClick={crear} cargando={creando} disabled={misChispas < COSTO_CREAR_CLAN} className="w-fit">
              {t("sinClan.crearClanBoton")}
            </Boton>
          </div>
        )}
      </div>
    </section>
  );
}

// El color de cada clan como tubo de neón: centro claro y halo de su color, legible
// aunque el estandarte sea oscuro.
function textoTubo(c: string) {
  return { color: `color-mix(in oklab, ${c} 55%, #ffffff)`, textShadow: `0 0 8px ${c}` };
}
function barraTubo(c: string) {
  return { background: `linear-gradient(180deg, color-mix(in oklab, ${c} 45%, #ffffff), ${c})`, boxShadow: `0 0 10px ${c}, 0 0 2px ${c}` };
}

function CartelGuerra({ clan, guerra, ultimaGuerra }: { clan: MiClan; guerra: EstadoGuerra; ultimaGuerra: UltimaGuerra | null }) {
  const t = useTranslations("Clanes.guerra");
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  const rival = guerra.rival;
  const nombreRival = rival ? (rival.tag ? `[${rival.tag}]` : rival.nombre) : "";
  const total = rival ? guerra.miXp + rival.xp_semana : 0;
  const miPct = total > 0 ? Math.max(5, Math.min(95, Math.round((guerra.miXp / total) * 100))) : 50;
  const n = (x: number) => x.toLocaleString();
  const frase =
    guerra.situacion === "persigue"
      ? t("persigue", { puesto: guerra.puesto, total: guerra.total, n: n(guerra.diferencia), rival: nombreRival })
      : guerra.situacion === "lidera"
        ? t("lidera", { total: guerra.total, n: n(guerra.diferencia), rival: nombreRival })
        : guerra.situacion === "solo"
          ? t("solo")
          : rival
            ? t("sinExp", { rival: nombreRival, n: n(rival.xp_semana) })
            : t("sinExpVacio");
  const vaGanando = guerra.situacion === "lidera" || guerra.situacion === "solo";
  return (
    <div
      className="flex flex-col gap-3 rounded-2xl border bg-[#0B0E1A] px-5 py-4"
      style={{
        borderColor: vaGanando ? "var(--logro, #FFB627)" : `${clan.color_estandarte}88`,
        boxShadow: `0 0 20px -10px ${vaGanando ? "var(--logro, #FFB627)" : clan.color_estandarte}`,
      }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-sm font-bold uppercase tracking-wide text-foreground">{t("titulo")}</h3>
        <span className="font-mono text-xs text-texto-secundario">{t("cierra", { tiempo: textoCierreGuerra(guerra.cierraMs, ahora) })}</span>
      </div>
      {rival && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3 text-sm font-bold">
            <span className="font-mono" style={textoTubo(clan.color_estandarte)}>
              {clan.tag ? `[${clan.tag}]` : clan.nombre} {n(guerra.miXp)}
            </span>
            <span className="text-xs font-semibold uppercase text-texto-secundario">vs</span>
            <span className="truncate font-mono" style={textoTubo(rival.color_estandarte)}>
              {n(rival.xp_semana)} {nombreRival}
            </span>
          </div>
          {/* Dos tubos de neón, uno por clan, que se encuentran en una chispa (imagen parte 9). */}
          <div className="relative flex h-2.5 w-full items-center gap-1 py-px">
            <div className="h-full rounded-full transition-all" style={{ width: `${miPct}%`, ...barraTubo(clan.color_estandarte) }} />
            <div className="h-full flex-1 rounded-full" style={barraTubo(rival.color_estandarte)} />
            <span className="pointer-events-none absolute top-1/2 h-3.5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_8px_2px_rgba(255,255,255,0.7)] transition-all" style={{ left: `${miPct}%` }} />
          </div>
        </div>
      )}
      <p className="text-sm text-foreground">{frase}</p>
      <p className="text-xs text-texto-secundario">{t("como")}</p>
      {ultimaGuerra && (
        <p className={`text-xs font-semibold ${ultimaGuerra.clan_id === clan.clan_id ? "text-logro" : "text-texto-secundario"}`}>
          {ultimaGuerra.clan_id === clan.clan_id
            ? t("ganoTuClan", { n: n(Number(ultimaGuerra.xp_semana)) })
            : t("ganoOtro", { clan: ultimaGuerra.tag ? `${ultimaGuerra.nombre} [${ultimaGuerra.tag}]` : ultimaGuerra.nombre, n: n(Number(ultimaGuerra.xp_semana)) })}
        </p>
      )}
    </div>
  );
}
