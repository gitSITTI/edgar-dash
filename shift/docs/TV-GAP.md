# What TradingView can do that Shift cannot yet

> Shift (code name `paper-charts`) is a **paper-only** charting + script
> workbench on **public** OKX/BloFin data. We don't try to be a full
> TradingView replacement — but Edgar wants an honest, living list of what TV
> offers today that we don't, so nothing is accidentally oversold.

Sources used for TradingView feature claims: TradingView product pages,
Pine Script v5 docs, and the TradingView Help Center
(<https://www.tradingview.com/>, <https://www.tradingview.com/pine-script-docs/>,
<https://www.tradingview.com/support/>). We only reference capabilities those
pages document; we do not infer unlisted features.

### Status legend

| Marker          | Meaning                                                                                |
| --------------- | -------------------------------------------------------------------------------------- |
| **Missing**     | Not implemented, not actively planned in this iteration.                               |
| **Partial**     | Some equivalent exists; the row names exactly what we have.                            |
| **Planned**     | On the current workbench expansion (scripts, custom indicators, strategies, unit test, backtest, versioned compare). |
| **Done**        | Shipped. Includes commit sha and date.                                                 |
| **Out of scope**| Deliberately not building this (usually because Shift stays public-data + paper-only). |

Each row is a single capability — not a marketing bullet. Keep it one feature per row.

---

## 1. Charting and drawings

| TradingView capability                                                      | Status        | Notes || --------------------------------------------------------------------------- | ------------- | ----- |
| Candlestick, bar, line, area, Heikin-Ashi, Renko, Kagi, Point-and-Figure, Range bars, baseline, line break | **Partial**   | Candlestick only via Lightweight Charts. |
| 50+ built-in drawing tools (trendlines, channels, fib tools, Gann, pitchforks, text, arrows, measure, long/short positions, …) | **Partial**   | Long/short *position box* via our custom `ISeriesPrimitive`, plus entry / stop / per-target / approximate-liquidation price lines auto-drawn for every open trade on the active chart (see `src/chart/chartLines.ts`, ported from gitSITTI/BTC-BOT). No freehand lines or fibs yet. |
| Multi-chart layout (2/4/6/8 panes, independent symbols)                     | **Missing**   | Single chart pane. |
| Chart snapshot / share image / public chart URL                             | **Missing**   | No sharing: Shift is a local dev tool. |
| Replay mode (bar-by-bar time machine)                                       | **Missing**   | — |
| Bar magnifier (zoom into intra-bar on higher TFs)                            | **Missing**   | — |
| Themes, user color presets, font scale                                      | **Partial**   | One hard-coded dark theme. |
| Object tree / drawings panel                                                | **Missing**   | — |
| Hotkey system (user-remappable)                                             | **Partial**   | Only editor keys (⌘S save, ⌘⏎ run). No chart hotkeys. |
| Visual drawing templates (save and reuse style + geometry)                  | **Missing**   | — |

## 2. Intervals / timeframes

| TradingView capability                                                      | Status        | Notes |
| --------------------------------------------------------------------------- | ------------- | ----- |
| Any-N-minute, any-N-hour custom intervals, Range, Volume, Renko, tick bars | **Partial**   | 24 custom intervals (3m, 5m, 8m, 10m, 12m, 13m, 15m, 18m, 21m, 24m, 30m, 34m, 45m, 55m, 89m, 144m, 233m, 1H, 2H, 4H, 8H, 12H, 1D, 1W) resampled from exchange natives — the Fibonacci minutes are inspired by gitSITTI/BTC-BOT's TF table. Epoch-anchored buckets match exchange UTC boundaries. No tick / volume / Renko bars. |
| Session templates (ETH / RTH / extended hours)                              | **Out of scope** | Crypto is 24/7; no session logic needed. |

## 3. Indicators

| TradingView capability                                                      | Status        | Notes |
| --------------------------------------------------------------------------- | ------------- | ----- |
| 100+ built-in indicators                                                    | **Partial**   | Built-in library expanded in the BTC-BOT port: SMA, EMA, DEMA, TEMA, WMA, VWAP, MACD, RSI, ATR, Bollinger, Stochastic, Williams %R, ROC, OBV, CMF, Donchian, Keltner, volume, fib helpers, rolling max/min/mean/std, shift / diff / crossover / crossunder, RSI divergences, SFP, and `ta.expectancy` + `ta.promotion` (champion-vs-challenger). Toggleable panes: RSI(14), **Squeeze (open)** (LazyBear public Squeeze Momentum — not paid TTM Squeeze), **Cipher B (open)** (WaveTrend + VuManChu public math — not paid Market Cipher B). See `docs/OPEN_INDICATORS.md`. |
| "Community scripts" / public indicator library                              | **Out of scope** | No marketplace; scripts are files under `scripts/` in this repo. |
| Indicator templates (save parameter presets)                                | **Partial**   | `meta.inputs` with defaults; no named preset system yet. |
| Favorites toolbar                                                           | **Missing**   | — |
| Non-overlay sub-panes, per-indicator pane assignment                        | **Partial**   | Scripts can choose `pane: 'price' / 'rsi' / 'extra'`. Built-in RSI, Squeeze (open), and Cipher B (open) each get their own pane; **Collapse panes** keeps the price chart usable on a phone. |
| Data window (live values of every plot at cursor)                           | **Missing**   | Crosshair shows OHLC only. |

## 4. Pine Script / scripting

| TradingView capability                                                      | Status        | Notes |
| --------------------------------------------------------------------------- | ------------- | ----- |
| Pine Script v5 language (series semantics, built-in `strategy.*` namespace) | **Out of scope** | We use **JavaScript** modules with a documented `ctx` API. Pine is TradingView-only; we're not reimplementing its DSL. |
| In-browser script editor with syntax highlighting                            | **Planned**   | CodeMirror 6 editor landing in this expansion. |
| Script save / load / versioning                                             | **Planned**   | Writes to `scripts/<name>.v<N>.(indicator\|strategy).js` via the dev-only `/__scripts` endpoint. |
| Pine debugger / `log.*` with per-bar inspection                             | **Partial**   | `console.log` is captured; no per-bar stepper. |
| Library imports (`import user/lib/1`)                                       | **Missing**   | Scripts are self-contained; subject imports in `*.test.js` files are rewritten to blob URLs. |

## 5. Strategies and backtesting

| TradingView capability                                                      | Status        | Notes |
| --------------------------------------------------------------------------- | ------------- | ----- |
| Strategy Tester: trade list, performance report, drawdown, profit factor, etc. | **Partial** | Backtest panel: trades, winrate, avg R, PF, max DD, equity curve. Plus a dedicated Expectancy table (expectancy, payoff, PF, avg win/loss, drawdown, outlier concentration, win rate, fees, slippage) ported from gitSITTI/BTC-BOT `engine/orchestration/expectancy.py`. |
| Multiple strategy-version comparison                                         | **Partial**   | Any number of strategy versions run side-by-side with overlayed equity curves; the panel also runs a champion-vs-challenger promotion gate (`decidePromotion`) ported from BTC-BOT. |
| Commissions, slippage, pyramiding, position sizing models (fixed, % of equity, …) | **Partial** | Account presets (main $10k @ 1%, micro $500/$50/≤45× with liquidation-safe sizing). The expectancy module tracks fees + slippage per sample when the caller supplies them, but the backtest simulator itself still doesn't deduct commission / slippage. |
| Bar magnifier for intra-bar entries                                         | **Missing**   | We use OHLC-only intrabar simulation with stop-first-on-ambiguous-bar. |
| Strategy inputs panel at runtime                                            | **Partial**   | `meta.inputs` → live form in the Scripts panel. |
| Walk-forward / parameter sweep                                              | **Missing**   | — |
| Deep history (years of 1m data)                                             | **Missing**   | Limited to what public OKX/BloFin candle endpoints return per call. |
| Unit tests for scripts                                                      | **Partial**   | `scripts/*.test.js` run from the Tests panel against fixture candles. BTC-BOT port adds expectancy tests and TA-helper tests (12 cases total). |

## 6. Alerts

| TradingView capability                                                      | Status        | Notes |
| --------------------------------------------------------------------------- | ------------- | ----- |
| Price / indicator / drawing / strategy / Pine-condition alerts              | **Missing**   | — |
| Webhook / email / SMS / mobile push delivery                                | **Out of scope** | No notification plumbing; this app runs locally. |
| Alert history, snooze, alert templates                                      | **Missing**   | — |

## 7. Watchlists, screener, multi-symbol

| TradingView capability                                                      | Status        | Notes |
| --------------------------------------------------------------------------- | ------------- | ----- |
| Watchlists, flagged tickers, column chooser                                 | **Partial**   | Symbol dropdown with BTC/ETH/SOL perps per exchange. |
| Stock / crypto / forex / futures screener                                   | **Missing**   | — |
| Heatmaps (stock, ETF, crypto)                                               | **Missing**   | — |
| Cross-market search bar                                                     | **Missing**   | — |

## 8. Data coverage

| TradingView capability                                                      | Status        | Notes |
| --------------------------------------------------------------------------- | ------------- | ----- |
| Stocks, options, futures, bonds, forex, indices, economy, crypto            | **Partial**   | OKX + BloFin crypto perp only. |
| Fundamentals (financials, earnings, dividends, splits)                      | **Out of scope** | Chart-only; no fundamentals. |
| Economic calendar                                                           | **Missing**   | — |
| Multiple crypto exchanges in one UI                                         | **Partial**   | OKX and BloFin. |

## 9. Trading / brokerage
| TradingView capability                                                      | Status        | Notes |
| --------------------------------------------------------------------------- | ------------- | ----- |
| Connect a live brokerage (OANDA, Tradier, Interactive Brokers, Binance, Bybit, …) and place real orders from the chart | **Out of scope** | Shift is paper-only. We do not call authenticated or order-management endpoints. |
| TradingView Paper Trading (TV's own simulated brokerage with fills from feed) | **Partial**   | We render paper trades + forward-test fills from scripts, but we don't simulate order books. Still paper. |
| DOM / order ladder                                                          | **Out of scope** | Public candle data has no depth. |

## 10. Social / community

| TradingView capability                                                      | Status        | Notes |
| --------------------------------------------------------------------------- | ------------- | ----- |
| Public ideas, publication, followers, likes                                 | **Out of scope** | — |
| Private chats / rooms                                                       | **Out of scope** | — |
| Comment threads on charts                                                   | **Out of scope** | — |

## 11. Clients

| TradingView capability                                                      | Status        | Notes |
| --------------------------------------------------------------------------- | ------------- | ----- |
| Native desktop apps (macOS / Windows / Linux)                               | **Missing**   | Browser-only via Vite dev server. |
| iOS and Android apps                                                        | **Missing**   | Responsive layout only. |
| Mobile-optimized layout                                                     | **Partial**   | Breakpoint at 960px re-stacks the chart + journal. |

## 12. Export

| TradingView capability                                                      | Status        | Notes |
| --------------------------------------------------------------------------- | ------------- | ----- |
| CSV export of chart data                                                    | **Missing**   | — |
| PNG / SVG export                                                            | **Missing**   | — |
| Save layouts to cloud                                                       | **Out of scope** | Local-dev only. |

---

## BTC-BOT port log

Edgar's private gitSITTI/BTC-BOT repo is MIT and his own code. The port
pulled in (commit `TBD`, rewritten in TypeScript to fit Shift's script API):

| Item                                                                                   | Status   | Where it lives                                                                                               |
| -------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------ || `engine/orchestration/expectancy.py` + `ExpectancyMetrics` / promotion gate            | **Done** | `src/script/expectancy.ts`, wired into BacktestPanel. Tests: `scripts/expectancy.v1.test.js` (4/4).          |
| `engine/indicators/technical.py` indicator registry (spec only)                        | **Done** | TA helpers in `src/script/ta/basic.ts`: DEMA, TEMA, WMA, Bollinger, Stochastic, Williams %R, ROC, OBV, CMF, Donchian, Keltner. Tests: `scripts/ta-helpers.v1.test.js` (6/6). |
| `engine/indicators/custom.py` helper names (no eval sandbox)                           | **Done** | `mean / std / shift / diff / crossover / crossunder / highest / lowest / ema` added to `ctx.ta`.             |
| `web/src/utils/chartLines.ts` + `chartMarkers.ts`                                      | **Done** | `src/chart/chartLines.ts` + `src/chart/chartMarkers.ts`, using `PaperTrade` (not broker types).              |
| `broker-server/api/routes/chart.py` TF table + `required_base_candles` formula + `TimeframeSelector` Fibonacci TFs | **Done** | 8 Fibonacci minutes (8m, 13m, 21m, 34m, 55m, 89m, 144m, 233m) in `src/data/intervals.ts`; formula in `baseBarsNeeded` with documented 10-bar headroom. Pandas `resample` epoch-anchor issue avoided (we floor to Unix epoch). |
| `engine/strategies/base_strategy.py` interface shape                                   | **Done** | `StrategyInterface` in `src/script/api.ts` (docs only; we deliberately don't adopt its un-annualised Sharpe, $10k default, or average-based PF). |
| `engine/backtest/backtest_engine.py::_normalise_results()` shape                       | **Done** | `NormalisedBacktestResult` + `toNormalisedResult()` in `src/script/backtest.ts`. Sharpe omitted.             |
| `web/src/utils/RequestQueue.ts` + `CircuitBreaker.ts` for public pulls                 | **Done** | `src/util/requestQueue.ts` + `src/util/circuitBreaker.ts` (logger + preset singletons dropped). Used by the public OKX / BloFin candle loader. |
| `engine/journal/trade_journal.py` column mapping                                       | **Done** | Already covered by Shift's `PaperTrade` schema; verified column-for-column. No code change needed.           |
| `web/src/utils/WebSocketManager.ts` base class (reconnect/heartbeat)                   | **Skipped** | Shift has no live-WS consumer today; would be scope creep. Can revisit if we add a live-candles overlay.    |
| BloFin WebSocket subclass; broker.ts; any `live-order` code; `.env`/credential files   | **Excluded** | Paper-only / public-data only policy.                                                                     |
| RSI divergence `center=True` lookahead                                                 | **Excluded** | Shift's `findDivergences` already uses a confirmed-pivot lookahead that only reports a divergence after the `window` right-side bars close. Noted in `src/indicators/rsi.ts`. |
| `forward_test.py` close-accounting bug                                                 | **Excluded** | — |
| `StrategyChart` margin math; TradingView `tv.js` widget                                | **Excluded** | We use Lightweight Charts directly. |
| MUI; YouTube/Sheets/ML/LLM; `frankie_loader`                                           | **Excluded** | Out of scope. |

## Open-source panes vs paid TradingView indicators (2026-12-05)

| TradingView capability | Status | Notes |
| ---------------------- | ------ | ----- |
| TTM Squeeze (paid) | **Partial** | Shift shows **Squeeze (open)**, an approximation of LazyBear's *public* Squeeze Momentum (BB(20,2) inside KC(20, 1.5×SMA(TR)), linreg momentum, 4-color hist, on/fired dots). Not John Carter's paid TTM Squeeze. |
| Market Cipher B (paid) | **Partial** | Shift shows **Cipher B (open)** from public WaveTrend + VuManChu Cipher B *open-source* logic (wt1/wt2, ±53/±60, OS/OB cross dots, RSI+MFI Area money flow, WT divergences). Not the paid Market Cipher B script. Money-flow drift vs a Cipher export is measured by the black-box harness in `desk/shift-mc-fit` — we do not copy protected code. |

## How to keep this current

* **Whenever a feature lands**, update the matching row in this file: move it from **Missing/Planned** to **Done** with the date and short commit sha (e.g. `**Done** (2026-11-29, abc1234)`), or upgrade a **Partial** row with what changed.
* **Whenever a feature is intentionally dropped**, flip it to **Out of scope** and say why.
* **Don't add aspirational rows** — every row must describe something TradingView actually documents today.
* **Don't delete rows** when a feature is shipped. Rewrite the status in place so the file stays a diff-able history.
* The in-app tab "Gaps vs TV" renders this exact file over the dev server's `/__file/docs/TV-GAP.md` endpoint — editing the Markdown is enough.
