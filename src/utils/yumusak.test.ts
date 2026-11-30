import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SHAPE_DEFS,
  SHAPE_POINTS,
  blendRadii,
  getShapeRadii,
  polyRadius,
} from './shapes';
import { computeDarkTone, hexToRgb, mixRgbCss } from './colors';
import {
  easeInOutCubic,
  easeOutBack,
  stepSpring,
  stepStretchIndicator,
} from './physics';
import { filterVideos, formatCountTr, formatDuration, getNextQueueIndex } from './format';
import { INITIAL_VIDEOS } from '../data/catalog';

test('shape definitions preserve target point count and positive finite radii', () => {
  for (const def of SHAPE_DEFS) {
    assert.equal(def.r.length, SHAPE_POINTS);
    let sum = 0;
    for (let i = 0; i < def.r.length; i++) {
      assert.ok(Number.isFinite(def.r[i]) && def.r[i] > 0.4 && def.r[i] < 1.5);
      sum += def.r[i];
    }
    const mean = sum / def.r.length;
    assert.ok(mean >= 0.85 && mean <= 0.95, `${def.id} mean ${mean} out of range`);
  }
  assert.ok(polyRadius(4, 0) > 0.5);
});

test('blendRadii interpolates smoothly between circle and star', () => {
  const a = getShapeRadii('circ');
  const b = getShapeRadii('burst');
  const mid = blendRadii(a, b, 0.5);
  assert.equal(mid.length, a.length);
  for (let i = 0; i < mid.length; i++) {
    assert.ok(Math.abs(mid[i] - (a[i] + b[i]) / 2) < 1e-6);
  }
});

test('color helpers compute dark tone with preserved hue and dark luminance', () => {
  assert.deepEqual(hexToRgb('#a3f0f0'), [163, 240, 240]);
  const dark = computeDarkTone('#a3f0f0');
  assert.ok(dark[0] < 40 && dark[2] > dark[0]);
  assert.equal(mixRgbCss([0, 0, 0], [100, 200, 50], 0.5), 'rgb(50,100,25)');
});

test('spring physics reaches target and reduced motion snaps immediately', () => {
  const s = { x: 0, v: 0 };
  for (let i = 0; i < 120; i++) {
    stepSpring(s, 1, 1 / 60, 200, 0.55, 1, false);
  }
  assert.ok(Math.abs(s.x - 1) < 0.01);

  const snap = { x: 0, v: 5 };
  stepSpring(snap, 1, 0.016, 200, 0.55, 1, true);
  assert.equal(snap.x, 1);
  assert.equal(snap.v, 0);
});

test('stretch indicator moves leading edge faster than trailing edge', () => {
  const ind = { L: 0, R: 100, vl: 0, vr: 0, tl: 200, tr: 300, dir: 1 as const };
  stepStretchIndicator(ind, 0.05, 1, 0.7, false);
  assert.ok(ind.R - 100 > ind.L - 0);
  assert.ok(easeInOutCubic(0.5) === 0.5);
  assert.ok(easeOutBack(1) === 1);
});

test('formatters and queue navigation behave deterministically', () => {
  assert.equal(formatDuration(263), '4:23');
  assert.equal(formatDuration(6035), '1:40:35');
  assert.equal(formatCountTr(415000), '415 B');
  assert.equal(formatCountTr(1300000), '1,3 Mn');
  const results = filterVideos(INITIAL_VIDEOS, 'Blender');
  assert.ok(results.length >= 4);
  assert.equal(getNextQueueIndex(5, 2, 2, false), 2);
  assert.equal(getNextQueueIndex(5, 4, 1, false), 0);
});
