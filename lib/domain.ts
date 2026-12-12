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

export interface CaptureDraft {
  id: string;
  kind: CaptureKind;
  source: CaptureSource;
  content: string;
  selection?: CaptureSelection;
  assets: CaptureAssetMeta[];
  reference: ReferenceMetadata;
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
    status: 'preview',
  };
}

export function confirmDraft(draft: CaptureDraft): CaptureDraft {
  if (draft.status !== 'preview') throw new Error('capture_not_in_preview');
  return { ...draft, status: 'pending' };
}
