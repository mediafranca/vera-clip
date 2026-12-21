import type { ReferenceMetadata } from './reference';

export type CaptureAction = 'selection' | 'article';
export type CaptureKind = 'text-selection' | 'rich-selection' | 'page';
export type CaptureStatus = 'preview' | 'pending' | 'accepted';

export interface CaptureSource {
  url: string;
  canonicalUrl?: string;
  title: string;
  siteName?: string;
  language?: string;
  capturedAt: string;
}

export interface CaptureSelection {
  exact: string;
  prefix: string;
  suffix: string;
}

export interface CaptureAssetMeta {
  id: string;
  sourceUrl: string;
  alternativeText?: string;
  width?: number;
  height?: number;
}

export interface CaptureClassification {
  type: string;
  concepts: string[];
}

export interface CaptureSchema {
  version: number;
  properties: { kind: string; concepts: string };
  defaultType: string;
  types: string[];
}

export interface CaptureDraft {
  id: string;
  kind: CaptureKind;
  source: CaptureSource;
  content: string;
  selection?: CaptureSelection;
  assets: CaptureAssetMeta[];
  reference: ReferenceMetadata;
  classification: CaptureClassification;
  status: CaptureStatus;
}

export function createDraft(
  input: {
    kind: CaptureKind;
    url: string;
    title: string;
    content: string;
    canonicalUrl?: string;
    siteName?: string;
    language?: string;
    selection?: CaptureSelection;
    assets?: CaptureAssetMeta[];
    reference: ReferenceMetadata;
  },
  now = new Date(),
  id: string = crypto.randomUUID(),
): CaptureDraft {
  const content = input.content.trim();
  if (!content) throw new Error('empty_capture');
  return {
    id,
    kind: input.kind,
    source: {
      url: input.url,
      canonicalUrl: input.canonicalUrl,
      title: input.title,
      siteName: input.siteName,
      language: input.language,
      capturedAt: now.toISOString(),
    },
    content,
    selection: input.selection,
    assets: input.assets ?? [],
    reference: input.reference,
    classification: { type: 'Referencia', concepts: [] },
    status: 'preview',
  };
}

export function classifyDraft(
  draft: CaptureDraft,
  classification: { title?: string; type: string; concepts: string[] },
): CaptureDraft {
  if (draft.status !== 'preview') throw new Error('capture_not_in_preview');
  const type = classification.type.replace(/\s+/gu, ' ').trim();
  if (type === '') throw new Error('empty_capture_type');
  const title = (classification.title ?? draft.reference.title).replace(/\s+/gu, ' ').trim();
  if (title === '') throw new Error('empty_capture_title');
  if (title.length > 4_096) throw new Error('capture_title_too_long');
  const namedConcepts = new Map<string, string>();
  for (const entry of classification.concepts) {
    const value = entry.replace(/\s+/gu, ' ').trim();
    if (value !== '' && !namedConcepts.has(value.toLocaleLowerCase('es'))) {
      namedConcepts.set(value.toLocaleLowerCase('es'), value);
    }
  }
  const concepts = [...namedConcepts.values()];
  if (concepts.length > 24 || concepts.some((value) => value.length > 200)) {
    throw new Error('invalid_capture_concepts');
  }
  return { ...draft, reference: { ...draft.reference, title }, classification: { type, concepts } };
}

export function confirmDraft(draft: CaptureDraft): CaptureDraft {
  if (draft.status !== 'preview') throw new Error('capture_not_in_preview');
  return { ...draft, status: 'pending' };
}
