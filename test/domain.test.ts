import { describe, expect, it } from 'vitest';
import { classifyDraft, confirmDraft, createDraft } from '../lib/domain';

const reference = {
  kind: 'web-page' as const,
  title: 'Fuente',
  url: 'https://example.com',
  authors: [],
  keywords: [],
  accessedAt: '2026-09-09T12:00:00.000Z',
};

describe('capture lifecycle', () => {
  it('prepares a traceable selection for preview', () => {
    const draft = createDraft({
      kind: 'text-selection', title: 'Fuente', url: 'https://example.com', content: ' texto ',
      selection: { exact: 'texto', prefix: 'antes ', suffix: ' después' }, reference,
    }, new Date('2026-09-09T12:00:00Z'), 'same-key');
    expect(draft).toMatchObject({ id: 'same-key', content: 'texto', status: 'preview', kind: 'text-selection' });
    expect(draft.source).toMatchObject({ url: 'https://example.com', title: 'Fuente' });
    expect(draft.selection).toMatchObject({ exact: 'texto' });
    expect(draft.classification).toEqual({ type: 'Referencia', concepts: [] });
  });

  it('rejects an empty capture', () => {
    expect(() => createDraft({ kind: 'page', title: 'Fuente', url: 'https://example.com', content: '   ', reference })).toThrow('empty_capture');
  });

  it('moves a preview to the pending delivery state without changing identity', () => {
    const draft = createDraft({ kind: 'page', title: 'Fuente', url: 'https://example.com', content: 'Texto', reference }, new Date(), 'stable-key');
    expect(confirmDraft(draft)).toMatchObject({ id: 'stable-key', status: 'pending' });
  });

  it('cannot confirm the same capture twice', () => {
    const draft = createDraft({ kind: 'text-selection', title: 'Fuente', url: 'https://example.com', content: 'Texto', reference });
    expect(() => confirmDraft(confirmDraft(draft))).toThrow('capture_not_in_preview');
  });

  it('includes source metadata when provided', () => {
    const draft = createDraft({
      kind: 'page', title: 'Título', url: 'https://example.com/art',
      content: 'Contenido', canonicalUrl: 'https://example.com/canonical',
      siteName: 'Ejemplo', language: 'es', reference,
    }, new Date('2026-12-01T12:00:00Z'));
    expect(draft.source).toEqual({
      url: 'https://example.com/art', canonicalUrl: 'https://example.com/canonical',
      title: 'Título', siteName: 'Ejemplo', language: 'es',
      capturedAt: '2026-12-01T12:00:00.000Z',
    });
  });

  it('normalizes the type and concepts chosen before confirmation', () => {
    const draft = createDraft({ kind: 'page', title: 'Fuente', url: 'https://example.com', content: 'Texto', reference });
    expect(classifyDraft(draft, {
      type: ' Organización ', concepts: [' accesibilidad ', 'Diseño', 'ACCESIBILIDAD', ''],
    }).classification).toEqual({ type: 'Organización', concepts: ['accesibilidad', 'Diseño'] });
  });

  it('edits the destination title while preserving source identity and the literal selection', () => {
    const draft = createDraft({ kind: 'text-selection', title: 'Original', url: 'https://example.com', content: 'Texto',
      reference, selection: { exact: 'Texto', prefix: 'antes', suffix: 'después' } });
    const edited = classifyDraft(draft, { title: '  Mi\n título ', type: 'Referencia', concepts: ['uno', 'UNO'] });
    expect(edited.reference).toEqual({ ...reference, title: 'Mi título' });
    expect(edited.source).toEqual(draft.source);
    expect(edited.selection).toEqual(draft.selection);
    expect(edited.id).toBe(draft.id);
    expect(() => classifyDraft(draft, { title: ' ', type: 'Referencia', concepts: [] })).toThrow('empty_capture_title');
    expect(() => classifyDraft(draft, { type: 'Referencia', concepts: ['x'.repeat(201)] })).toThrow('invalid_capture_concepts');
  });
});
