import json, os, random, sys

RAIZ = sys.argv[1]
P = os.path.join(RAIZ, "project")
os.makedirs(P, exist_ok=True)

CIUDADES = [
    ("numeria", "Numeria", "Cálculo mental", "#9B85FF", "÷"),
    ("enigmia", "Enigmia", "Lógica", "#2FD89B", "?"),
    ("geografia", "Geografía", "Países y mapas", "#3FC1D6", "◎"),
    ("quimia", "Quimia", "Química", "#E36BF2", "⚛"),
    ("anatomia", "Anatomía", "Cuerpo humano", "#E0607E", "♥"),
    ("melodia", "Melodía", "Música", "#F2C14E", "♪"),
    ("trigonometria", "Trigonometría", "Ángulos", "#A8E84A", "θ"),
    ("historia", "Historia", "El pasado", "#E08A5C", "Ⅻ"),
    ("calculia", "Calculia", "Cálculo", "#8A83FF", "∫"),
    ("circuitia", "Circuitia", "Electricidad", "#FFC247", "Ω"),
    ("estadistica", "Estadística", "Datos", "#2DD4BF", "σ"),
    ("naipia", "Naipia", "Memoria de cartas", "#F25C5C", "♠"),
    ("codia", "Codia", "Programación", "#4FE0F5", "&lt;/&gt;"),
    ("dinamia", "Dinamia", "Física", "#60A5FA", "⇀"),
    ("vitalia", "Vitalia", "Biología", "#4ADE80", "✿"),
]
MIAS = {"numeria": 14, "naipia": 6, "geografia": 9, "codia": 3}

FUENTES = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;family=JetBrains+Mono:wght@500;700&amp;family=Space+Grotesk:wght@500;600;700&amp;display=swap" rel="stylesheet">'

CSS = """body{margin:0}
a{color:#B9A8FF}a:hover{color:#fff}
.neon{color:color-mix(in oklab,var(--n) 22%,#fff);text-shadow:0 0 1px #fff,0 0 4px var(--n),0 0 11px var(--n),0 0 24px var(--n),0 0 52px color-mix(in oklab,var(--n) 55%,transparent)}
.apagado{color:color-mix(in oklab,var(--n) 20%,#1c2236)}
.tubo{filter:drop-shadow(0 0 3px var(--n)) drop-shadow(0 0 9px var(--n))}
.borde-tubo{border:2px solid color-mix(in oklab,var(--n) 35%,#fff);box-shadow:0 0 4px var(--n),0 0 14px color-mix(in oklab,var(--n) 70%,transparent),inset 0 0 10px color-mix(in oklab,var(--n) 35%,transparent)}
.luz{background:color-mix(in oklab,var(--n) 30%,#fff);box-shadow:0 0 3px var(--n),0 0 10px var(--n),0 0 22px color-mix(in oklab,var(--n) 50%,transparent)}
@keyframes encender{0%{opacity:.15}12%{opacity:1}16%{opacity:.15}34%{opacity:1}38%{opacity:.15}60%,100%{opacity:1}}
.enciende{animation:encender 1.1s steps(1,end) both}"""

NOCHE = "#090C14"; HONDO = "#05070D"; PLACA = "#12172A"; PLACA2 = "#171D34"; BORDE = "#232B47"
TEXTO = "#F4F6FB"; TEXTO2 = "#8892B0"; MORADO = "#6C4CF1"; LABIO = "#4A31B8"; NEON = "#9B85FF"; CLARO = "#B9A8FF"
LOGRO = "#FFB627"; CORRECTO = "#3DDC97"; ERROR = "#FF5D5D"; RACHA = "#FF8A3D"
SG = "font-family: 'Space Grotesk', sans-serif"; MONO = "font-family: 'JetBrains Mono', monospace"


def pagina(titulo, w, h, cuerpo, fluido=False):
    return f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>{titulo}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FUENTES}
<style>
{CSS}
</style>
</helmet>
{cuerpo}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
  renderVals() {{
    return {{}};
  }}
}}
</script>
</body>
</html>
"""


def letrero(texto, color, tam, semilla=7, falla=None, base=300):
    rnd = random.Random(semilla)
    orden = list(range(len(texto)))
    rnd.shuffle(orden)
    partes = []
    for i, l in enumerate(texto):
        if l == " ":
            partes.append(" ")
            continue
        partes.append(f'<span class="neon enciende" style="--n: {color}; animation-delay: {base + orden[i] * 70}ms">{l}</span>')
    return f'<span role="img" aria-label="{texto}" style="{SG}; font-weight: 700; font-size: {tam}; line-height: 1.02; letter-spacing: -1px">{"".join(partes)}</span>'


def horizonte(ancho, alto, encendidas, semilla=23, letreros=True, idf="b"):
    rnd = random.Random(semilla)
    n = len(CIUDADES)
    paso = ancho / n
    calle = 18
    out = [f'<svg aria-hidden="true" viewBox="0 0 {ancho} {alto + calle}" preserveAspectRatio="xMidYMax slice" style="display: block; width: 100%; height: 100%">',
           f'<defs><filter id="v{idf}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.1" result="x"></feGaussianBlur><feMerge><feMergeNode in="x"></feMergeNode><feMergeNode in="SourceGraphic"></feMergeNode></feMerge></filter>'
           f'<filter id="l{idf}" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.4" result="y"></feGaussianBlur><feMerge><feMergeNode in="y"></feMergeNode><feMergeNode in="SourceGraphic"></feMergeNode></feMerge></filter></defs>']
    for k, (slug, nombre, _t, color, glifo) in enumerate(CIUDADES):
        luz = slug in encendidas
        w = paso - 3 - rnd.randint(0, 5)
        x = k * paso + rnd.randint(0, 2)
        cartel = letreros and luz and k % 2 == 0
        h = int(alto * ((0.45 + rnd.random() * 0.15) if cartel else (0.42 + rnd.random() * 0.45)))
        out.append(f'<rect x="{x:.0f}" y="{alto - h}" width="{w:.0f}" height="{h}" fill="{"#111731" if k % 2 else "#0D1228"}"></rect>')
        ventanas = []
        vy = alto - h + 7
        while vy < alto - 6:
            vx = x + 4
            while vx < x + w - 5:
                if rnd.random() < 0.42:
                    ventanas.append((vx, vy))
                vx += 7
            vy += 9
        if luz:
            out.append(f'<g filter="url(#v{idf})">' + "".join(f'<rect x="{a:.0f}" y="{b}" width="3" height="4" fill="{color}"></rect>' for a, b in ventanas) + "</g>")
        else:
            out.append("<g>" + "".join(f'<rect x="{a:.0f}" y="{b}" width="3" height="4" fill="#1B2138"></rect>' for a, b in ventanas[::2]) + "</g>")
        if cartel:
            cx = x + w / 2
            g = glifo.replace("&lt;/&gt;", "&lt;/&gt;")
            out.append(f'<line x1="{cx - 6:.0f}" y1="{alto - h}" x2="{cx - 6:.0f}" y2="{alto - h - 5}" stroke="#2A3150"></line><line x1="{cx + 6:.0f}" y1="{alto - h}" x2="{cx + 6:.0f}" y2="{alto - h - 5}" stroke="#2A3150"></line>')
            out.append(f'<text x="{cx:.0f}" y="{alto - h - 7}" text-anchor="middle" font-size="18" font-weight="700" fill="color-mix(in oklab, {color} 35%, #ffffff)" stroke="{color}" stroke-width="0.4" filter="url(#l{idf})" style="{SG}">{g}</text>')
    out.append(f'<rect x="0" y="{alto}" width="{ancho}" height="{calle}" fill="#070A13"></rect></svg>')
    return "".join(out)


def estrellas(n=22, semilla=91):
    rnd = random.Random(semilla)
    pts = "".join(f'<circle cx="{rnd.random() * 100:.1f}%" cy="{rnd.random() * 60:.1f}%" r="{1.5 if rnd.random() < 0.2 else 1}" fill="#C9D2F0" opacity="{0.25 + rnd.random() * 0.5:.2f}"></circle>' for _ in range(n))
    return f'<svg aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none">{pts}</svg>'


def boton(texto, href="#", color=MORADO, labio=LABIO, alto=52, ancho=None, tam=17):
    w = f"width: {ancho}; " if ancho else "padding: 0 28px; "
    return f'<a href="{href}" style="display: inline-flex; align-items: center; justify-content: center; {w}height: {alto}px; box-sizing: border-box; border-radius: 16px; background: {color}; border-bottom: 5px solid {labio}; color: #fff; {SG}; font-weight: 600; font-size: {tam}px; text-decoration: none">{texto}</a>'


def boton2(texto, href="#", alto=52):
    return f'<a href="{href}" style="display: inline-flex; align-items: center; justify-content: center; padding: 0 26px; height: {alto}px; box-sizing: border-box; border-radius: 16px; border: 1.5px solid {BORDE}; background: {PLACA}; color: {TEXTO}; {SG}; font-weight: 600; font-size: 17px; text-decoration: none">{texto}</a>'


def placa(contenido, extra="", pad="18px", radio=20):
    return f'<div style="background: {PLACA}; border: 1px solid {BORDE}; border-radius: {radio}px; padding: {pad}; box-sizing: border-box; {extra}">{contenido}</div>'


LLAMA = lambda c=RACHA: f'<svg class="tubo" aria-hidden="true" width="14" height="16" viewBox="0 0 14 16" style="--n: {c}"><path d="M7 1c1 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z" fill="none" stroke="#FFE3CF" stroke-width="1.6" stroke-linejoin="round"></path></svg>'
RAYO = f'<svg aria-hidden="true" width="12" height="16" viewBox="0 0 12 16"><path d="M7 1L1 9h4l-1 6 6-8H6z" fill="{LOGRO}"></path></svg>'


def chips():
    c = f"display: flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: 999px; background: {PLACA}; border: 1px solid {BORDE}"
    return f'<div style="display: flex; gap: 8px"><div style="{c}">{LLAMA()}<span style="{MONO}; font-weight: 700; font-size: 13px; color: {TEXTO}">12</span></div><div style="{c}">{RAYO}<span style="{MONO}; font-weight: 700; font-size: 13px; color: {TEXTO}">4.820</span></div></div>'


def avatar(t=40):
    return f'<div style="width: {t}px; height: {t}px; border-radius: 50%; border: 2px solid {NEON}; background: #1A1530; display: flex; align-items: center; justify-content: center; {SG}; font-weight: 700; font-size: 16px; color: {TEXTO}">M</div>'


def barra(pct, color=NEON, alto=8):
    return f'<div style="height: {alto}px; border-radius: 999px; background: #0D1120; border: 1px solid {BORDE}; position: relative"><div class="luz" style="--n: {color}; position: absolute; left: 1px; top: 1px; bottom: 1px; width: {pct}%; border-radius: 999px"></div></div>'


def anillo(t, frac, color=LOGRO, grosor=3):
    r = t / 2 - 6
    import math
    circ = 2 * math.pi * r
    return (f'<svg aria-hidden="true" width="{t}" height="{t}" viewBox="0 0 {t} {t}"><circle cx="{t/2}" cy="{t/2}" r="{r:.1f}" fill="none" stroke="#1B2133" stroke-width="7"></circle>'
            f'<circle class="tubo" cx="{t/2}" cy="{t/2}" r="{r:.1f}" fill="none" stroke="color-mix(in oklab, {color} 25%, #fff)" stroke-width="{grosor}" stroke-linecap="round" stroke-dasharray="{circ*frac:.1f} {circ:.1f}" transform="rotate(-90 {t/2} {t/2})" style="--n: {color}"></circle></svg>')


# ---------- Main: la definición ----------
def main():
    reglas = [
        ("Encendido quiere decir tuyo", "Lo que tienes, lo que avanzaste y la pestaña donde estás brillan. Lo que te falta es tubo de vidrio apagado: se ve, pero no brilla."),
        ("Núcleo blanco, color en el halo", "Un tubo real es casi blanco por dentro y el color sale alrededor. El texto encendido nunca es color sobre color, por eso se lee."),
        ("Una luz por bloque", "Cada tarjeta enciende una sola cosa: el letrero de la ciudad, la barra o el número que ganaste. Si todo brilla, nada brilla."),
        ("Se enciende una vez y se queda", "Las letras prenden en desorden en un segundo y quedan quietas. Una letra puede fallar a ratos, nunca más de 3 destellos por segundo."),
        ("La noche es lisa", "Fondo plano, estrellas quietas y la ciudad dibujada. Sin degradés, auroras, manchas borrosas ni vidrio esmerilado."),
        ("Los botones no son neón", "Los botones conservan su volumen (cara del color de la ciudad y labio más oscuro). El problema de la partida va en blanco."),
    ]
    tarjetas = "".join(
        placa(f'<div style="display: flex; flex-direction: column; gap: 8px"><span style="{SG}; font-weight: 700; font-size: 20px; color: {TEXTO}">{t}</span><span style="font-size: 15px; line-height: 1.5; color: {TEXTO2}">{d}</span></div>')
        for t, d in reglas)
    fondos = [("Noche", NOCHE, "fondo de todo"), ("Noche honda", HONDO, "barras y calle"), ("Placa", PLACA, "tarjetas"), ("Placa 2", PLACA2, "tarjeta encima"), ("Borde", BORDE, "bordes"), ("Texto", TEXTO, "texto"), ("Texto 2", TEXTO2, "texto secundario")]
    estados = [("Primario", MORADO, "botón principal"), ("Neón primario", NEON, "halo de marca"), ("Logro", LOGRO, "Chispas, premios"), ("Correcto", CORRECTO, "acierto"), ("Error", ERROR, "fallo"), ("Racha", RACHA, "racha")]

    def muestra(nombre, hexa, uso):
        return f'<div style="display: flex; align-items: center; gap: 10px"><span style="width: 36px; height: 36px; border-radius: 10px; background: {hexa}; border: 1px solid #2E3756; flex-shrink: 0"></span><span style="display: flex; flex-direction: column"><span style="font-size: 14px; font-weight: 600; color: {TEXTO}">{nombre}</span><span style="{MONO}; font-size: 12px; color: {TEXTO2}">{hexa} · {uso}</span></span></div>'

    ciudades = "".join(
        f'<div style="display: flex; flex-direction: column; align-items: center; gap: 6px; width: 76px"><span class="neon" style="--n: {c}; {SG}; font-weight: 600; font-size: 30px; line-height: 1">{g}</span><span style="font-size: 12px; color: {TEXTO2}">{n}</span><span style="{MONO}; font-size: 10.5px; color: #6C7594">{c}</span></div>'
        for s, n, _t, c, g in CIUDADES)
    cuerpo = f'''<div style="width: 1440px; height: 1240px; box-sizing: border-box; background: {NOCHE}; color: {TEXTO}; font-family: Inter, system-ui, sans-serif; position: relative; overflow: hidden; padding: 64px 72px; display: flex; flex-direction: column; gap: 40px">
  {estrellas(30)}
  <div style="position: relative; display: flex; justify-content: space-between; align-items: flex-end; gap: 40px">
    <div style="display: flex; flex-direction: column; gap: 14px; max-width: 760px">
      {letrero("Noche de Prodigia", NEON, "76px", semilla=5)}
      <p style="margin: 0; font-size: 19px; line-height: 1.5; color: {TEXTO2}">La estética de Prodigia en la web y en la app. Sale de la portada: una ciudad de noche donde cada mundo es un edificio y <span style="color: {TEXTO}">lo tuyo está encendido</span>.</p>
    </div>
    <div style="display: flex; gap: 14px; align-items: center">{boton("Jugar")}{boton2("Ya tengo cuenta")}</div>
  </div>
  <div style="position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px">{tarjetas}</div>
  <div style="position: relative; display: grid; grid-template-columns: 1fr 1fr 1.25fr; gap: 16px">
    {placa(f'<div style="display: flex; flex-direction: column; gap: 14px"><span style="{SG}; font-weight: 700; font-size: 18px">La noche</span>' + "".join(muestra(*f) for f in fondos) + '</div>')}
    {placa(f'<div style="display: flex; flex-direction: column; gap: 14px"><span style="{SG}; font-weight: 700; font-size: 18px">Estados</span>' + "".join(muestra(*f) for f in estados) + f'<span style="font-size: 13px; line-height: 1.5; color: {TEXTO2}">Tubo apagado: el neón de la ciudad al 20 % sobre #1C2236.</span></div>')}
    {placa(f"""<div style="display: flex; flex-direction: column; gap: 18px"><span style="{SG}; font-weight: 700; font-size: 18px">Letra</span>
      <div style="display: flex; flex-direction: column; gap: 4px"><span style="{SG}; font-weight: 700; font-size: 40px; line-height: 1.05; letter-spacing: -1px">Space Grotesk</span><span style="font-size: 13px; color: {TEXTO2}">Títulos, letreros y botones · 600 y 700</span></div>
      <div style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 20px; font-weight: 500">Inter para leer y explicar</span><span style="font-size: 13px; color: {TEXTO2}">Cuerpo y etiquetas · 400 a 700, nunca menos de 12 px</span></div>
      <div style="display: flex; flex-direction: column; gap: 4px"><span style="{MONO}; font-weight: 700; font-size: 24px">4.820 · 0:42 · 9/10</span><span style="font-size: 13px; color: {TEXTO2}">JetBrains Mono para números, tiempos y marcadores</span></div>
      <div style="display: flex; gap: 22px; align-items: center"><span style="font-size: 13px; color: {TEXTO2}">Radios</span><span style="{MONO}; font-size: 13px">chip 12 · botón 16 · tarjeta 20 · partida 28</span></div></div>""")}
  </div>
  <div style="position: relative">{placa(f'<div style="display: flex; flex-direction: column; gap: 18px"><div style="display: flex; justify-content: space-between; align-items: baseline"><span style="{SG}; font-weight: 700; font-size: 18px">Cada ciudad, su neón</span><span style="font-size: 13px; color: {TEXTO2}">El halo es el neón de tema.ts; el núcleo, ese color mezclado con blanco</span></div><div style="display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px">{ciudades}</div></div>')}</div>
</div>'''
    return pagina("Noche de Prodigia", 1440, 1240, cuerpo)


# ---------- Web ----------
def nav_web(activa=None, sesion=False):
    if sesion:
        items = ["Inicio", "Ciudades", "Competir", "Social", "Tienda"]
        links = "".join(
            (f'<a href="#" class="neon" style="--n: {NEON}; font-weight: 600; font-size: 15px; text-decoration: none">{i}</a>' if i == activa else f'<a href="#" style="color: {TEXTO2}; font-weight: 500; font-size: 15px; text-decoration: none">{i}</a>')
            for i in items)
        derecha = f'<div style="display: flex; gap: 14px; align-items: center">{chips()}{avatar(38)}</div>'
    else:
        links = "".join(f'<a href="#" style="color: {TEXTO2}; font-weight: 500; font-size: 15px; text-decoration: none">{i}</a>' for i in ["Ciudades", "Cómo funciona", "Precios", "Colegios"])
        derecha = f'<a href="#" style="color: {CLARO}; font-weight: 600; font-size: 15px; text-decoration: none">Iniciar sesión</a>'
    marca = f'<span style="{SG}; font-weight: 700; font-size: 22px; color: {TEXTO}">Prodigia</span>'
    return f'<header style="position: relative; display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 18px 0; border-bottom: 1px solid #161B2B; flex-wrap: wrap">{marca}<nav aria-label="Principal" style="display: flex; gap: 28px; flex-wrap: wrap">{links}</nav>{derecha}</header>'


def contenedor(html, pad="0 48px"):
    return f'<div style="max-width: 1240px; margin: 0 auto; padding: {pad}; box-sizing: border-box; position: relative">{html}</div>'


def web_portada():
    import math
    rueda = []
    R = 190
    for i, (s, n, t, c, g) in enumerate(CIUDADES):
        a = -math.pi / 2 + i * 2 * math.pi / 15
        x = 230 + R * math.cos(a) - 28
        y = 230 + R * math.sin(a) - 28
        activa = s == "quimia"
        estilo = (f'class="borde-tubo" style="--n: {c}; position: absolute; left: {x:.0f}px; top: {y:.0f}px; width: 56px; height: 56px; border-radius: 14px; background: #0D1120; display: flex; align-items: center; justify-content: center"'
                  if activa else
                  f'style="position: absolute; left: {x:.0f}px; top: {y:.0f}px; width: 56px; height: 56px; border-radius: 14px; background: {PLACA}; border: 1px solid {BORDE}; display: flex; align-items: center; justify-content: center"')
        glifo = f'<span class="{"neon" if activa else "apagado"}" style="--n: {c}; {SG}; font-weight: 600; font-size: {20 if len(g) > 2 else 26}px">{g}</span>'
        rueda.append(f'<div {estilo}>{glifo}</div>')
    centro = f'<div style="position: absolute; left: 130px; top: 165px; width: 200px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center">{letrero("Quimia", "#E36BF2", "34px", semilla=3, base=900)}<span style="font-size: 14px; line-height: 1.45; color: {TEXTO2}">Elementos, fórmulas y la tabla periódica.</span></div>'
    hero = f'''<div style="display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); gap: 40px; align-items: center; padding: 56px 0 24px">
  <div style="display: flex; flex-direction: column; gap: 22px">
    <h1 style="margin: 0; {SG}; font-weight: 700; font-size: 76px; line-height: 1.02; letter-spacing: -2px; color: {TEXTO}">Entrena tu cabeza<span style="display: block; margin-top: 6px">{letrero("en 60 segundos", NEON, "76px", semilla=4, base=500)}</span></h1>
    <p style="margin: 0; max-width: 520px; font-size: 19px; line-height: 1.55; color: {TEXTO2}">Quince ciudades para practicar de verdad. Partidas cortas, duelos en vivo y una dificultad que se ajusta a ti.</p>
    <div style="display: flex; gap: 14px; flex-wrap: wrap">{boton("Jugar ahora")}{boton2("Ya tengo cuenta")}</div>
    <span style="{MONO}; font-size: 13px; color: #6C7594">Gratis · sin registrarte · También en Android</span>
  </div>
  <div style="position: relative; width: 460px; height: 460px; justify-self: center"><div style="position: absolute; inset: 40px; border-radius: 50%; border: 1px dashed #1E2540"></div>{"".join(rueda)}{centro}</div>
</div>'''
    cifras = "".join(
        f'<div style="display: flex; flex-direction: column; gap: 4px"><span style="{MONO}; font-weight: 700; font-size: 32px; color: {TEXTO}">{a}</span><span style="font-size: 14px; color: {TEXTO2}">{b}</span></div>'
        for a, b in [("15", "ciudades para estudiar"), ("60", "segundos por partida"), ("1 vs 1", "duelos y rankeds en vivo"), ("2", "web y Android, la misma cuenta")])
    cuerpo = f'''<div style="min-height: 1000px; background: {NOCHE}; color: {TEXTO}; font-family: Inter, system-ui, sans-serif; position: relative; overflow: hidden; display: flex; flex-direction: column">
  {estrellas(26)}
  {contenedor(nav_web() + hero)}
  <div style="height: 170px; position: relative">{horizonte(1440, 150, {s for s, *_ in CIUDADES}, idf="p")}</div>
  <div style="background: {HONDO}; border-top: 1px solid #141A2B; flex: 1">{contenedor(f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; padding: 40px 0">{cifras}</div>')}</div>
</div>'''
    return pagina("Web · Portada", 1440, 1000, cuerpo)


def web_inicio():
    mundos = []
    for s, n, t, c, g in CIUDADES[:10]:
        mia = s in MIAS
        if mia:
            mundos.append(placa(f'<div style="display: flex; flex-direction: column; gap: 10px"><span class="neon" style="--n: {c}; {SG}; font-weight: 600; font-size: 30px; line-height: 1">{g}</span><span style="{SG}; font-weight: 700; font-size: 16px">{n}</span><span style="{MONO}; font-size: 12px; color: {TEXTO2}">Nv {MIAS[s]}</span>{barra(30 + MIAS[s] * 4, c, 6)}</div>', pad="14px", radio=16))
        else:
            mundos.append(f'<div style="border: 1px dashed #262E4A; border-radius: 16px; padding: 14px; display: flex; flex-direction: column; gap: 10px; background: #0B0F1A"><span class="apagado" style="--n: {c}; {SG}; font-weight: 600; font-size: 30px; line-height: 1">{g}</span><span style="{SG}; font-weight: 700; font-size: 16px; color: #9AA3BF">{n}</span><span style="{MONO}; font-size: 12px; color: {TEXTO2}">2.500 Chispas</span></div>')
    continuar = placa(f'''<div style="display: flex; gap: 22px; align-items: center">
      <div style="width: 120px; height: 120px; flex-shrink: 0; border-radius: 16px; background: #0B0F1A; border: 1px solid #1A2033; display: flex; align-items: center; justify-content: center"><span class="neon" style="--n: {NEON}; {SG}; font-weight: 500; font-size: 84px; line-height: 1">÷</span></div>
      <div style="flex: 1; display: flex; flex-direction: column; gap: 6px"><span style="font-size: 14px; font-weight: 600; color: {CLARO}">Continuar</span><span style="{SG}; font-weight: 700; font-size: 28px">Numeria · Aritmética</span><span style="{MONO}; font-size: 14px; color: {TEXTO2}">Nv 14 · 1.240 Exp · faltan 760 para Nv 15</span><div style="margin-top: 8px; display: flex; gap: 18px; align-items: center"><div style="flex: 1; display: flex; flex-direction: column"><div style="height: 10px; border-radius: 999px; background: #0D1120; border: 1px solid {BORDE}; position: relative"><div style="position: absolute; left: 1px; top: 1px; bottom: 1px; width: 62%; border-radius: 999px; background: #3A2E7A"></div></div></div>{boton("Jugar", alto=50)}</div></div>
    </div>''', pad="22px")
    meta = placa(f'<div style="display: flex; gap: 16px; align-items: center">{anillo(84, 0.7)}<div style="display: flex; flex-direction: column; gap: 4px"><span style="{SG}; font-weight: 700; font-size: 18px">Meta diaria</span><span style="{MONO}; font-size: 14px">140 / 200 Exp</span><span style="font-size: 13px; color: {TEXTO2}">te falta una partida</span></div></div>', pad="20px")
    recompensas = f'<div style="background: {PLACA}; border: 1px solid {LOGRO}; box-shadow: 0 0 14px rgba(255,182,39,.2); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 6px"><div style="display: flex; justify-content: space-between; align-items: center"><span style="font-size: 14px; font-weight: 600; color: #FFC85A">Recompensas</span><span style="min-width: 24px; height: 24px; border-radius: 999px; background: {LOGRO}; color: #2A1A00; {MONO}; font-weight: 700; font-size: 12px; display: flex; align-items: center; justify-content: center">2</span></div><span style="{SG}; font-weight: 700; font-size: 18px">Para reclamar</span><span style="font-size: 13px; color: {TEXTO2}">Misiones y calendario</span></div>'
    retos = "".join(
        placa(f'<div style="display: flex; flex-direction: column; gap: 6px"><span style="{SG}; font-weight: 700; font-size: 18px">{a}</span><span style="font-size: 13px; color: {TEXTO2}">{b}</span><span style="margin-top: 6px; {MONO}; font-weight: 700; font-size: 14px; color: {c}">{d}</span></div>', pad="18px")
        for a, b, c, d in [("Reto diario", "5 problemas, iguales para todos hoy", "#FFC85A", "Por jugar"), ("Reto semanal", "45 problemas, iguales para todos", CORRECTO, "38/45"), ("Rankeds", "Liga Oro II · 1.284", CLARO, "Buscar duelo")])
    contenido = f'''<div style="display: flex; flex-direction: column; gap: 22px; padding: 34px 0 48px">
    <h1 style="margin: 0; {SG}; font-weight: 700; font-size: 40px; letter-spacing: -1px">Buenas noches, Martina</h1>
    <div style="display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 18px">{continuar}<div style="display: flex; flex-direction: column; gap: 18px">{meta}{recompensas}</div></div>
    <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px">{retos}</div>
    <div style="display: flex; justify-content: space-between; align-items: baseline"><h2 style="margin: 0; {SG}; font-weight: 700; font-size: 24px">Tus mundos</h2><span style="font-size: 14px; color: {TEXTO2}">4 de 15 encendidos</span></div>
    <div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px">{"".join(mundos)}</div>
  </div>'''
    cuerpo = f'<div style="min-height: 1000px; background: {NOCHE}; color: {TEXTO}; font-family: Inter, system-ui, sans-serif; position: relative; overflow: hidden">{contenedor(nav_web("Inicio", True) + contenido)}</div>'
    return pagina("Web · Inicio", 1440, 1000, cuerpo)


def web_ciudades():
    tarjetas = []
    for s, n, t, c, g in CIUDADES:
        mia = s in MIAS
        if mia:
            tarjetas.append(f'<div style="background: {PLACA}; border: 1px solid {BORDE}; border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 12px"><div style="display: flex; justify-content: space-between; align-items: flex-start"><span class="neon" style="--n: {c}; {SG}; font-weight: 600; font-size: 40px; line-height: 1">{g}</span><span style="{MONO}; font-size: 13px; color: {TEXTO}">Nv {MIAS[s]}</span></div><span style="{SG}; font-weight: 700; font-size: 20px">{n}</span><span style="font-size: 13px; color: {TEXTO2}">{t}</span>{barra(30 + MIAS[s] * 4, c, 6)}</div>')
        else:
            tarjetas.append(f'<div style="background: #0B0F1A; border: 1px dashed #262E4A; border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 12px"><div style="display: flex; justify-content: space-between; align-items: flex-start"><span class="apagado" style="--n: {c}; {SG}; font-weight: 600; font-size: 40px; line-height: 1">{g}</span><svg aria-hidden="true" width="16" height="18" viewBox="0 0 16 18"><rect x="2" y="8" width="12" height="9" rx="2" fill="none" stroke="#4A5372" stroke-width="1.6"></rect><path d="M5 8V5a3 3 0 0 1 6 0v3" fill="none" stroke="#4A5372" stroke-width="1.6"></path></svg></div><span style="{SG}; font-weight: 700; font-size: 20px; color: #A3ABC4">{n}</span><span style="font-size: 13px; color: {TEXTO2}">{t}</span><span style="{MONO}; font-size: 13px; color: #FFC85A">2.500 Chispas · 300 Cometas</span></div>')
    contenido = f'''<div style="display: flex; flex-direction: column; gap: 22px; padding: 30px 0 48px">
    <div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 20px"><div style="display: flex; flex-direction: column; gap: 6px"><h1 style="margin: 0; {SG}; font-weight: 700; font-size: 40px; letter-spacing: -1px">Tus ciudades</h1><p style="margin: 0; font-size: 16px; color: {TEXTO2}">Cada ciudad que abres enciende su edificio. Las apagadas se abren con Chispas ganadas jugando.</p></div><span style="{MONO}; font-size: 15px; color: {TEXTO}">4 / 15 encendidas</span></div>
    <div style="height: 150px; border-radius: 20px; overflow: hidden; border: 1px solid #161B2B; background: {HONDO}; position: relative">{estrellas(14, 5)}<div style="position: absolute; inset: 0">{horizonte(1240, 132, set(MIAS), semilla=31, idf="c")}</div></div>
    <div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px">{"".join(tarjetas)}</div>
  </div>'''
    cuerpo = f'<div style="min-height: 1240px; background: {NOCHE}; color: {TEXTO}; font-family: Inter, system-ui, sans-serif; position: relative; overflow: hidden">{contenedor(nav_web("Ciudades", True) + contenido)}</div>'
    return pagina("Web · Ciudades", 1440, 1240, cuerpo)


def teclado(ancho_tecla, alto_tecla, tam):
    teclas = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "−", "0", "Borrar"]
    out = []
    for k in teclas:
        es_borrar = k == "Borrar"
        out.append(f'<button type="button" style="height: {alto_tecla}px; border-radius: 16px; background: {PLACA2}; border: 1px solid {BORDE}; border-bottom: 5px solid #0E1222; color: {TEXTO}; {MONO if not es_borrar else SG}; font-weight: {700 if not es_borrar else 600}; font-size: {tam if not es_borrar else 16}px; cursor: pointer">{k}</button>')
    return f'<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; width: {ancho_tecla}">{"".join(out)}</div>'


def web_partida():
    puntos = "".join(f'<span style="width: 34px; height: 6px; border-radius: 999px; background: {CORRECTO if i < 5 else (NEON if i == 5 else "#1B2133")}"></span>' for i in range(10))
    contenido = f'''<div style="display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1fr); gap: 32px; padding: 34px 0 48px; align-items: start">
    <div style="display: flex; flex-direction: column; gap: 16px">
      {letrero("Numeria", NEON, "34px", semilla=2, base=200)}
      <span style="font-size: 14px; color: {TEXTO2}">Sprint · Multiplicación · Nv 14</span>
      {placa(f'<div style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 13px; color: {TEXTO2}">Seguidas</span><span style="display: flex; gap: 8px; align-items: center">{LLAMA()}<span style="{MONO}; font-weight: 700; font-size: 24px; color: {TEXTO}">5</span></span></div>', pad="16px", radio=16)}
    </div>
    <div style="background: {PLACA}; border: 1px solid {BORDE}; border-radius: 28px; padding: 30px; display: flex; flex-direction: column; align-items: center; gap: 24px">
      <div style="display: flex; justify-content: space-between; align-items: center; width: 100%"><div style="display: flex; gap: 6px">{puntos}</div><span style="{MONO}; font-weight: 700; font-size: 20px; color: {TEXTO}">0:42</span></div>
      <span style="{MONO}; font-weight: 700; font-size: 96px; line-height: 1.1; color: #FFFFFF; letter-spacing: -2px; padding-top: 18px">37 × 8</span>
      <div style="width: 300px; height: 72px; border-radius: 18px; background: #0B0F1A; border: 2px solid {BORDE}; display: flex; align-items: center; justify-content: center; {MONO}; font-weight: 700; font-size: 40px; color: {TEXTO}">29<span style="width: 3px; height: 40px; background: {NEON}; margin-left: 4px"></span></div>
      {teclado("360px", 62, 26)}
    </div>
    <div style="display: flex; flex-direction: column; gap: 14px">
      {placa(f'<div style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 13px; color: {TEXTO2}">Acertadas</span><span style="{MONO}; font-weight: 700; font-size: 26px; color: {CORRECTO}">5 / 5</span></div>', pad="16px", radio=16)}
      {placa(f'<div style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 13px; color: {TEXTO2}">Exp de la partida</span><span style="{MONO}; font-weight: 700; font-size: 26px; color: {TEXTO}">+40</span></div>', pad="16px", radio=16)}
      <span style="font-size: 13px; line-height: 1.5; color: {TEXTO2}">El problema va en blanco puro: la luz de esta pantalla es el letrero de la ciudad.</span>
    </div>
  </div>'''
    barra_sup = f'<header style="display: flex; align-items: center; justify-content: space-between; padding: 18px 0; border-bottom: 1px solid #161B2B"><a href="#" style="color: {TEXTO2}; font-size: 15px; text-decoration: none">Salir de la partida</a><span style="{SG}; font-weight: 700; font-size: 20px">Prodigia</span>{chips()}</header>'
    cuerpo = f'<div style="min-height: 900px; background: {NOCHE}; color: {TEXTO}; font-family: Inter, system-ui, sans-serif; position: relative; overflow: hidden">{contenedor(barra_sup + contenido)}</div>'
    return pagina("Web · Partida", 1440, 900, cuerpo)


# ---------- App ----------
def tabs(activa):
    iconos = {
        "Inicio": '<path d="M4 12L13 4l9 8v10h-6v-6h-6v6H4z" fill="none" stroke="C" stroke-width="1.8" stroke-linejoin="round"></path>',
        "Ciudades": '<path d="M3 22V12h5v10M8 22V6h6v16M14 22V10h5v12M19 22v-7h4v7M2 22h22" fill="none" stroke="C" stroke-width="1.8" stroke-linejoin="round"></path>',
        "Competir": '<path d="M8 4h10v6a5 5 0 0 1-10 0zM8 6H4c0 4 2 5 4 5M18 6h4c0 4-2 5-4 5M13 15v4M9 22h8l-1-3h-6z" fill="none" stroke="C" stroke-width="1.8" stroke-linejoin="round"></path>',
        "Social": '<circle cx="9" cy="9" r="3.5" fill="none" stroke="C" stroke-width="1.8"></circle><circle cx="18" cy="10" r="3" fill="none" stroke="C" stroke-width="1.8"></circle><path d="M3 21c0-4 3-6 6-6s6 2 6 6M15 16c3 0 8 1 8 5" fill="none" stroke="C" stroke-width="1.8" stroke-linecap="round"></path>',
        "Perfil": '<circle cx="13" cy="9" r="4.5" fill="none" stroke="C" stroke-width="1.8"></circle><path d="M4 23c0-5 4-8 9-8s9 3 9 8" fill="none" stroke="C" stroke-width="1.8" stroke-linecap="round"></path>',
    }
    out = []
    for nombre, svg in iconos.items():
        if nombre == activa:
            out.append(f'<a href="#" style="display: flex; flex-direction: column; align-items: center; gap: 5px; text-decoration: none"><svg class="tubo" aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" style="--n: {NEON}">{svg.replace("C", "#F3F0FF")}</svg><span class="neon" style="--n: {NEON}; font-size: 11px; font-weight: 600">{nombre}</span></a>')
        else:
            out.append(f'<a href="#" style="display: flex; flex-direction: column; align-items: center; gap: 5px; text-decoration: none"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26">{svg.replace("C", "#4A5372")}</svg><span style="font-size: 11px; font-weight: 600; color: #8A93AD">{nombre}</span></a>')
    return f'<nav aria-label="Pestañas" style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); border-top: 1px solid #161B2B; background: {HONDO}; padding: 10px 6px 18px">{"".join(out)}</nav>'


def telefono(titulo, cuerpo, tab=None):
    pie = tabs(tab) if tab else ""
    return pagina(titulo, 390, 844, f'<div style="width: 390px; height: 844px; box-sizing: border-box; background: {NOCHE}; color: {TEXTO}; font-family: Inter, system-ui, sans-serif; display: flex; flex-direction: column; position: relative; overflow: hidden"><div style="flex: 1; display: flex; flex-direction: column; min-height: 0; position: relative">{cuerpo}</div>{pie}</div>')


def app_inicio():
    c = f'''<div style="position: relative; height: 200px; background: {HONDO}">{estrellas(14, 8)}<div style="position: absolute; left: 0; right: 0; bottom: 0; height: 120px">{horizonte(390, 104, set(MIAS), semilla=17, idf="a")}</div>
      <div style="position: absolute; top: 16px; left: 18px; right: 18px; display: flex; justify-content: space-between; align-items: center">{avatar()}{chips()}</div>
      <h1 style="position: absolute; left: 18px; top: 66px; margin: 0; {SG}; font-weight: 700; font-size: 28px; letter-spacing: -0.5px">Buenas noches, Martina</h1></div>
    <div style="display: flex; flex-direction: column; gap: 12px; padding: 14px 18px 0">
      {placa(f"""<div style="display: flex; flex-direction: column; gap: 14px"><div style="display: flex; gap: 14px; align-items: center"><div style="width: 72px; height: 72px; flex-shrink: 0; border-radius: 12px; background: #0B0F1A; border: 1px solid #1A2033; display: flex; align-items: center; justify-content: center"><span class="neon" style="--n: {NEON}; {SG}; font-weight: 500; font-size: 50px; line-height: 1">÷</span></div><div style="display: flex; flex-direction: column; gap: 3px"><span style="font-size: 12px; font-weight: 600; color: {CLARO}">Continuar</span><span style="{SG}; font-weight: 700; font-size: 19px">Numeria · Aritmética</span><span style="{MONO}; font-size: 12.5px; color: {TEXTO2}">Nv 14 · 1.240 Exp</span></div></div>{boton("Jugar", alto=50, ancho="100%")}</div>""", pad="16px")}
      {placa(f'<div style="display: flex; gap: 14px; align-items: center">{anillo(56, 0.7)}<div style="display: flex; flex-direction: column; gap: 3px"><span style="{SG}; font-weight: 700; font-size: 16px">Meta diaria</span><span style="font-size: 12.5px; color: {TEXTO2}"><span style="{MONO}; color: {TEXTO}">140 / 200 Exp</span> · te falta una partida</span></div></div>', pad="14px", radio=16)}
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">
        {placa(f'<div style="display: flex; flex-direction: column; gap: 3px"><span style="{SG}; font-weight: 700; font-size: 15px">Reto diario</span><span style="font-size: 12px; color: {TEXTO2}">5 preguntas</span><span style="margin-top: 6px; {MONO}; font-weight: 700; font-size: 13px; color: #FFC85A">Por jugar</span></div>', pad="12px 14px", radio=16)}
        {placa(f'<div style="display: flex; flex-direction: column; gap: 3px"><span style="{SG}; font-weight: 700; font-size: 15px">Reto semanal</span><span style="font-size: 12px; color: {TEXTO2}">45 preguntas</span><span style="margin-top: 6px; {MONO}; font-weight: 700; font-size: 13px; color: {CORRECTO}">38/45</span></div>', pad="12px 14px", radio=16)}
      </div>
    </div>'''
    return telefono("App · Inicio", c, "Inicio")


def app_ciudades():
    filas = []
    for s, n, t, c, g in CIUDADES[:9]:
        mia = s in MIAS
        if mia:
            filas.append(f'<div style="background: {PLACA}; border: 1px solid {BORDE}; border-radius: 16px; padding: 12px; display: flex; flex-direction: column; gap: 8px"><span class="neon" style="--n: {c}; {SG}; font-weight: 600; font-size: 30px; line-height: 1">{g}</span><span style="{SG}; font-weight: 700; font-size: 15px">{n}</span><span style="{MONO}; font-size: 11.5px; color: {TEXTO2}">Nv {MIAS[s]}</span>{barra(30 + MIAS[s] * 4, c, 6)}</div>')
        else:
            filas.append(f'<div style="background: #0B0F1A; border: 1px dashed #262E4A; border-radius: 16px; padding: 12px; display: flex; flex-direction: column; gap: 8px"><span class="apagado" style="--n: {c}; {SG}; font-weight: 600; font-size: 30px; line-height: 1">{g}</span><span style="{SG}; font-weight: 700; font-size: 15px; color: #A3ABC4">{n}</span><span style="{MONO}; font-size: 11.5px; color: #FFC85A">2.500 Chispas</span></div>')
    c = f'''<div style="display: flex; flex-direction: column; gap: 14px; padding: 18px 18px 0">
      <div style="display: flex; justify-content: space-between; align-items: center"><h1 style="margin: 0; {SG}; font-weight: 700; font-size: 28px">Ciudades</h1><span style="{MONO}; font-size: 13px">4 / 15</span></div>
      <div style="height: 92px; border-radius: 16px; overflow: hidden; background: {HONDO}; border: 1px solid #161B2B; position: relative"><div style="position: absolute; inset: 0">{horizonte(390, 78, set(MIAS), semilla=31, letreros=False, idf="m")}</div></div>
      <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px">{"".join(filas)}</div>
    </div>'''
    return telefono("App · Ciudades", c, "Ciudades")


def app_partida():
    puntos = "".join(f'<span style="flex: 1; height: 5px; border-radius: 999px; background: {CORRECTO if i < 5 else (NEON if i == 5 else "#1B2133")}"></span>' for i in range(10))
    c = f'''<div style="display: flex; flex-direction: column; gap: 16px; padding: 18px 18px 24px; height: 100%; box-sizing: border-box">
      <div style="display: flex; justify-content: space-between; align-items: center"><a href="#" aria-label="Salir" style="width: 40px; height: 40px; border-radius: 12px; background: {PLACA}; border: 1px solid {BORDE}; display: flex; align-items: center; justify-content: center"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12" stroke="#8892B0" stroke-width="1.8" stroke-linecap="round"></path></svg></a>{letrero("Numeria", NEON, "24px", semilla=2, base=200)}<span style="{MONO}; font-weight: 700; font-size: 18px">0:42</span></div>
      <div style="display: flex; gap: 4px">{puntos}</div>
      <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px">
        <span style="display: flex; gap: 6px; align-items: center; font-size: 13px; color: {TEXTO2}">{LLAMA()} 5 seguidas</span>
        <span style="{MONO}; font-weight: 700; font-size: 64px; color: #FFFFFF; letter-spacing: -1px">37 × 8</span>
        <div style="width: 220px; height: 62px; border-radius: 18px; background: #0B0F1A; border: 2px solid {BORDE}; display: flex; align-items: center; justify-content: center; {MONO}; font-weight: 700; font-size: 34px">29<span style="width: 3px; height: 34px; background: {NEON}; margin-left: 4px"></span></div>
      </div>
      {teclado("100%", 58, 24)}
    </div>'''
    return telefono("App · Partida", c)


def app_resultado():
    c = f'''<div style="display: flex; flex-direction: column; gap: 16px; padding: 28px 18px 24px; height: 100%; box-sizing: border-box">
      <span style="text-align: center; font-size: 14px; color: {TEXTO2}">Numeria · Sprint</span>
      <div style="display: flex; justify-content: center; padding: 18px 0 6px">{letrero("+80 Exp", NEON, "64px", semilla=9, base=200)}</div>
      <span style="text-align: center; {SG}; font-weight: 700; font-size: 22px">9 de 10, tu mejor sprint</span>
      <div style="margin: 0 auto; width: 100%">{placa(f'<div style="display: flex; flex-direction: column; gap: 10px"><div style="display: flex; justify-content: space-between"><span style="{MONO}; font-size: 13px">Nv 14</span><span style="{MONO}; font-size: 13px; color: {TEXTO2}">1.320 / 2.000</span></div><div style="height: 8px; border-radius: 999px; background: #0D1120; border: 1px solid {BORDE}; position: relative"><div style="position: absolute; left: 1px; top: 1px; bottom: 1px; width: 66%; border-radius: 999px; background: #3A2E7A"></div></div></div>', pad="14px", radio=16)}</div>
      <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px">
        {"".join(placa(f'<div style="display: flex; flex-direction: column; gap: 4px; align-items: center"><span style="{MONO}; font-weight: 700; font-size: 20px; color: {col}">{v}</span><span style="font-size: 12px; color: {TEXTO2}">{e}</span></div>', pad="12px 8px", radio=16) for v, e, col in [("90 %", "precisión", TEXTO), ("7", "seguidas", TEXTO), ("+24", "Chispas", "#FFC85A")])}
      </div>
      <div style="flex: 1"></div>
      {boton("Otra partida", alto=54, ancho="100%")}
      <a href="#" style="text-align: center; color: {CLARO}; font-weight: 600; font-size: 15px; text-decoration: none; padding: 8px">Volver a Numeria</a>
    </div>'''
    return telefono("App · Resultado", c)


def app_competir():
    gente = [("1", "Valen", "1.512", False), ("2", "Tomás_R", "1.430", False), ("3", "Sofi.mx", "1.398", False), ("14", "Martina", "1.284", True), ("15", "Lu", "1.279", False)]
    filas = "".join(
        f'<div style="display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 14px; {"background: #1A1640; border: 1px solid #3A2E7A" if yo else "border: 1px solid transparent"}"><span style="width: 26px; {MONO}; font-weight: 700; font-size: 13px; color: {TEXTO2}">{p}</span><span style="flex: 1; font-weight: 600; font-size: 15px">{n}</span><span style="{MONO}; font-weight: 700; font-size: 14px">{e}</span></div>'
        for p, n, e, yo in gente)
    c = f'''<div style="display: flex; flex-direction: column; gap: 14px; padding: 18px 18px 0">
      <h1 style="margin: 0; {SG}; font-weight: 700; font-size: 28px">Competir</h1>
      {placa(f"""<div style="display: flex; flex-direction: column; gap: 14px; align-items: center"><span style="font-size: 13px; color: {TEXTO2}">Ranked · Numeria</span>{letrero("Oro II", LOGRO, "46px", semilla=6, base=200)}<span style="{MONO}; font-size: 14px">1.284 ELO · 16 para Oro I</span>{boton("Buscar duelo", alto=50, ancho="100%")}</div>""", pad="18px")}
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">
        {placa(f'<div style="display: flex; flex-direction: column; gap: 3px"><span style="{SG}; font-weight: 700; font-size: 15px">Duelo con amigo</span><span style="font-size: 12px; color: {TEXTO2}">La misma partida</span></div>', pad="12px 14px", radio=16)}
        {placa(f'<div style="display: flex; flex-direction: column; gap: 3px"><span style="{SG}; font-weight: 700; font-size: 15px">Clan</span><span style="font-size: 12px; color: {TEXTO2}">Liga semanal · 3.º</span></div>', pad="12px 14px", radio=16)}
      </div>
      <div style="display: flex; flex-direction: column; gap: 2px"><span style="{SG}; font-weight: 700; font-size: 16px; margin-bottom: 4px">Ranking de la liga</span>{filas}</div>
    </div>'''
    return telefono("App · Competir", c, "Competir")


archivos = {
    "Main.dc.html": main(),
    "WebPortada.dc.html": web_portada(),
    "WebInicio.dc.html": web_inicio(),
    "WebCiudades.dc.html": web_ciudades(),
    "WebPartida.dc.html": web_partida(),
    "AppInicio.dc.html": app_inicio(),
    "AppCiudades.dc.html": app_ciudades(),
    "AppPartida.dc.html": app_partida(),
    "AppResultado.dc.html": app_resultado(),
    "AppCompetir.dc.html": app_competir(),
}
for n, t in archivos.items():
    open(os.path.join(P, n), "w", encoding="utf-8").write(t)

yw = 1240 + 120 + 300
ya = yw + 1240 + 120 + 300
canvas = {
    "v": 3,
    "createdOnFiles": {"v": 1, "at": "2026-12-02T18:00:00Z"},
    "title": "Noche de Prodigia",
    "launch": {"view": "canvas"},
    "pages": [],
    "boards": {
        "Main.dc.html": {"x": 0, "y": 0, "w": 1440, "h": 1240, "title": "La definición"},
        "WebPortada.dc.html": {"x": 0, "y": yw, "w": 1440, "h": 1000, "title": "Web · Portada", "expand": "fill"},
        "WebInicio.dc.html": {"x": 1520, "y": yw, "w": 1440, "h": 1000, "title": "Web · Inicio", "expand": "fill"},
        "WebCiudades.dc.html": {"x": 3040, "y": yw, "w": 1440, "h": 1240, "title": "Web · Ciudades", "expand": "fill"},
        "WebPartida.dc.html": {"x": 4560, "y": yw, "w": 1440, "h": 900, "title": "Web · Partida", "expand": "fill"},
        "AppInicio.dc.html": {"x": 0, "y": ya, "w": 390, "h": 844, "title": "App · Inicio"},
        "AppCiudades.dc.html": {"x": 470, "y": ya, "w": 390, "h": 844, "title": "App · Ciudades"},
        "AppPartida.dc.html": {"x": 940, "y": ya, "w": 390, "h": 844, "title": "App · Partida"},
        "AppResultado.dc.html": {"x": 1410, "y": ya, "w": 390, "h": 844, "title": "App · Resultado"},
        "AppCompetir.dc.html": {"x": 1880, "y": ya, "w": 390, "h": 844, "title": "App · Competir"},
    },
    "order": list(archivos.keys()),
    "notes": {
        "titulo": {"x": 0, "y": -300, "text": "Noche de Prodigia", "kind": "title1", "maxW": 1440},
        "web": {"x": 0, "y": yw - 300, "text": "La web", "kind": "title1", "maxW": 6000},
        "app": {"x": 0, "y": ya - 300, "text": "La app", "kind": "title1", "maxW": 2270},
    },
    "designSystems": [],
}
open(os.path.join(P, "canvas.json"), "w", encoding="utf-8").write(json.dumps(canvas, ensure_ascii=False, indent=2))
print("ok", len(archivos))
