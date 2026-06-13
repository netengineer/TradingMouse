# J.A.R.V.I.S. — TradingMouse HUD

A holographic, Iron-Man-style AI trading dashboard. Glowing blue arc-reactor
core, tactical radar sweep, live market waveform, scrolling telemetry, a mission
clock, account/positions panel, and an **interactive JARVIS console** — all in a
single self-contained web page with zero dependencies and no build step.

![JARVIS HUD](preview.png)

## Run it

Just open `index.html` in any modern browser:

```bash
# from the project root
xdg-open index.html        # Linux
open index.html            # macOS
start index.html           # Windows
```

…or serve it locally:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## What's on the screen

| Region | Description |
| --- | --- |
| **Top bar** | JARVIS branding, view tabs, and a live mission clock (counts up like the film HUD). |
| **Left column** | System status readout, animated core-diagnostic bars, scrolling data stream. |
| **Center** | Canvas **arc reactor** with a rotating particle sphere + concentric rings, and a scrolling market ticker. |
| **Right column** | Tactical **radar** with sweeping beam and BUY/SELL/NEWS blips, market **waveform**, and a volatility gauge. |
| **Bottom bar** | Account equity / available / P&L, open positions, and the interactive console. |

## JARVIS console commands

Click into the console at the bottom-right and try:

```
help        list commands
status      system + core readout
balance     account equity / available / P&L
positions   summary of open positions
buy  SYM    route a simulated buy order   (e.g. buy nvda)
sell SYM    route a simulated sell order
scan        scan venues for opportunities
vol         current volatility regime
joke        JARVIS humour module
clear       clear the console
```

## Notes

- All market data is **simulated** for the demo — no live feeds or real orders.
- Pure HTML/CSS/Canvas/JS. Fonts (Orbitron, Share Tech Mono) load from Google Fonts;
  the page still works offline, just with fallback fonts.

## Files

```
index.html   structure
styles.css   the holographic theme
jarvis.js    animation + telemetry + console logic
```
