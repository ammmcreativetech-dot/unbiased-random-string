import test from 'node:test';
import assert from 'node:assert/strict';
import { randomString, randomId, randomCode, UNAMBIGUOUS, ALPHANUMERIC } from '../dist/index.js';

test('correct length and charset', () => {
  const s = randomString(32);
  assert.equal(s.length, 32);
  for (const c of s) assert.ok(UNAMBIGUOUS.includes(c), `unexpected char: ${c}`);
});

test('randomId uses the full alphanumeric set', () => {
  const s = randomId(40);
  assert.equal(s.length, 40);
  for (const c of s) assert.ok(ALPHANUMERIC.includes(c));
});

test('randomCode is uppercase + digits, unambiguous', () => {
  const s = randomCode(6);
  assert.equal(s.length, 6);
  assert.match(s, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
});

test('no collisions across 5000 draws', () => {
  const set = new Set();
  for (let i = 0; i < 5000; i++) set.add(randomString(12));
  assert.equal(set.size, 5000);
});

test('uniform distribution — rejection sampling kills modulo bias', () => {
  // 7 symbols: 256 % 7 !== 0, so a naive `byte % 7` would over-represent A..D.
  const chars = 'ABCDEFG';
  const counts = Object.create(null);
  for (const c of randomString(70_000, chars)) counts[c] = (counts[c] ?? 0) + 1;
  const values = Object.values(counts);
  const spread = Math.max(...values) - Math.min(...values);
  // mean is 10_000 per symbol; an unbiased generator stays within a few hundred
  assert.ok(spread < 1200, `distribution spread too wide (${spread}) — possible bias`);
});

test('rejects invalid arguments', () => {
  assert.throws(() => randomString(-1));
  assert.throws(() => randomString(5, 'x'));
});
