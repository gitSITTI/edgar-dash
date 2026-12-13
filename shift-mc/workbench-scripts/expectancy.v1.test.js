// Tests for the expectancy module ported from gitSITTI/BTC-BOT. We call
// ta.expectancy and ta.promotion directly from inside a tiny indicator
// script so the test runs through the normal workbench harness.

const SUBJECT = `
  export const meta = { name: 'expectancy-smoke', kind: 'indicator', version: 1, inputs: [] };
  export function run({ ta, plot }) {
    const samples = [
      { tradeId: 't1', pnl: 120, fees: 1,    slippage: 0.5 },
      { tradeId: 't2', pnl: -40, fees: 1,    slippage: 0.25 },
      { tradeId: 't3', pnl:  60, fees: 1,    slippage: 0.25 },
      { tradeId: 't4', pnl: -30, fees: 1,    slippage: 0    },
    ];
    const main = ta.expectancy({ samples, strategyId: 'mean_reversion', strategyVersion: '2.1.0' });
    // Pass the result out via a hidden plot payload so the test harness
    // can inspect it (plots are serializable and travel back on result).
    plot.line('__expectancy', [main.metrics.expectancy, main.metrics.payoffRatio, main.metrics.profitFactor, main.metrics.winRate, main.metrics.tradeCount, main.metrics.fees, main.metrics.drawdown], { color: '#000' });

    const empty = ta.expectancy({ samples: [] });
    plot.line('__empty', [empty.status === 'unavailable' ? 1 : 0, empty.metrics.tradeCount], { color: '#000' });

    const champion  = ta.expectancy({ strategyId: 'breakout', strategyVersion: '1.0.0', samples: [{pnl:30},{pnl:-10},{pnl:20}] });
    const challenger = ta.expectancy({ strategyId: 'breakout', strategyVersion: '1.1.0', samples: [{pnl:60},{pnl:-10},{pnl:50}] });
    const dec = ta.promotion({ champion, challenger, minTradeCount: 3, minExpectancyDelta: 1 });
    plot.line('__promotion', [dec.decision === 'promote_challenger' ? 1 : 0, dec.metricsDelta.expectancy], { color: '#000' });

    const sparseGate = ta.promotion({ champion: ta.expectancy({ samples: [{pnl:10}] }), challenger: ta.expectancy({ samples: [{pnl:20}] }), minTradeCount: 2 });
    plot.line('__unavailable', [
      sparseGate.decision === 'unavailable' ? 1 : 0,
      sparseGate.reasons.includes('champion_min_trade_count_not_met') ? 1 : 0,
      sparseGate.reasons.includes('challenger_min_trade_count_not_met') ? 1 : 0,
    ], { color: '#000' });
  }
`;

export default {
  name: 'expectancy.v1',
  cases: [
    {
      name: 'computes expectancy / payoff / PF / drawdown from closed samples',
      subject: SUBJECT,
      candles: [{ time: 1_700_000_000, open: 1, high: 1, low: 1, close: 1, volume: 1 }],
      check(result, assert) {
        const e = result.plots.find((p) => p.id === '__expectancy').values;
        // expectancy = 0.5 * 90 + 0.5 * -35 = 27.5
        assert.approx(e[0], 27.5, 1e-9);
        // payoff ratio = 90 / 35 ≈ 2.571428...
        assert.approx(e[1], 2.5714285714, 1e-6);
        // profit factor = 180 / 70 ≈ 2.571428...
        assert.approx(e[2], 2.5714285714, 1e-6);
        // win rate = 2 / 4 = 0.5
        assert.approx(e[3], 0.5, 1e-9);
        assert.equal(e[4], 4, 'trade count');
        assert.approx(e[5], 4.0, 1e-9, 'fees sum');
      },
    },
    {
      name: 'empty samples return status=unavailable, trade_count=0',
      subject: SUBJECT,
      candles: [{ time: 1_700_000_000, open: 1, high: 1, low: 1, close: 1, volume: 1 }],
      check(result, assert) {
        const e = result.plots.find((p) => p.id === '__empty').values;
        assert.equal(e[0], 1, 'should be unavailable');
        assert.equal(e[1], 0, 'trade_count 0');
      },
    },
    {
      name: 'promotion: challenger with better expectancy & no drawdown regression is promoted',
      subject: SUBJECT,
      candles: [{ time: 1_700_000_000, open: 1, high: 1, low: 1, close: 1, volume: 1 }],
      check(result, assert) {
        const p = result.plots.find((p) => p.id === '__promotion').values;
        assert.equal(p[0], 1, 'challenger should be promoted');
        assert(p[1] > 0, 'challenger expectancy should exceed champion');
      },
    },
    {
      name: 'promotion is unavailable when sample size is below min_trade_count',
      subject: SUBJECT,
      candles: [{ time: 1_700_000_000, open: 1, high: 1, low: 1, close: 1, volume: 1 }],
      check(result, assert) {
        const p = result.plots.find((p) => p.id === '__unavailable').values;
        assert.equal(p[0], 1, 'decision should be unavailable');
        assert.equal(p[1], 1, 'champion_min_trade_count_not_met reason');
        assert.equal(p[2], 1, 'challenger_min_trade_count_not_met reason');
      },
    },
  ],
};
