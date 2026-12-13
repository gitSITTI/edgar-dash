// Unit test for `example-rsi-mean-revert.v1.strategy.js`.
//
// The TestsPanel loads this file, fetches the subject strategy, and runs each
// case against the fixture candles below. We generate the candles inline so
// the test is a single self-contained module.

const SUBJECT = await (await fetch('/__scripts/example-rsi-mean-revert.v1.strategy.js')).text();

function makeCandles(count, shape) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const s = shape(i);
    const open = s.open;
    const close = s.close;
    out.push({
      time: 1_700_000_000 + i * 3600,
      open,
      close,
      high: s.high ?? Math.max(open, close) + 0.6,
      low: s.low ?? Math.min(open, close) - 0.6,
      volume: 1000,
    });
  }
  return out;
}

// Long slow dip (bars 0..49) then a sharp recovery (50..119). The strategy's
// RSI should cross back up through 30 somewhere on the recovery and emit a
// long trade.
const recoveryCandles = makeCandles(120, (i) => {
  const base = 100;
  const dipClose = i < 50 ? base - 0.5 * i : base - 25 + 0.9 * (i - 50);
  const prevClose = i === 0 ? base : (i - 1 < 50 ? base - 0.5 * (i - 1) : base - 25 + 0.9 * (i - 1 - 50));
  return { open: prevClose, close: dipClose };
});

// Dead flat tape: RSI will hover around 50 and never cross up from 30.
const flatCandles = makeCandles(120, () => ({ open: 100, close: 100, high: 100.1, low: 99.9 }));

export default {
  name: 'example-rsi-mean-revert.v1',
  cases: [
    {
      name: 'emits at least one long on the recovery leg',
      subject: SUBJECT,
      candles: recoveryCandles,
      input: { rsiPeriod: 14, buyBelow: 30, atrPeriod: 14, stopAtr: 2, rr: 2, cooldown: 20 },
      check(result, assert) {
        assert(result.trades.length >= 1, `expected ≥ 1 trade, got ${result.trades.length}`);
        const t = result.trades[0];
        assert.equal(t.side, 'long', 'first emitted trade should be long');
        assert(t.stopPrice < t.entryPrice, 'long stop must sit below entry');
        assert(t.targets && t.targets.length > 0, 'strategy must set at least one target');
      },
    },
    {
      name: 'emits nothing on a flat tape',
      subject: SUBJECT,
      candles: flatCandles,
      check(result, assert) {
        assert.equal(result.trades.length, 0, 'flat tape should emit no trades');
      },
    },
  ],
};
