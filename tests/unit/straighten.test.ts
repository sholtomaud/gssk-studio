import { describe, expect, test } from 'vitest';
import {
  applyHomography,
  rectToQuad,
  quadProblem,
  startCorners,
  straightSize,
  warp,
  type Quad,
} from '../../src/validate/straighten.ts';

const TILTED: Quad = [
  [100, 80],
  [700, 140],
  [660, 560],
  [60, 480],
];

describe('straightening a photo by its corners (FR-VAL-012)', () => {
  test('the corners of the straight picture land on the corners picked', () => {
    const h = rectToQuad(600, 400, TILTED);
    const corners = [
      [0, 0],
      [600, 0],
      [600, 400],
      [0, 400],
    ] as const;
    corners.forEach((c, i) => {
      const p = applyHomography(h, c);
      expect(p[0]).toBeCloseTo(TILTED[i]![0], 6);
      expect(p[1]).toBeCloseTo(TILTED[i]![1], 6);
    });
  });

  test('straight lines stay straight, and the middle is where the diagonals cross', () => {
    const [x, y] = applyHomography(rectToQuad(600, 400, TILTED), [300, 200]);
    const on = (a: readonly number[], b: readonly number[]) =>
      (b[0]! - a[0]!) * (y - a[1]!) - (b[1]! - a[1]!) * (x - a[0]!);
    expect(on(TILTED[0], TILTED[2])).toBeCloseTo(0, 4);
    expect(on(TILTED[1], TILTED[3])).toBeCloseTo(0, 4);
  });

  test('takes the longer of each pair of opposite edges, within the photo limit', () => {
    expect(
      straightSize([
        [0, 0],
        [300, 0],
        [400, 200],
        [0, 100],
      ])
    ).toEqual({ width: 412, height: 224 });
    expect(
      straightSize([
        [0, 0],
        [3200, 0],
        [3200, 1600],
        [0, 1600],
      ])
    ).toEqual({ width: 1600, height: 800 });
  });

  test('refuses corners that cross, mirror or fold the picture', () => {
    expect(quadProblem(TILTED)).toBeNull();
    expect(quadProblem(startCorners(800, 600))).toBeNull();
    const [a, b, c, d] = TILTED;
    expect(quadProblem([b, a, c, d])).toMatch(/cross/);
    expect(quadProblem([b, a, d, c])).toMatch(/cross/);
    expect(quadProblem([a, b, [200, 150], d])).toMatch(/cross/);
    expect(quadProblem([a, a, a, a])).not.toBeNull();
  });

  test('corners given a quarter turn round turn the picture', () => {
    const [a, b, c, d] = TILTED;
    expect(quadProblem([b, c, d, a])).toBeNull();
  });

  test('copies pixels exactly when the corners are the whole picture', () => {
    const data = new Uint8ClampedArray(3 * 2 * 4).map((_, i) => (i % 4 === 3 ? 255 : i * 7));
    const out = warp(
      { data, width: 3, height: 2 },
      [
        [0, 0],
        [3, 0],
        [3, 2],
        [0, 2],
      ],
      3,
      2
    );
    expect([...out]).toEqual([...data]);
  });

  test('a tilted black frame fills the straightened picture', () => {
    const width = 80;
    const height = 60;
    const data = new Uint8ClampedArray(width * height * 4).fill(255);
    const q: Quad = [
      [10, 8],
      [70, 14],
      [66, 56],
      [6, 48],
    ];
    const inside = (x: number, y: number) =>
      q.every(([ax, ay], i) => {
        const [bx, by] = q[(i + 1) % 4]!;
        return (bx - ax) * (y - ay) - (by - ay) * (x - ax) >= 0;
      });
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        if (inside(x + 0.5, y + 0.5)) data.fill(0, (y * width + x) * 4, (y * width + x) * 4 + 3);
    const out = warp({ data, width, height }, q, 60, 40);
    for (let y = 2; y < 38; y++)
      for (let x = 2; x < 58; x++) expect(out[(y * 60 + x) * 4]).toBeLessThan(10);
  });
});
