import { describe, expect, it } from 'vitest';
import { documentOf, setDocument, starterDocument, withTex } from '../../src/model/document.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { canonicalJson, toKernelModel } from '../../src/model/kernel-json.ts';
import { cloneModel } from '../../src/model/types.ts';

describe('a model’s document (issue #96)', () => {
  const cistern = () => cloneModel(exampleById('cistern')!.model);

  it('starts as an elsarticle preprint named after the model, in standard LaTeX', () => {
    const tex = starterDocument(cistern()).tex;
    expect(tex).toMatch(/^\\documentclass\[preprint,12pt\]\{elsarticle\}/);
    expect(tex).toContain('\\title{Toilet cistern}');
    expect(tex).toContain('\\begin{abstract}');
    expect(tex).toContain('\\end{document}');
  });

  it('a model without a document gets the starter; one with a document keeps it', () => {
    const m = cistern();
    expect(documentOf(m)).toEqual(starterDocument(m));
    const edited = setDocument(m, { tex: 'Hello' });
    expect(documentOf(edited).tex).toBe('Hello');
    // setDocument returns a new model and leaves its input alone.
    expect(m._document).toBeUndefined();
  });

  it('an edit of the text is a new model; an unchanged text is no edit, and the .bib stays', () => {
    const m = setDocument(cistern(), { tex: 'A', bib: { refs: '@book{k,}' } });
    expect(withTex(m, 'A')).toBeNull();
    const edited = withTex(m, 'B')!;
    expect(edited._document).toEqual({ tex: 'B', bib: { refs: '@book{k,}' } });
    expect(m._document!.tex).toBe('A');
    // The starter is not stored until the text differs from it.
    const fresh = cistern();
    expect(withTex(fresh, starterDocument(fresh).tex)).toBeNull();
    expect(withTex(fresh, 'C')!._document).toEqual({ tex: 'C' });
  });

  it('travels with the model file and leaves the kernel JSON, so the model hash, alone', () => {
    const m = setDocument(cistern(), {
      tex: '\\documentclass{article}',
      bib: { refs: '@misc{a}' },
    });
    const back = parseModel(serialiseModel(m)).model;
    expect(back._document).toEqual({ tex: '\\documentclass{article}', bib: { refs: '@misc{a}' } });
    expect(canonicalJson(toKernelModel(m))).toBe(canonicalJson(toKernelModel(cistern())));
  });

  it('a file with a malformed document drops it rather than failing', () => {
    const raw = JSON.parse(serialiseModel(cistern()));
    raw._document = { tex: 42 };
    const r = parseModel(JSON.stringify(raw));
    expect(r.model._document).toBeUndefined();
  });
});
