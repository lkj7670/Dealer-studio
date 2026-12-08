"""🌱 한미 씨앗 탭 확인 — 로컬 파일(file://) 또는 라이브 URL.

  # 로컬
  LD_LIBRARY_PATH=$PWD/../dealeri-quote-proxy/libs/usr/lib/x86_64-linux-gnu python3 invest-sim-seed-check.py
  # 라이브
  LD_LIBRARY_PATH=... python3 invest-sim-seed-check.py --live
"""
import pathlib, sys
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
LIVE = "--live" in sys.argv
URL = "https://lkj7670.github.io/Dealer-studio/invest-sim.html" if LIVE else (HERE / "invest-sim.html").as_uri()
TAG = "live" if LIVE else "local"

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 390, "height": 844})
    errs, reqfail = [], []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("requestfailed", lambda r: reqfail.append(r.url.split("/")[-1] + " " + str(r.failure)))
    pg.goto(URL, wait_until="load")
    pg.wait_for_timeout(1200)
    pg.click("button[data-view='seed']")
    # 실시간 시세가 다 들어올 때까지 (최대 25초)
    for _ in range(25):
        pg.wait_for_timeout(1000)
        if pg.evaluate("(window.__seed && window.__seed.calc().live) || 0") >= 11:
            break
    c = pg.evaluate("(()=>{var c=window.__seed.calc();return {live:c.live,total:Math.round(c.total),princ:Math.round(c.princ),pl:Math.round(c.pl),fx:c.fx,kr:Math.round(c.kr),us:Math.round(c.us),rows:c.rows.map(r=>({n:r.h.name,px:r.px,pct:+r.pct.toFixed(2),val:Math.round(r.val),live:r.live}))};})()")
    print("live quotes:", c["live"], "/ 11")
    print("fx:", c["fx"], "| total:", c["total"], "| principal:", c["princ"], "| pl:", c["pl"])
    print("kr:", c["kr"], "| us:", c["us"])
    for r in c["rows"]:
        print("  ", r["n"], r["px"], f'{r["pct"]:+.2f}%', r["val"], "live" if r["live"] else "WAIT")
    print("rows kr:", pg.eval_on_selector_all("#sdKr .sd-row", "e=>e.length"),
          "| rows us:", pg.eval_on_selector_all("#sdUs .sd-row", "e=>e.length"))
    print("big:", pg.inner_text("#sdTotal"), pg.inner_text("#sdRate"), "| status:", pg.inner_text("#sdStatus"))
    print("nav buttons:", pg.eval_on_selector_all("#nav button", "e=>e.map(x=>x.textContent.trim())"))
    ov = pg.evaluate("(()=>{var v=document.getElementById('views');var bad=[];document.querySelectorAll('#v-seed *').forEach(function(e){var r=e.getBoundingClientRect();if(r.right>window.innerWidth+1||r.left<-1)bad.push(e.className+' '+Math.round(r.right));});return {docW:document.documentElement.scrollWidth, win:window.innerWidth, bad:bad.slice(0,6)};})()")
    print("overflow:", ov)
    print("pageerrors:", errs)
    print("requestfailed:", reqfail[:6])
    pg.locator("#v-seed").screenshot(path=str(HERE / f"seed-{TAG}-390.png"))
    pg.evaluate("document.getElementById('views').scrollTop=420")
    pg.wait_for_timeout(300)
    pg.screenshot(path=str(HERE / f"seed-{TAG}-390-scroll.png"))
    # 작은 화면(360)
    pg.set_viewport_size({"width": 360, "height": 780})
    pg.wait_for_timeout(600)
    ov2 = pg.evaluate("(()=>{var bad=[];document.querySelectorAll('#v-seed *').forEach(function(e){var r=e.getBoundingClientRect();if(r.right>window.innerWidth+1)bad.push(e.className+' '+Math.round(r.right));});return {docW:document.documentElement.scrollWidth, win:window.innerWidth, bad:bad.slice(0,6)};})()")
    print("overflow 360:", ov2)
    pg.screenshot(path=str(HERE / f"seed-{TAG}-360.png"))
    b.close()
