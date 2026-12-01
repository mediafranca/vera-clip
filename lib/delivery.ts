import type { CaptureDraft } from './domain';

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

type Fetcher = typeof fetch;

function envelope(draft: CaptureDraft) {
  return {
    schema: 'vera.clip-envelope',
    version: 1,
    requestId: crypto.randomUUID(),
    idempotencyKey: draft.id,
    kind: draft.kind,
    source: draft.source,
    content: {
      format: 'markdown',
      markdown: draft.content,
    },
    selection: draft.selection ?? null,
    assets: [],
  };
}

export async function deliverLocally(
  draft: CaptureDraft,
  target: LocalDelivery,
  fetcher: Fetcher = fetch,
): Promise<boolean> {
  const response = await fetcher(`${target.baseUrl.replace(/\/$/, '')}/captures`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${target.credential}`,
      'content-type': 'application/json',
      'x-vera-client': target.client,
    },
    body: JSON.stringify(envelope(draft)),
  });
  return response.ok;
}

export async function deliverRemotely(
  draft: CaptureDraft,
  target: RemoteDelivery,
  fetcher: Fetcher = fetch,
): Promise<boolean> {
  const baseUrl = target.baseUrl.replace(/\/$/, '');
  const response = await fetcher(
    `${baseUrl}/v/${encodeURIComponent(target.installationId)}/captures`,
    {
      method: 'POST',
      headers: {
        authorization: `Bearer ${target.credential}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify(envelope(draft)),
    },
  );
  return response.ok;
}
