import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { priceSku } from './pricing.js';

const recipe = { mode: 'formula', multiplier: 1.25, addCents: 200, singleExtraCents: 100 };

test('rounds half cents up and calculates the single-unit surcharge', () => {
  assert.deepEqual(priceSku(1002, recipe), { group: 1453, single: 1553 });
  assert.deepEqual(priceSku(999, recipe), { group: 1449, single: 1549 });
});

test('supports four-place multipliers and fixed prices', () => {
  assert.deepEqual(priceSku(10_000, { ...recipe, multiplier: 1.0001 }), { group: 10201, single: 10301 });
  assert.deepEqual(priceSku(0, { mode: 'fixed', groupCents: 980, singleCents: 1180 }), { group: 980, single: 1180 });
});

test('rejects missing and invalid inputs', () => {
  for (const cost of [-1, 1.1, Infinity, '100']) assert.throws(() => priceSku(cost, recipe), /costCents/);
  for (const multiplier of [0, 100.1, 1.23456, '1.2']) {
    assert.throws(() => priceSku(100, { ...recipe, multiplier }), /multiplier/);
  }
  assert.throws(() => priceSku(100, { ...recipe, singleExtraCents: 0 }), /singleExtraCents/);
  assert.throws(() => priceSku(100, null), /pricing mode/);
});

test('enforces result limits and price ordering', () => {
  assert.throws(() => priceSku(1_000_000_000, recipe), /group/);
  assert.throws(() => priceSku(1_000_000_000, { ...recipe, multiplier: 1, addCents: 0 }), /single/);
  assert.throws(() => priceSku(1, { mode: 'fixed', groupCents: 500, singleCents: 400 }), /greater than group/);
});

test('CLI prints an interoperable JSON quote for each synthetic SKU', () => {
  const localPath = (name) => fileURLToPath(new URL(name, import.meta.url));
  const result = execFileSync(process.execPath, [localPath('cli.js'), localPath('example.json')], { encoding: 'utf8' });
  assert.deepEqual(JSON.parse(result), [
    { sku: 'DEMO-A', group: 1449, single: 1549 },
    { sku: 'DEMO-B', group: 1453, single: 1553 },
  ]);
  const failure = spawnSync(process.execPath, [localPath('cli.js')], { encoding: 'utf8' });
  assert.equal(failure.status, 1);
  assert.equal(failure.stdout, '');
  assert.match(failure.stderr, /Usage:/);
});
