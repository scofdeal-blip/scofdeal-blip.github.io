"""Verificação automática do site SCOF (corre no GitHub a cada envio).
Falha (e o envio fica a vermelho) se alguma página tiver erros, ficheiros em falta,
deslizar para o lado, a barra da simulação, ou problemas de acessibilidade (axe, WCAG 2.1 AA)."""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright

RAIZ = sys.argv[1] if len(sys.argv) > 1 else "."
AXE = open(os.environ.get("AXE", "node_modules/axe-core/axe.min.js")).read()
PAGS = ["/", "/privacidade.html", "/termos.html", "/caderno-demo.html#tipo-loja", "/caderno-opcoes.html", "/caderno/"]
AXE_PAGS = ["/", "/privacidade.html", "/termos.html", "/404.html", "/caderno/"]
BASE = "http://localhost:8833"
JS_AXE = """() => axe.run(document, {runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa']})
  .then(r => r.violations.map(v => v.id + ' (' + v.nodes.length + ')'))"""
problemas = []

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**({"executable_path": os.environ["CHROME"], "args": ["--no-sandbox"]} if os.environ.get("CHROME") else {}))
        for nome, (w, h, tel) in {"pc": (1366, 800, False), "telemovel": (390, 844, True)}.items():
            for u in PAGS:
                pg = await b.new_page(viewport={"width": w, "height": h}, is_mobile=tel)
                await pg.route("**/*supabase.co/**", lambda r: r.abort())
                erros, falta = [], []
                pg.on("pageerror", lambda e: erros.append(str(e)[:120]))
                pg.on("response", lambda r: falta.append(f"{r.status} {r.url}") if r.status >= 400 and r.url.startswith(BASE) else None)
                await pg.goto(BASE + u); await pg.wait_for_timeout(1500)
                H = await pg.evaluate("document.documentElement.scrollHeight")
                for y in range(0, H, 700):
                    await pg.evaluate(f"scrollTo(0,{y})"); await pg.wait_for_timeout(30)
                lado = await pg.evaluate("document.documentElement.scrollWidth-innerWidth")
                sim = await pg.evaluate("!!document.getElementById('pv-barra')||!!document.getElementById('pv-anim')")
                if erros: problemas.append(f"{nome} {u}: erros de JavaScript {erros[:2]}")
                if falta: problemas.append(f"{nome} {u}: ficheiros em falta {falta[:3]}")
                if lado > 0: problemas.append(f"{nome} {u}: desliza {lado}px para o lado")
                if sim: problemas.append(f"{nome} {u}: ficou a barra da simulação")
                print("ok" if not (erros or falta or lado > 0 or sim) else "FALHA", nome, u)
                await pg.close()
        for u in AXE_PAGS:
            for cs in ["light", "dark"]:
                pg = await b.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, color_scheme=cs)
                await pg.route("**/*supabase.co/**", lambda r: r.abort())
                await pg.goto(BASE + u); await pg.wait_for_timeout(1200)
                await pg.add_style_tag(content=".rv,.rv *{opacity:1!important;transform:none!important;transition:none!important;animation:none!important}")
                H = await pg.evaluate("document.documentElement.scrollHeight")
                for y in range(0, H, 600):
                    await pg.evaluate(f"scrollTo(0,{y})"); await pg.wait_for_timeout(25)
                await pg.wait_for_timeout(500)
                await pg.evaluate(AXE)
                v = await pg.evaluate(JS_AXE)
                if v: problemas.append(f"acessibilidade {u} ({cs}): {', '.join(v)}")
                print("ok" if not v else "FALHA", "acessibilidade", u, cs)
                await pg.close()
        await b.close()

serv = subprocess.Popen([sys.executable, "-m", "http.server", "8833", "-d", RAIZ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.5)
try:
    asyncio.run(main())
finally:
    serv.terminate()
if problemas:
    print("\nPROBLEMAS ENCONTRADOS:"); [print(" -", x) for x in problemas]; sys.exit(1)
print("\nTudo certo.")
