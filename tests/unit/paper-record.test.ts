import { describe, expect, it } from 'vitest';
import {
  documentOf,
  keepRecord,
  paperImages,
  publishedModel,
  setDocument,
  starterDocument,
  withRecord,
} from '../../src/model/document.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { parseModel, serialiseModel } from '../../src/model/io.ts';
import { canonicalJson, toKernelModel } from '../../src/model/kernel-json.ts';
import { cloneModel } from '../../src/model/types.ts';

/** What goes with a paper's text: comments, versions, images (issue #170, ADR 0055). */
describe('a paper’s record', () => {
  const model = () => cloneModel(exampleById('cistern')!.model);
  const workspace = JSON.stringify({
    format: 'latex-emulator-backup',
    version: 1,
    createdAt: 0,
    documents: [{ id: 'paper', name: 'P' }, { id: 'letter' }],
    images: [
      { id: 'paper/a.png', documentId: 'paper', name: 'a.png', sha256: 'aa' },
      { id: 'letter/b.png', documentId: 'letter', name: 'b.png', sha256: 'bb' },
      { id: 'paper/x', documentId: 'paper', name: '../x', sha256: 'aa' },
    ],
    versions: [{ id: 'v1' }],
    comments: [{ documentId: 'paper', threads: ['private'] }],
  });
  const record = { bib: { refs: '@misc{a}' }, workspace, images: { aa: 'QQ==', bb: 'Qg==' } };

  it('is saved with the model and never reaches the kernel', () => {
    const m = withRecord(model(), record);
    expect(m._document).toEqual({ ...starterDocument(model()), ...record });
    expect(parseModel(serialiseModel(m)).model._document).toEqual(m._document);
    expect(canonicalJson(toKernelModel(m))).toBe(canonicalJson(toKernelModel(model())));
  });

  it('is the same model when nothing differs, and is dropped when emptied', () => {
    const m = withRecord(model(), record);
    expect(withRecord(m, structuredClone(record))).toBe(m);
    expect(withRecord(m, { bib: {}, images: {} })._document).toEqual(starterDocument(model()));
  });

  it('stays as it is now when the text is undone', () => {
    const before = setDocument(model(), { tex: 'A' });
    const now = withRecord(setDocument(model(), { tex: 'B' }), record);
    expect(keepRecord(now, before)._document).toEqual({ tex: 'A', ...record });
    // Undone to before the paper was the model's own.
    expect(documentOf(keepRecord(now, model())).workspace).toBe(workspace);
    // With nothing to keep, undo is as it was.
    expect(keepRecord(before, model())._document).toBeUndefined();
  });

  it('names the paper’s own images, and only names safe in a folder', () => {
    expect(paperImages({ tex: '', ...record })).toEqual({ 'a.png': 'QQ==' });
    expect(paperImages({ tex: '', workspace: '{', images: {} })).toEqual({});
    expect(paperImages({ tex: '' })).toEqual({});
  });

  it('is published without the author’s comments, versions and other documents', () => {
    const doc = publishedModel(withRecord(model(), record))._document!;
    expect(doc.bib).toEqual(record.bib);
    expect(paperImages(doc)).toEqual({ 'a.png': 'QQ==' });
    expect(Object.keys(doc.images!)).toEqual(['aa']);
    expect(doc.workspace).not.toContain('private');
    expect(JSON.parse(doc.workspace!)).not.toHaveProperty('versions');
    expect(doc.workspace).not.toContain('letter');
    const plain = setDocument(model(), { tex: 'A' });
    expect(publishedModel(plain)).toBe(plain);
  });
});
