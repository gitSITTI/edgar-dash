// EXAMPLE strategy — RSI(14) mean-revert long.
//
// Not a claimed edge; shipped so Edgar has a working strategy template and so
// the backtest panel has something to chew on out of the box. One trade is
// emitted each time RSI closes above `buyBelow` after being under it on the
// previous bar. Stop is `stopAtr × ATR(atrPeriod)` below entry; a single
// target sits at `rr × risk` above entry.

export const meta = {
  name: 'RSI mean-revert long (example)',
  kind: 'strategy',
  version: 1,
  description: 'Long on RSI cross-up from oversold. ATR stop + fixed R:R target. Example only.',
  inputs: [
    { id: 'rsiPeriod', label: 'RSI period', type: 'number', default: 14, min: 2, max: 100 },
    { id: 'buyBelow', label: 'Cross up from RSI', type: 'number', default: 30, min: 10, max: 50 },
    { id: 'atrPeriod', label: 'ATR period', type: 'number', default: 14, min: 2, max: 100 },
    { id: 'stopAtr', label: 'Stop (× ATR)', type: 'number', default: 2, min: 0.5, max: 10, step: 0.1 },
    { id: 'rr', label: 'Reward : risk', type: 'number', default: 2, min: 0.5, max: 10, step: 0.1 },
    { id: 'cooldown', label: 'Bars between entries', type: 'number', default: 20, min: 0, max: 500 },
  ],
};

export function run({ candles, input, ta, emit, plot, mark }) {
  const closes = candles.map((c) => c.close);
  const rsi = ta.rsi(closes, input.rsiPeriod);
  const atr = ta.atr(candles, input.atrPeriod);
  plot.line('rsi', rsi, { color: '#a78bfa', pane: 'rsi', lineWidth: 2 });
  plot.hline('rsi_buy', input.buyBelow, { color: '#22c55e', lineStyle: 'dashed', pane: 'rsi', title: `${input.buyBelow}` });

  let lastEntryBar = -1e9;
  for (let i = 1; i < candles.length; i++) {
    if (!Number.isFinite(rsi[i - 1]) || !Number.isFinite(rsi[i]) || !Number.isFinite(atr[i])) continue;
    if (i - lastEntryBar < input.cooldown) continue;
    if (rsi[i - 1] < input.buyBelow && rsi[i] >= input.buyBelow) {
      const entry = candles[i].close;
      const stop = entry - atr[i] * input.stopAtr;
      const risk = entry - stop;
      if (risk <= 0) continue;
      const target = entry + risk * input.rr;
      emit.long({
        id: `rsi-mean-revert-${candles[i].time}`,
        entryTime: candles[i].time,
        entryPrice: entry,
        stopPrice: stop,
        targets: [{ price: target, label: `T1 (${input.rr}R)` }],
        label: 'RSI mean-revert',
        tags: ['example', 'rsi'],
      });
      mark(candles[i].time, { position: 'belowBar', shape: 'arrowUp', color: '#22c55e', text: 'RSI↑' });
      lastEntryBar = i;
    }
  }
}
