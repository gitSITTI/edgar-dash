// Test cases for the new ta helpers added in the BTC-BOT port:
//   mean, std, shift, diff, crossover, crossunder, dema, tema, wma,
//   bollinger, stochastic, williamsR, roc, obv, cmf, donchian, keltner.
//
// Each case runs a tiny indicator script over handcrafted fixture candles
// and checks one specific property. We use the script workbench's `plot`
// capture API to inspect the computed series.

function makeCandles(count, shape) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const s = shape(i);
    out.push({
      time: 1_700_000_000 + i * 3600,
      open: s.open ?? s.close,
      close: s.close,
      high: s.high ?? Math.max(s.open ?? s.close, s.close) + 0.4,
      low: s.low ?? Math.min(s.open ?? s.close, s.close) - 0.4,
      volume: s.volume ?? 1000,
    });
  }
  return out;
}

// Rising ramp: close = 1, 2, 3, ...
const ramp = makeCandles(40, (i) => ({ close: i + 1 }));

// Alternating price for crossover/crossunder tests
const oscillating = makeCandles(40, (i) => ({ close: 100 + Math.sin(i / 2) * 5 }));

const SUBJECTS = {
  mean: `
    export const meta = { name: 'rolling mean', kind: 'indicator', version: 1, inputs: [] };
    export function run({ candles, ta, plot }) {
      const closes = candles.map(c => c.close);
      plot.line('mean10', ta.mean(closes, 10), { color: '#60a5fa' });
    }
  `,
  std: `
    export const meta = { name: 'rolling std', kind: 'indicator', version: 1, inputs: [] };
    export function run({ candles, ta, plot }) {
      const closes = candles.map(c => c.close);
      plot.line('std5', ta.std(closes, 5), { color: '#a78bfa' });
    }
  `,
  diff: `
    export const meta = { name: 'diff', kind: 'indicator', version: 1, inputs: [] };
    export function run({ candles, ta, plot }) {
      const closes = candles.map(c => c.close);
      plot.line('diff1', ta.diff(closes, 1), { color: '#60a5fa' });
    }
  `,
  cross: `
    export const meta = { name: 'cross', kind: 'indicator', version: 1, inputs: [] };
    export function run({ candles, ta, plot, mark }) {
      const closes = candles.map(c => c.close);
      const ema5 = ta.ema(closes, 5);
      const ema12 = ta.ema(closes, 12);
      const over = ta.crossover(ema5, ema12);
      const under = ta.crossunder(ema5, ema12);
      plot.line('ema5', ema5, { color: '#60a5fa' });
      plot.line('ema12', ema12, { color: '#a78bfa' });
      for (let i = 0; i < candles.length; i++) {
        if (over[i]) mark(candles[i].time, { shape: 'arrowUp', color: '#22c55e' });
        if (under[i]) mark(candles[i].time, { shape: 'arrowDown', color: '#ef4444' });
      }
    }
  `,
  bollinger: `
    export const meta = { name: 'bollinger', kind: 'indicator', version: 1, inputs: [] };
    export function run({ candles, ta, plot }) {
      const closes = candles.map(c => c.close);
      const b = ta.bollinger(closes, 20, 2);
      plot.line('upper', b.upper, { color: '#60a5fa' });
      plot.line('mid', b.middle, { color: '#a78bfa' });
      plot.line('lower', b.lower, { color: '#f472b6' });
    }
  `,
  obv: `
    export const meta = { name: 'obv', kind: 'indicator', version: 1, inputs: [] };    export function run({ candles, ta, plot }) {
      plot.line('obv', ta.obv(candles), { color: '#60a5fa', pane: 'extra' });
    }
  `,
};

function findPlot(result, id) {
  return result.plots.find((p) => p.id === id);
}

export default {
  name: 'ta-helpers.v1',
  cases: [
    {
      name: 'mean(ramp, 10) hits (i + 1 - 4.5) on the ramp',
      subject: SUBJECTS.mean,
      candles: ramp,
      check(result, assert) {
        const p = findPlot(result, 'mean10');
        assert(p, 'mean10 plot missing');
        assert(!Number.isFinite(p.values[8]), 'mean[8] should be NaN (window not full)');
        assert.approx(p.values[9], 5.5, 1e-9);
        assert.approx(p.values[20], 16.5, 1e-9);
      },
    },
    {
      name: 'std(ramp, 5) is a constant ~sqrt(2.5)',
      subject: SUBJECTS.std,
      candles: ramp,
      check(result, assert) {
        const p = findPlot(result, 'std5');
        assert(p, 'std5 plot missing');
        const expected = Math.sqrt(2.5);
        for (let i = 5; i < ramp.length; i++) {
          assert.approx(p.values[i], expected, 1e-9, `std[${i}]`);
        }
      },
    },
    {
      name: 'diff(ramp, 1) equals 1 for every bar after the first',
      subject: SUBJECTS.diff,
      candles: ramp,
      check(result, assert) {
        const p = findPlot(result, 'diff1');
        assert(!Number.isFinite(p.values[0]), 'diff[0] is NaN');
        for (let i = 1; i < ramp.length; i++) assert.equal(p.values[i], 1, `diff[${i}]`);
      },
    },
    {
      name: 'crossover and crossunder emit markers in opposite directions on an oscillator',
      subject: SUBJECTS.cross,
      candles: oscillating,
      check(result, assert) {
        const ups = result.marks.filter((m) => m.options.shape === 'arrowUp').length;
        const downs = result.marks.filter((m) => m.options.shape === 'arrowDown').length;
        assert(ups >= 1, 'expected at least one up cross');
        assert(downs >= 1, 'expected at least one down cross');
        assert(Math.abs(ups - downs) <= 1, 'ups and downs should differ by at most 1');
      },
    },
    {
      name: 'bollinger upper >= middle >= lower everywhere defined',
      subject: SUBJECTS.bollinger,
      candles: makeCandles(60, (i) => ({ close: 100 + Math.sin(i / 3) * 8 })),
      check(result, assert) {
        const u = findPlot(result, 'upper').values;
        const m = findPlot(result, 'mid').values;
        const l = findPlot(result, 'lower').values;
        let checked = 0;
        for (let i = 0; i < u.length; i++) {
          if (!Number.isFinite(u[i])) continue;
          assert(u[i] >= m[i] - 1e-9, `upper >= middle @ ${i}`);
          assert(m[i] >= l[i] - 1e-9, `middle >= lower @ ${i}`);
          checked++;
        }
        assert(checked > 10, 'should have evaluated at least 10 defined bars');
      },
    },
    {
      name: 'obv is monotonic on rising closes with positive volume',
      subject: SUBJECTS.obv,
      candles: ramp,
      check(result, assert) {
        const v = findPlot(result, 'obv').values;
        for (let i = 1; i < v.length; i++) {
          assert(v[i] >= v[i - 1], `obv should be monotonic non-decreasing at ${i}`);
        }
      },
    },
  ],
};
