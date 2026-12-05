// EXAMPLE indicator — EMA cross. Not an edge; shown so Edgar has a working
// template to start from. Plots fast + slow EMA on the price pane and marks
// crossovers. See scripts/README.md for the full ctx API.

export const meta = {
  name: 'EMA cross (example)',
  kind: 'indicator',
  version: 1,
  description: 'Fast / slow EMA pair with crossover markers. Example only — do not trade blind.',
  inputs: [
    { id: 'fast', label: 'Fast EMA', type: 'number', default: 12, min: 2, max: 500 },
    { id: 'slow', label: 'Slow EMA', type: 'number', default: 26, min: 2, max: 500 },
  ],
};

export function run({ candles, input, plot, mark, ta }) {
  const closes = candles.map((c) => c.close);
  const fast = ta.ema(closes, input.fast);
  const slow = ta.ema(closes, input.slow);
  plot.line('ema_fast', fast, { color: '#60a5fa', lineWidth: 2, pane: 'price' });
  plot.line('ema_slow', slow, { color: '#a78bfa', lineWidth: 2, pane: 'price' });
  for (let i = 1; i < candles.length; i++) {
    const prev = fast[i - 1] - slow[i - 1];
    const cur = fast[i] - slow[i];
    if (!Number.isFinite(prev) || !Number.isFinite(cur)) continue;
    if (prev <= 0 && cur > 0) {
      mark(candles[i].time, { position: 'belowBar', shape: 'arrowUp', color: '#22c55e', text: 'EMA↑' });
    } else if (prev >= 0 && cur < 0) {
      mark(candles[i].time, { position: 'aboveBar', shape: 'arrowDown', color: '#ef4444', text: 'EMA↓' });
    }
  }
}
