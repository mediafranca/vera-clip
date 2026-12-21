import type { CaptureAssetMeta, CaptureDraft, CaptureKind, CaptureSchema } from './domain';

export interface RemoteDelivery {
  baseUrl: string;
  installationId: string;
  credential: string;
}

export interface LocalDelivery {
  baseUrl: string;
  client: string;
  credential: string;
}

export interface ResolvedAsset {
  id: string;
  part: string;
  sourceUrl: string;
  mediaType: string;
  filename: string;
  alternativeText?: string;
  width?: number;
  height?: number;
  sha256: string;
  blob: Blob;
}

type Fetcher = typeof fetch;

export class CaptureRejected extends Error {}

async function captureAccepted(response: Response): Promise<boolean> {
  if ([409, 413, 422].includes(response.status)) {
    const body = await response.json().catch(() => null) as { error?: unknown } | null;
    throw new CaptureRejected(typeof body?.error === 'string' ? body.error : `VERA: ${response.status}`);
  }
  return response.ok;
}

function captureKindToServerKind(kind: CaptureKind): string {
  return kind === 'page' ? 'article' : 'selection';
}

function envelopeJson(draft: CaptureDraft, resolved: ResolvedAsset[]) {
  return {
    schema: 'vera.clip-envelope',
    version: 1,
    requestId: crypto.randomUUID(),
    idempotencyKey: draft.id,
    kind: captureKindToServerKind(draft.kind),
    title: draft.reference.title,
    url: draft.source.url,
    capturedAt: draft.source.capturedAt,
    content: draft.content,
    source: draft.source,
    selection: draft.selection ?? null,
    assets: resolved.map(a => ({
      id: a.id,
      part: a.part,
      sourceUrl: a.sourceUrl,
      mediaType: a.mediaType,
      filename: a.filename,
      alternativeText: a.alternativeText,
      width: a.width,
      height: a.height,
      sha256: a.sha256,
    })),
    reference: draft.reference,
    classification: draft.classification,
  };
}

async function readCaptureSchema(response: Response): Promise<CaptureSchema> {
  if (!response.ok) throw new Error(`capture_schema_${response.status}`);
  const schema = await response.json() as CaptureSchema;
  if (!Array.isArray(schema.types) || schema.types.some((type) => typeof type !== 'string' || !type.trim())
    || typeof schema.defaultType !== 'string' || !schema.defaultType.trim()) {
    throw new Error('invalid_capture_schema');
  }
  return schema;
}

export async function captureSchemaLocally(
  target: LocalDelivery,
  fetcher: Fetcher = fetch,
): Promise<CaptureSchema> {
  return readCaptureSchema(await fetcher(`${target.baseUrl.replace(/\/$/, '')}/captures/schema`, {
    headers: {
      authorization: `Bearer ${target.credential}`,
      'x-vera-client': target.client,
    },
  }));
}

export async function captureSchemaRemotely(
  target: RemoteDelivery,
  fetcher: Fetcher = fetch,
): Promise<CaptureSchema> {
  return readCaptureSchema(await fetcher(
    `${target.baseUrl.replace(/\/$/, '')}/v/${encodeURIComponent(target.installationId)}/captures/schema`,
    { headers: { authorization: `Bearer ${target.credential}` } },
  ));
}

async function hashBlob(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer();
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

const EXT_MAP: Record<string, string> = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif',
  'image/webp': 'webp', 'image/svg+xml': 'svg', 'image/avif': 'avif',
};

export async function resolveAssets(
  assets: CaptureAssetMeta[],
  fetcher: Fetcher = fetch,
): Promise<ResolvedAsset[]> {
  const resolved: ResolvedAsset[] = [];
  for (const asset of assets) {
    try {
      const res = await fetcher(asset.sourceUrl);
      if (!res.ok) continue;
      const blob = await res.blob();
      const mediaType = blob.type || 'application/octet-stream';
      const ext = EXT_MAP[mediaType] || mediaType.split('/')[1]?.split('+')[0] || 'bin';
      resolved.push({
        id: asset.id,
        part: `asset.${asset.id}`,
        sourceUrl: asset.sourceUrl,
        mediaType,
        filename: `${asset.id}.${ext}`,
        alternativeText: asset.alternativeText,
        width: asset.width,
        height: asset.height,
        sha256: await hashBlob(blob),
        blob,
      });
    } catch { /* skip unfetchable assets */ }
  }
  return resolved;
}

function buildBody(
  draft: CaptureDraft,
  resolved: ResolvedAsset[],
): { body: BodyInit; contentType?: string } {
  if (resolved.length === 0) {
    return {
      body: JSON.stringify(envelopeJson(draft, [])),
      contentType: 'application/json',
    };
  }
  const form = new FormData();
  form.append('capture', new Blob(
    [JSON.stringify(envelopeJson(draft, resolved))],
    { type: 'application/json' },
  ));
  for (const a of resolved) form.append(a.part, a.blob, a.filename);
  return { body: form };
}

export async function deliverLocally(
  draft: CaptureDraft,
  target: LocalDelivery,
  resolved: ResolvedAsset[] = [],
  fetcher: Fetcher = fetch,
): Promise<boolean> {
  const { body, contentType } = buildBody(draft, resolved);
  const headers: Record<string, string> = {
    authorization: `Bearer ${target.credential}`,
    'x-vera-client': target.client,
  };
  if (contentType) headers['content-type'] = contentType;
  const response = await fetcher(`${target.baseUrl.replace(/\/$/, '')}/captures`, {
    method: 'POST', headers, body,
  });
  return captureAccepted(response);
}

export async function deliverRemotely(
  draft: CaptureDraft,
  target: RemoteDelivery,
  resolved: ResolvedAsset[] = [],
  fetcher: Fetcher = fetch,
): Promise<boolean> {
  const baseUrl = target.baseUrl.replace(/\/$/, '');
  const { body, contentType } = buildBody(draft, resolved);
  const headers: Record<string, string> = {
    authorization: `Bearer ${target.credential}`,
  };
  if (contentType) headers['content-type'] = contentType;
  const response = await fetcher(
    `${baseUrl}/v/${encodeURIComponent(target.installationId)}/captures`,
    { method: 'POST', headers, body },
  );
  return captureAccepted(response);
}
