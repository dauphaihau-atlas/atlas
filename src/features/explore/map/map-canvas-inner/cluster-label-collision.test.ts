import { describe, expect, test } from 'vitest';

import { clusterRadiusForCount } from '../map-config';
import {
  labelRect,
  labelTextSize,
  rectIntersectsCircle,
  type LabelRect,
} from './cluster-label-collision';

describe('cluster label collision', () => {
  test('matches the painted cluster radius step buckets', () => {
    expect(clusterRadiusForCount(1)).toBe(14);
    expect(clusterRadiusForCount(9)).toBe(14);
    expect(clusterRadiusForCount(10)).toBe(18);
    expect(clusterRadiusForCount(49)).toBe(18);
    expect(clusterRadiusForCount(50)).toBe(22);
    expect(clusterRadiusForCount(120)).toBe(22);
  });

  test('sizes labels with the label layer zoom interpolation', () => {
    expect(labelTextSize(2)).toBe(11);
    expect(labelTextSize(4)).toBe(11);
    expect(labelTextSize(7)).toBe(12);
    expect(labelTextSize(9)).toBe(13);
    expect(labelTextSize(12)).toBe(14);
    expect(labelTextSize(16)).toBe(14);
  });

  test('approximates a centered text box below the anchor', () => {
    const rect = labelRect({ x: 100, y: 50 }, 'Roma', 12);
    const width = 4 * 14 * 0.55;

    expect(rect.left).toBeCloseTo(100 - (width / 2));
    expect(rect.right).toBeCloseTo(100 + (width / 2));
    expect(rect.top).toBeCloseTo(50 + (14 * 0.9));
    expect(rect.bottom).toBeCloseTo(50 + (14 * 0.9) + 14);
  });

  test('does not flag a circle well outside the label', () => {
    const rect: LabelRect = {
      left: 0, right: 10, top: 0, bottom: 10,
    };

    expect(rectIntersectsCircle(rect, { x: 100, y: 100 }, 5)).toBe(false);
    expect(rectIntersectsCircle(rect, { x: -10, y: 5 }, 5)).toBe(false);
  });

  test('flags a circle that touches the box edge or corner', () => {
    const rect: LabelRect = {
      left: 0, right: 10, top: 0, bottom: 10,
    };

    expect(rectIntersectsCircle(rect, { x: 13, y: 5 }, 3)).toBe(true);
    expect(rectIntersectsCircle(rect, { x: 13, y: 13 }, 5)).toBe(true);
  });

  test('does not flag a circle just past the edge or corner', () => {
    const rect: LabelRect = {
      left: 0, right: 10, top: 0, bottom: 10,
    };

    expect(rectIntersectsCircle(rect, { x: 13.1, y: 5 }, 3)).toBe(false);
    expect(rectIntersectsCircle(rect, { x: 13, y: 13 }, 4)).toBe(false);
  });

  test('flags a circle whose center sits inside the box', () => {
    const rect: LabelRect = {
      left: 0, right: 10, top: 0, bottom: 10,
    };

    expect(rectIntersectsCircle(rect, { x: 5, y: 5 }, 1)).toBe(true);
  });
});
