# Open-source indicator panes in Shift

Shift ships two **toggleable oscillator panes** that approximate well-known
paid TradingView indicators. They are named **Squeeze (open)** and
**Cipher B (open)** on purpose.

**These are approximations of the public math, not the paid scripts.**
Shift does not include, copy, or decompile any protected, invite-only, or
proprietary TradingView source. If a number disagrees with a paid indicator
on your chart, believe the paid plot — then send a Market Cipher / Squeeze
export to the drift harness under `desk/shift-mc-fit` if you want the gap
measured.

## Squeeze (open)

Public concept: a squeeze is on when Bollinger Bands sit inside Keltner
Channels. Momentum is a linear-regression of close versus a mid-channel.

Implementation follows **LazyBear's public "Squeeze Momentum Indicator
[LazyBear]"** (TradingView public script; typo-corrected BB multiplier 2.0):

- Bollinger Bands: `SMA(close, 20) ± 2 * stdev(close, 20)` (population stdev,
  as in early Pine `stdev`)
- Keltner Channels: `SMA(close, 20) ± 1.5 * SMA(true range, 20)`
  — not the EMA+ATR Keltner helper already in `src/script/ta/basic.ts`
- Squeeze **on** when the BB is strictly inside the KC
- Squeeze **fired** (off) when the BB is strictly outside the KC
- Momentum: `linreg( close - avg(Donchian mid, SMA(close)), 20, 0 )`
- Histogram colors (LazyBear): lime / green above zero (rising / falling),
  red / maroon below zero (falling / rising toward zero)
- Zero-line dots: **red** the bar the squeeze turns on, **dark slate**
  ("black") while it stays on, **green** the bar it fires, **light gray**
  while it stays fired, **blue** in the in-between "no squeeze" state.
  Dark-theme "black" is slate so the dot stays visible.

Public reference (do not confuse with John Carter's paid TTM Squeeze):

- https://www.tradingview.com/script/nqQ1DTN3-Squeeze-Momentum-Indicator-LazyBear/

## Cipher B (open)

Public pieces, composed the way VuManChu's **open-source** "Cipher B +
Divergences" script does (MPL-2.0), plus LazyBear's public WaveTrend:

- WaveTrend (channel 9, average 12, MA 3):
  - `esa = EMA(hlc3, 9)`
  - `d   = EMA(|hlc3 - esa|, 9)`
  - `ci  = (hlc3 - esa) / (0.015 * d)`  (`ci = 0` when `d = 0`)
  - `wt1 = EMA(ci, 12)`
  - `wt2 = SMA(wt1, 3)`
- Levels at **±53** (trigger) and **±60** (solid), matching the open script
  and confirmed on Market Cipher B *exports* as `Trigger 1/2` and `OB 1 Solid`
  / `OS 1 Solid`.
- Yellow **VWAP** wave: a causal, volume-weighted oscillator (not wt1 - wt2).
  Rolling 48-bar VWAP of hlc3, deviation of price from it as a fraction,
  normalised by its own 48-bar EMA of |deviation| and scaled so a typical
  swing is about +-15 on the pane. Flat zero when the feed has no volume.
- Optional **RSI / Stoch RSI** layer: RSI(14) (purple) and Stochastic RSI
  (14/14/3/3; K green when K >= D, red when K < D; D faint dotted), both
  recentred on 50 and drawn on the pane's -120..+120 scale.
- Green **buy** dot: `wt1` crosses up through `wt2` while `wt2 <= -53`.
  Red **sell** dot: `wt1` crosses down through `wt2` while `wt2 >= 53`.
- Money-flow **area** (toggle **VuManChu area**, default on): the open
  "RSI+MFI Area" formula (historical name — it is not a literal RSI+MFI
  blend) used in that public script, after andreholanda73:
  `SMA( ((close-open)/(high-low)) * 150, 60 )`.
- **Money Flow (approx., r=0.92)** (toggle, default on): a *black-box* OLS
  fit to Market Cipher B's G/R Wave, not the paid script. Preferred
  formula (candidate #1) is
  `intercept + a·HA_body_SMA(60) + b·(0.85·HA_body_SMA(60) + 0.15·completed_16×_HTF_HA_MF) + c·(MFI(60)−50)`
  with coefficients frozen from the BTC 1H train half
  (mean holdout corr **0.9192** on BTC 1H time-split, ETH 1H, BTC 4H,
  BTC 15m). If a completed 16× higher-timeframe series or volume is
  unavailable, Shift falls back to candidate #2
  (`HA_body_SMA(60) + regular body SMA(60) + (MFI(60)−50)`, holdout
  **0.9184**). Causal only — no future bars. The line is drawn in amber
  on the same scale as the VuManChu area. Details:
  `desk/shift-mc-fit/reports/mf_fit_summary.md`.
- WaveTrend divergences: the same confirmed-pivot logic as Shift's RSI
  divergences, applied to `wt2` versus price.

Public references:

- LazyBear WaveTrend Oscillator [WT]:
  https://www.tradingview.com/script/2KE8wTuF-Indicator-WaveTrend-Oscillator-WT/
- VuManChu Cipher B + Divergences (MPL-2.0):
  https://www.tradingview.com/script/ApHqlS6K-VuManChu-Cipher-B-Divergences/

A black-box drift harness (no protected code) compares these open series to a CSV
export of Market Cipher B (or, when present, Squeeze) readings on the
**same OHLC**. WaveTrend on those exports matched `Lt Blue Wave` / `Blue Wave`
to floating-point noise after EMA warmup. The VuManChu money-flow area
holds about 0.82 mean holdout correlation vs G/R Wave; the fitted line
(~0.92) is a public-math approximation of that gap, still not the paid
script.

## Phone layout

Several panes can crowd a phone. The price chart keeps a minimum height
(~42vh / 240px) and can scroll; use **Collapse panes** or uncheck an
indicator to give price more room.
