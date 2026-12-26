import { describe, expect, test } from 'vitest';
import {
  MAX_EDGE,
  acceptImage,
  caseTitle,
  fitWithin,
  groupFiles,
  guessRole,
  normaliseCase,
  type PhotoCase,
} from '../../src/validate/photos.ts';

describe('photo sizing (FR-VAL-010)', () => {
  test('shrinks the long edge to the limit and keeps the aspect ratio', () => {
    expect(fitWithin(4032, 3024)).toEqual({ width: MAX_EDGE, height: 1200 });
    expect(fitWithin(3024, 4032)).toEqual({ width: 1200, height: MAX_EDGE });
  });

  test('never enlarges a small image', () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });

  test('rounds to whole pixels and never to zero', () => {
    expect(fitWithin(10_000, 3)).toEqual({ width: MAX_EDGE, height: 1 });
    expect(fitWithin(1601, 1000, 1600)).toEqual({ width: 1600, height: 999 });
  });
});

describe('which files are photos', () => {
  test('takes the image types a browser can decode', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
      expect(acceptImage({ name: 'x', type })).toEqual({ ok: true });
  });

  test('explains HEIC rather than dropping it', () => {
    const r = acceptImage({ name: 'IMG_0001.HEIC', type: '' });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.why).toMatch(/HEIC/);
  });

  test('refuses other files by name', () => {
    const r = acceptImage({ name: 'notes.pdf', type: 'application/pdf' });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.why).toContain('notes.pdf');
  });

  test('SVG is not a photo', () => {
    expect(acceptImage({ name: 'a.svg', type: 'image/svg+xml' }).ok).toBe(false);
  });
});

describe('what a photo shows, from its name', () => {
  test.each([
    ['fig2-6-diagram.jpg', 'diagram'],
    ['Fig 2.6 energy circuit.png', 'diagram'],
    ['fig2-6-program.jpg', 'listing'],
    ['fig2-6 BASIC listing.jpg', 'listing'],
    ['coefficients table.jpg', 'listing'],
    ['fig2-6-plot.jpg', 'plot'],
    ['fig2-6 graph.jpg', 'plot'],
    ['simulation results.jpg', 'plot'],
    ['IMG_0001.jpg', 'other'],
  ])('%s is a %s', (name, role) => {
    expect(guessRole(name)).toBe(role);
  });
});

describe('bulk upload groups a folder into cases', () => {
  test('files sharing a figure name become one case', () => {
    const groups = groupFiles([
      'fig2-6-diagram.jpg',
      'fig2-6-plot.jpg',
      'fig2-6-program.jpg',
      'fig3-1-diagram.jpg',
      'fig3-1-graph.jpg',
    ]);
    expect(groups).toEqual([
      { title: 'fig2-6', files: [0, 1, 2] },
      { title: 'fig3-1', files: [3, 4] },
    ]);
  });

  test('files with no role word are a case each', () => {
    expect(groupFiles(['IMG_0001.jpg', 'IMG_0002.jpg'])).toEqual([
      { title: 'IMG_0001', files: [0] },
      { title: 'IMG_0002', files: [1] },
    ]);
  });

  test('matching ignores case, spaces and separators', () => {
    expect(groupFiles(['Fig 2.6 Diagram.JPG', 'fig_2.6_plot.png'])).toEqual([
      { title: 'Fig 2.6', files: [0, 1] },
    ]);
  });

  test('a case title is the file name without its role word or extension', () => {
    expect(caseTitle('Pond model - plot.jpeg')).toBe('Pond model');
    expect(caseTitle('diagram.jpg')).toBe('diagram');
  });
});

describe('a stored case', () => {
  const good: PhotoCase = {
    id: 'c1',
    title: 'Pond',
    source: 'Odum and Odum (2000), Modeling for All Scales',
    figure: 'Fig. 2.6',
    page: '32',
    createdAt: '2026-12-22T00:00:00.000Z',
    photos: [
      {
        id: 'p1',
        name: 'a.jpg',
        role: 'diagram',
        type: 'image/jpeg',
        width: 1600,
        height: 1200,
        bytes: 1000,
        sha256: 'ab',
        addedAt: '2026-12-22T00:00:00.000Z',
      },
    ],
  };

  test('round-trips', () => {
    expect(normaliseCase(JSON.parse(JSON.stringify(good)))).toEqual(good);
  });

  test('keeps the model it built', () => {
    expect(normaliseCase({ ...good, modelId: 'm1' }).modelId).toBe('m1');
  });

  test('refuses a case with no id or title', () => {
    expect(() => normaliseCase({ ...good, id: '' })).toThrow();
    expect(() => normaliseCase({ ...good, title: '  ' })).toThrow(/title/);
    expect(() => normaliseCase(null)).toThrow();
  });

  test('drops photos it cannot read and fixes an unknown role', () => {
    const c = normaliseCase({
      ...good,
      photos: [{ id: 'x' }, { ...good.photos[0], role: 'selfie' }],
    });
    expect(c.photos).toHaveLength(1);
    expect(c.photos[0]?.role).toBe('other');
  });
});
