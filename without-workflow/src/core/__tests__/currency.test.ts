import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatIDR,
  parseIDRInput,
  parsePercentInput,
  sanitizeNonNegativeInt,
  sanitizePercent,
  sanitizeQuantity,
} from '../currency.ts';

test('formatIDR formats integers cleanly without decimals', () => {
  assert.equal(formatIDR(0), 'Rp 0');
  assert.equal(formatIDR(25000), 'Rp 25.000');
  assert.equal(formatIDR(1250000), 'Rp 1.250.000');
  assert.equal(formatIDR(-5000), '-Rp 5.000');
});

test('sanitizeNonNegativeInt handles NaN, Infinity, negative, and floats', () => {
  assert.equal(sanitizeNonNegativeInt(Number.NaN), 0);
  assert.equal(sanitizeNonNegativeInt(Number.POSITIVE_INFINITY), 0);
  assert.equal(sanitizeNonNegativeInt(-1500), 0);
  assert.equal(sanitizeNonNegativeInt(12500.9), 12500);
  assert.equal(sanitizeNonNegativeInt(999_999_999_999_999), 1_000_000_000_000);
});

test('sanitizeQuantity enforces integer >= 1', () => {
  assert.equal(sanitizeQuantity(0), 1);
  assert.equal(sanitizeQuantity(-3), 1);
  assert.equal(sanitizeQuantity(Number.NaN), 1);
  assert.equal(sanitizeQuantity(3.8), 3);
});

test('sanitizePercent & parsePercentInput handle decimals and bounds', () => {
  assert.equal(sanitizePercent(-5), 0);
  assert.equal(sanitizePercent(10.555), 10.56);
  assert.equal(parsePercentInput('10,5%'), 10.5);
  assert.equal(parsePercentInput('abc'), 0);
});

test('parseIDRInput strips formatting safely', () => {
  assert.equal(parseIDRInput('Rp 25.000'), 25000);
  assert.equal(parseIDRInput(''), 0);
  assert.equal(parseIDRInput('-1000'), 1000);
});
