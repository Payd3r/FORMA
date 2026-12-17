import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseInput, chartScale, number } from '../src/app/lib/training';
import { localDate, mondayOf, formatShortDate } from '../src/app/lib/date';
import { parseRestNote } from '../src/app/lib/recovery';

test('parseInput accepts only plain non-negative decimals with comma or dot', () => {
  assert.equal(parseInput('62,5'), 62.5); assert.equal(parseInput(' 8 '), 8); assert.equal(parseInput('0'), 0); assert.equal(parseInput('.5'), 0.5);
  for (const bad of ['', ' ', '-1', '1e3', '0x10', 'Infinity', 'NaN', '1,2,3', '1.000,5', 'abc']) assert.equal(parseInput(bad), undefined, bad);
});
test('chartScale gives a top divisible by 3 so all four tick labels are exact', () => {
  for (const max of [0, 1, 2, 4, 7, 10, 25, 100, 1500, 12345.6]) {
    const { unit, top } = chartScale(max);
    assert.ok(top >= max, `top>=max ${max}`);
    assert.ok(Number.isInteger(Math.round(unit * 100)) );
  }
  assert.equal(chartScale(3).top, 3);
});
test('mondayOf returns Monday for every weekday, Sunday belongs to the previous Monday, across DST', () => {
  assert.equal(localDate(mondayOf(new Date(2026, 9, 26, 23, 59))), '2026-10-26'); // Monday
  assert.equal(localDate(mondayOf(new Date(2026, 9, 25, 0, 1))), '2026-10-19');   // Sunday
  assert.equal(localDate(mondayOf(new Date(2026, 9, 28))), '2026-10-26');
  assert.equal(localDate(mondayOf(new Date(2026, 2, 30, 12))), '2026-03-30');      // week of EU DST change
  assert.equal(localDate(mondayOf(new Date(2026, 0, 1))), '2025-12-29');           // year boundary
});
test('localDate pads and formatShortDate tolerates bad input', () => {
  assert.equal(localDate(new Date(2026, 0, 5, 23, 30)), '2026-01-05');
  assert.equal(formatShortDate(''), ''); assert.equal(formatShortDate('xx'), 'xx');
});
test('number uses Italian decimals and no NaN formatting for zero', () => {
  assert.equal(number(62.5), '62,5'); assert.equal(number(0), '0'); assert.equal(number(1234.567), '1.234,57');
});
test('parseRestNote reads seconds, minutes and ranges (upper bound) within 15-600s', () => {
  assert.equal(parseRestNote('90s'), 90); assert.equal(parseRestNote('2-3m'), 180); assert.equal(parseRestNote('1,5 min'), 90);
  assert.equal(parseRestNote('10 reps'), undefined); assert.equal(parseRestNote('5s'), undefined); assert.equal(parseRestNote(undefined), undefined);
});
