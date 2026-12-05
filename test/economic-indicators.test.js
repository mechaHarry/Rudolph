const assert = require('node:assert/strict');
const test = require('node:test');
const loadModule = require('./load-theme.cjs');

const { readFedTarget, readInflation } = loadModule('src/data/economicIndicators.ts');

test('inflation uses the latest exact 12-month comparison and skips missing base months', () => {
  const csv = 'observation_date,CPIAUCNS\n2025-09-01,300\n2025-10-01,\n2026-09-01,309\n2026-10-01,312\n';
  const reading = readInflation(csv);
  assert.equal(reading.date, '2026-09-01');
  assert.equal(reading.value, '3.0%');
  assert.throws(() => readInflation('observation_date,CPIAUCNS\n2026-10-01,312'), /Missing comparable CPI/);
});

test('Fed bounds must come from the same daily observation', () => {
  const csv = 'observation_date,DFEDTARL,DFEDTARU\n2026-12-01,3.50,3.75\n2026-12-02,,4.00\n2026-12-03,3.75,.\n';
  const reading = readFedTarget(csv);
  assert.equal(reading.date, '2026-12-01');
  assert.equal(reading.value, '3.50–3.75%');
});
