/* =========================================================
   J.A.R.V.I.S. — TradingMouse HUD  (vanilla JS, no deps)
   Drives the animated arc reactor, radar, waveform, live
   telemetry, ticker, positions and the interactive console.
   ========================================================= */
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const fmt$ = (n) => "$" + Math.round(n).toLocaleString("en-US");

  /* ---------------------------------------------------------
     MISSION CLOCK  (counts up like the film's HUD timer)
     --------------------------------------------------------- */
  const clockEl = $("missionClock");
  const start = Date.now();
  function tickClock() {
    const t = (Date.now() - start) / 1000;
    const h = String((t / 3600) | 0).padStart(2, "0");
    const m = String(((t / 60) | 0) % 60).padStart(2, "0");
    const s = String((t | 0) % 60).padStart(2, "0");
    const cs = String(((t * 100) | 0) % 100).padStart(2, "0");
    clockEl.textContent = `${h}:${m}:${s}.${cs}`;
    requestAnimationFrame(tickClock);
  }
  tickClock();

  /* ---------------------------------------------------------
     SYSTEM STATUS readout
     --------------------------------------------------------- */
  const sysItems = [
    ["NEURAL NET", "ONLINE"],
    ["MARKET FEED", "LIVE · 12ms"],
    ["RISK ENGINE", "ARMED"],
    ["ENCRYPTION", "AES-256"],
    ["LATENCY", "0.012s"],
    ["UPLINK", "STARK-SAT"],
    ["AUTONOMY", "LEVEL 4"],
  ];
  const sysReadout = $("sysReadout");
  sysReadout.innerHTML = sysItems
    .map(([k, v]) => `<li><span>${k}</span><span>${v}</span></li>`)
    .join("");
  // jitter the latency line for life
  setInterval(() => {
    const li = sysReadout.children[4];
    if (li) li.lastElementChild.textContent = rand(0.008, 0.045).toFixed(3) + "s";
  }, 1400);

  /* ---------------------------------------------------------
     CORE DIAGNOSTIC BARS
     --------------------------------------------------------- */
  const diagDefs = ["CPU LOAD", "MEMORY", "GPU", "BANDWIDTH", "POWER CELL", "COOLANT"];
  const diagBars = $("diagBars");
  diagBars.innerHTML = diagDefs
    .map(
      (d, i) => `
    <div class="bar-row" data-i="${i}">
      <div class="bar-top"><span>${d}</span><span class="bv">--%</span></div>
      <div class="bar-track"><div class="bar-val" style="width:0%"></div></div>
    </div>`
    )
    .join("");
  function pumpBars() {
    diagBars.querySelectorAll(".bar-row").forEach((row) => {
      const v = Math.round(rand(35, 96));
      row.querySelector(".bar-val").style.width = v + "%";
      row.querySelector(".bv").textContent = v + "%";
    });
  }
  pumpBars();
  setInterval(pumpBars, 2200);

  /* ---------------------------------------------------------
     DATA STREAM (scrolling log)
     --------------------------------------------------------- */
  const stream = $("dataStream");
  const verbs = ["SCAN", "RESOLVE", "INDEX", "PARSE", "HEDGE", "SYNC", "ROUTE", "DECRYPT"];
  const nodes = ["NYSE", "NASDAQ", "CME", "BINANCE", "LSE", "ARCA", "DARKPOOL-7", "STARK-NODE"];
  function streamLine() {
    const ok = Math.random() > 0.12;
    const id = (Math.random() * 0xffffff | 0).toString(16).padStart(6, "0").toUpperCase();
    const div = document.createElement("div");
    div.className = "line";
    div.innerHTML = `<b>${pick(verbs)}</b> ${pick(nodes)} 0x${id} <span class="${ok ? "ok" : "err"}">${ok ? "OK" : "RETRY"}</span>`;
    stream.appendChild(div);
    while (stream.childElementCount > 14) stream.removeChild(stream.firstChild);
  }
  for (let i = 0; i < 14; i++) streamLine();
  setInterval(streamLine, 700);

  /* ---------------------------------------------------------
     ARC REACTOR  (canvas particle core)
     --------------------------------------------------------- */
  const reactor = $("reactor");
  const rx = reactor.getContext("2d");
  let RW = 0, RH = 0, parts = [];
  function sizeReactor() {
    const r = reactor.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    reactor.width = (RW = r.width) * dpr;
    reactor.height = (RH = r.height) * dpr;
    rx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const N = 220;
    parts = Array.from({ length: N }, () => {
      const a = rand(0, Math.PI * 2), rr = rand(0.05, 1);
      return { a, rr, sp: rand(0.002, 0.01) * (Math.random() > 0.5 ? 1 : -1), z: rand(0.3, 1) };
    });
  }
  function drawReactor() {
    rx.clearRect(0, 0, RW, RH);
    const cx = RW / 2, cy = RH / 2, R = Math.min(RW, RH) * 0.36;
    // glowing core
    const g = rx.createRadialGradient(cx, cy, 0, cx, cy, R);
    g.addColorStop(0, "rgba(143,240,255,0.9)");
    g.addColorStop(0.25, "rgba(54,199,255,0.45)");
    g.addColorStop(1, "rgba(10,58,102,0)");
    rx.fillStyle = g;
    rx.beginPath(); rx.arc(cx, cy, R, 0, Math.PI * 2); rx.fill();
    // particles forming a sphere
    for (const p of parts) {
      p.a += p.sp;
      const x = cx + Math.cos(p.a) * R * p.rr;
      const y = cy + Math.sin(p.a) * R * p.rr * 0.92;
      rx.fillStyle = `rgba(${160 - p.rr * 60 | 0}, ${230 - p.rr * 40 | 0}, 255, ${0.7 * p.z})`;
      rx.fillRect(x, y, 1.6 * p.z, 1.6 * p.z);
    }
    requestAnimationFrame(drawReactor);
  }

  // ring tick marks around the reactor
  const ringTicks = $("ringTicks");
  if (ringTicks) {
    let html = "";
    for (let i = 0; i < 48; i++) {
      const len = i % 6 === 0 ? 12 : 6;
      html += `<i style="position:absolute;left:50%;top:0;width:1px;height:${len}px;
        background:rgba(54,199,255,${i % 6 === 0 ? 0.8 : 0.35});transform-origin:50% calc(50vmin);
        transform:translateX(-50%) rotate(${i * 7.5}deg);"></i>`;
    }
    // simpler: place ticks via radial layout
    ringTicks.innerHTML = "";
    const wrap = ringTicks;
    for (let i = 0; i < 60; i++) {
      const t = document.createElement("i");
      const big = i % 5 === 0;
      Object.assign(t.style, {
        position: "absolute", left: "50%", top: "50%",
        width: big ? "2px" : "1px", height: big ? "10px" : "5px",
        background: `rgba(54,199,255,${big ? 0.9 : 0.4})`,
        transformOrigin: "50% 0",
        transform: `translate(-50%,0) rotate(${i * 6}deg) translateY(${RH ? RH * 0.49 : 160}px)`,
      });
      wrap.appendChild(t);
    }
  }

  // core percentage flicker
  const corePct = $("corePct");
  setInterval(() => { corePct.textContent = rand(96.5, 99.9).toFixed(1) + "%"; }, 1600);

  /* ---------------------------------------------------------
     TACTICAL RADAR
     --------------------------------------------------------- */
  const radar = $("radar");
  const dx = radar.getContext("2d");
  let DW, DH, blips = [], sweep = 0;
  function sizeRadar() {
    const r = radar.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    radar.width = (DW = r.width) * dpr;
    radar.height = (DH = r.height) * dpr;
    dx.setTransform(dpr, 0, 0, dpr, 0, 0);
    blips = Array.from({ length: 9 }, () => ({
      a: rand(0, Math.PI * 2), d: rand(0.15, 0.95), life: 0,
      kind: pick(["BUY", "SELL", "NEWS"]),
    }));
  }
  const kindColor = { BUY: "#46ffc8", SELL: "#ff5470", NEWS: "#ffb648" };
  function drawRadar() {
    dx.clearRect(0, 0, DW, DH);
    const cx = DW / 2, cy = DH / 2, R = Math.min(DW, DH) * 0.46;
    // grid rings
    dx.strokeStyle = "rgba(54,199,255,0.25)";
    dx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      dx.beginPath(); dx.arc(cx, cy, (R * i) / 3, 0, Math.PI * 2); dx.stroke();
    }
    // cross-hairs
    dx.beginPath();
    dx.moveTo(cx - R, cy); dx.lineTo(cx + R, cy);
    dx.moveTo(cx, cy - R); dx.lineTo(cx, cy + R);
    dx.stroke();
    // sweep
    sweep += 0.025;
    const grad = dx.createConicGradient ? null : null;
    dx.save();
    dx.translate(cx, cy);
    dx.rotate(sweep);
    const sg = dx.createLinearGradient(0, 0, R, 0);
    sg.addColorStop(0, "rgba(70,255,200,0.35)");
    sg.addColorStop(1, "rgba(70,255,200,0)");
    dx.fillStyle = sg;
    dx.beginPath(); dx.moveTo(0, 0);
    dx.arc(0, 0, R, -0.5, 0); dx.closePath(); dx.fill();
    dx.restore();
    // blips light up as sweep passes
    for (const b of blips) {
      const ang = ((sweep % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const ba = ((b.a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      if (Math.abs(ang - ba) < 0.06) b.life = 1;
      b.life *= 0.985;
      const x = cx + Math.cos(b.a) * R * b.d;
      const y = cy + Math.sin(b.a) * R * b.d;
      const c = kindColor[b.kind];
      dx.fillStyle = c;
      dx.globalAlpha = 0.25 + b.life * 0.75;
      dx.beginPath(); dx.arc(x, y, 2.5 + b.life * 3, 0, Math.PI * 2); dx.fill();
      dx.globalAlpha = 1;
    }
    requestAnimationFrame(drawRadar);
  }
  $("radarLegend").innerHTML = `
    <span style="color:#46ffc8">● <b>BUY</b></span>
    <span style="color:#ff5470">● <b>SELL</b></span>
    <span style="color:#ffb648">● <b>NEWS</b></span>
    <span>RANGE <b>500mi</b></span>`;

  /* ---------------------------------------------------------
     MARKET WAVEFORM
     --------------------------------------------------------- */
  const wave = $("waveform");
  const wx = wave.getContext("2d");
  let WW, WH, series = [];
  function sizeWave() {
    const r = wave.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    wave.width = (WW = r.width) * dpr;
    wave.height = (WH = r.height) * dpr;
    wx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!series.length) series = Array.from({ length: 120 }, () => 0.5);
  }
  let wphase = 0;
  function drawWave() {
    wphase += 0.08;
    series.push(0.5 + Math.sin(wphase) * 0.18 + (Math.random() - 0.5) * 0.25);
    series.shift();
    wx.clearRect(0, 0, WW, WH);
    // baseline grid
    wx.strokeStyle = "rgba(54,199,255,0.12)";
    for (let i = 1; i < 4; i++) {
      wx.beginPath(); wx.moveTo(0, (WH * i) / 4); wx.lineTo(WW, (WH * i) / 4); wx.stroke();
    }
    // line
    wx.beginPath();
    series.forEach((v, i) => {
      const x = (i / (series.length - 1)) * WW;
      const y = WH - v * WH * 0.9 - WH * 0.05;
      i ? wx.lineTo(x, y) : wx.moveTo(x, y);
    });
    wx.strokeStyle = "#8ff0ff";
    wx.lineWidth = 1.6;
    wx.shadowColor = "#36c7ff";
    wx.shadowBlur = 8;
    wx.stroke();
    wx.shadowBlur = 0;
    // fill under
    wx.lineTo(WW, WH); wx.lineTo(0, WH); wx.closePath();
    const fg = wx.createLinearGradient(0, 0, 0, WH);
    fg.addColorStop(0, "rgba(54,199,255,0.25)");
    fg.addColorStop(1, "rgba(54,199,255,0)");
    wx.fillStyle = fg; wx.fill();
    requestAnimationFrame(drawWave);
  }

  /* ---------------------------------------------------------
     VOLATILITY GAUGE
     --------------------------------------------------------- */
  const volFill = $("volFill"), volLabel = $("volLabel");
  function pumpVol() {
    const vix = rand(10, 34);
    const pctRight = 100 - Math.min(100, (vix / 40) * 100);
    volFill.style.right = pctRight + "%";
    const lvl = vix < 16 ? "LOW" : vix < 24 ? "ELEVATED" : "HIGH";
    volLabel.textContent = `VIX ${vix.toFixed(1)} // ${lvl}`;
  }
  pumpVol();
  setInterval(pumpVol, 3000);

  /* ---------------------------------------------------------
     TICKER STRIP
     --------------------------------------------------------- */
  const symbols = [
    "BTC", "ETH", "AAPL", "TSLA", "NVDA", "SPY", "MSFT", "GOOG",
    "AMZN", "META", "SOL", "AMD", "GLD", "OIL", "EURUSD",
  ];
  const tickerStrip = $("tickerStrip");
  function buildTicker() {
    const items = symbols
      .map((s) => {
        const up = Math.random() > 0.45;
        const chg = (up ? "+" : "-") + rand(0.05, 4.8).toFixed(2) + "%";
        const px = rand(20, 4200).toFixed(2);
        return `<span class="tk"><span class="sym">${s}</span> ${px} <span class="${up ? "up" : "down"}">${up ? "▲" : "▼"} ${chg}</span></span>`;
      })
      .join("");
    tickerStrip.innerHTML = `<div class="ticker-track">${items + items}</div>`;
  }
  buildTicker();
  setInterval(buildTicker, 9000);

  /* ---------------------------------------------------------
     ACCOUNT + POSITIONS  (matches the photo's figures)
     --------------------------------------------------------- */
  let equity = 130000, avail = 24479, pnl = 13330;
  const figEquity = $("figEquity"), figAvail = $("figAvail"), figPnl = $("figPnl");
  function pumpAccount() {
    pnl += rand(-600, 750);
    equity += rand(-400, 500);
    avail += rand(-300, 300);
    figEquity.textContent = fmt$(equity);
    figAvail.textContent = fmt$(Math.max(0, avail));
    figPnl.textContent = (pnl >= 0 ? "+" : "-") + fmt$(Math.abs(pnl));
    figPnl.className = "fig-val " + (pnl >= 0 ? "pnl-up" : "pnl-down");
  }
  setInterval(pumpAccount, 2000);

  const posDefs = [
    { sym: "BTC-PERP", side: "LONG" },
    { sym: "NVDA", side: "LONG" },
    { sym: "TSLA", side: "SHORT" },
    { sym: "ETH-PERP", side: "LONG" },
    { sym: "SPY", side: "SHORT" },
  ];
  const posList = $("posList");
  function pumpPositions() {
    posList.innerHTML = posDefs
      .map((p) => {
        const pl = rand(-1, 1);
        const w = Math.min(50, Math.abs(pl) * 50).toFixed(0);
        const bar = pl >= 0
          ? `<i class="pos" style="width:${w}%"></i>`
          : `<i class="neg" style="width:${w}%"></i>`;
        const plTxt = (pl >= 0 ? "+" : "-") + "$" + Math.round(Math.abs(pl) * rand(200, 3000)).toLocaleString();
        return `<div class="pos-row">
          <span class="sym">${p.sym}</span>
          <span class="side-${p.side.toLowerCase()}">${p.side}</span>
          <span class="${pl >= 0 ? "side-long" : "side-short"}">${plTxt}</span>
          <span class="pos-bar">${bar}</span>
        </div>`;
      })
      .join("");
  }
  pumpPositions();
  setInterval(pumpPositions, 2500);

  /* ---------------------------------------------------------
     JARVIS CONSOLE  (interactive)
     --------------------------------------------------------- */
  const consoleEl = $("console");
  const cmdInput = $("cmdInput");
  function jv(line, cls = "jv") {
    const d = document.createElement("div");
    d.className = cls;
    d.innerHTML = line;
    consoleEl.appendChild(d);
    consoleEl.scrollTop = consoleEl.scrollHeight;
    while (consoleEl.childElementCount > 60) consoleEl.removeChild(consoleEl.firstChild);
  }
  const boot = [
    "Good evening, sir. All systems are online.",
    "Markets synchronized across 8 venues.",
    "Risk parameters nominal. Standing by.",
  ];
  let bi = 0;
  (function bootSeq() {
    if (bi < boot.length) { jv(boot[bi++]); setTimeout(bootSeq, 900); }
  })();

  const responses = {
    help: () =>
      "Commands: <b>status</b>, <b>balance</b>, <b>positions</b>, <b>buy SYM</b>, <b>sell SYM</b>, <b>scan</b>, <b>vol</b>, <b>clear</b>, <b>joke</b>",
    status: () => `All systems nominal. Core output ${corePct.textContent}. Latency ${rand(8,40).toFixed(0)}ms. Autonomy level 4.`,
    balance: () => `Equity ${fmt$(equity)} · Available ${fmt$(Math.max(0,avail))} · P/L today ${(pnl>=0?"+":"-")+fmt$(Math.abs(pnl))}.`,
    positions: () => `${posDefs.length} positions open across ${new Set(posDefs.map(p=>p.side)).size} directions. Largest exposure: BTC-PERP.`,
    scan: () => `Scanning ${nodes.length} venues… ${(Math.random()*40+10|0)} opportunities flagged, ${(Math.random()*5|0)} above conviction threshold.`,
    vol: () => `Current ${volLabel.textContent}. ${volLabel.textContent.includes("HIGH")?"Recommend reducing leverage.":"Conditions favourable."}`,
    joke: () => pick([
      "I'd tell you a market joke, sir, but the timing is never right.",
      "Sometimes you gotta run before you can walk. Also: never short a dull market.",
      "My calculations suggest 73% of statistics are improvised on the spot.",
    ]),
  };
  function handle(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    jv(`<span class="you">&gt; ${cmd}</span>`, "you");
    const [verb, arg] = cmd.toLowerCase().split(/\s+/);
    if (verb === "clear") { consoleEl.innerHTML = ""; return; }
    if ((verb === "buy" || verb === "sell") && arg) {
      jv(`Order routed: <b>${verb.toUpperCase()} ${arg.toUpperCase()}</b> — filled at ${fmt$(rand(20,4200))}. Acknowledged.`);
      return;
    }
    const fn = responses[verb];
    jv(fn ? fn() : `Unrecognised command "${cmd}". Try <b>help</b>.`);
  }
  cmdInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { handle(cmdInput.value); cmdInput.value = ""; }
  });

  /* idle JARVIS chatter */
  const chatter = [
    "Detecting unusual options flow in NVDA.",
    "Funding rate on BTC-PERP turned positive.",
    "Macro print in 14 minutes — tightening stops.",
    "Liquidity thinning on the offer. Watching.",
    "Correlation regime shift detected. Rebalancing hedge.",
  ];
  setInterval(() => { if (Math.random() > 0.5) jv(pick(chatter)); }, 11000);

  /* ---------------------------------------------------------
     NAV buttons (cosmetic active-state toggle)
     --------------------------------------------------------- */
  $("topnav").addEventListener("click", (e) => {
    if (e.target.tagName !== "BUTTON") return;
    $("topnav").querySelectorAll("button").forEach((b) => b.classList.remove("active"));
    e.target.classList.add("active");
    jv(`Switching view: <b>${e.target.textContent}</b>.`);
  });

  /* ---------------------------------------------------------
     BOOTSTRAP + resize handling
     --------------------------------------------------------- */
  function sizeAll() { sizeReactor(); sizeRadar(); sizeWave(); }
  sizeAll();
  drawReactor(); drawRadar(); drawWave();
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(sizeAll, 150); });
})();
