import { describe, expect, it } from 'vitest';
import {
  CaptureRejected, captureSchemaLocally, captureSchemaRemotely, deliverLocally, deliverRemotely, resolveAssets,
  type ResolvedAsset,
} from '../lib/delivery';
import type { CaptureDraft } from '../lib/domain';
import { normalizeLocalDelivery, normalizeRemoteDelivery } from '../lib/config';
import { classifyDraft, confirmDraft } from '../lib/domain';

const draft: CaptureDraft = {
  id: 'stable-capture',
  kind: 'text-selection',
  source: {
    url: 'https://example.com/article',
    title: 'Fuente',
    capturedAt: '2026-09-16T12:00:00.000Z',
  },
  content: 'Texto',
  selection: { exact: 'Texto', prefix: 'antes ', suffix: ' después' },
  assets: [],
  reference: {
    kind: 'web-page', title: 'Fuente', url: 'https://example.com/article',
    authors: [], keywords: [], accessedAt: '2026-09-16T12:00:00.000Z',
  },
  classification: { type: 'Organización', concepts: ['accesibilidad', 'diseño'] },
  status: 'pending',
};

describe('capture delivery', () => {
  it('surfaces a permanent refusal for correction instead of treating it as offline', async () => {
    const fetcher: typeof fetch = async () => Response.json({ error: 'la captura supera 500 bloques' }, { status: 413 });
    await expect(deliverLocally(draft, {
      baseUrl: 'http://localhost:4173', client: 'vera-clip', credential: 'secret',
    }, [], fetcher)).rejects.toThrow(CaptureRejected);
    await expect(deliverRemotely(draft, {
      baseUrl: 'https://conecta.mediafranca.net', installationId: 'one', credential: 'secret',
    }, [], fetcher)).rejects.toThrow('la captura supera 500 bloques');
  });
  it('sends the reviewed page title and keeps the original title in provenance', async () => {
    const pending = confirmDraft(classifyDraft({ ...draft, status: 'preview' }, {
      title: 'Título revisado', type: 'Referencia', concepts: ['diseño'],
    }));
    const fetcher: typeof fetch = async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      expect(body.title).toBe('Título revisado');
      expect(body.reference.title).toBe('Título revisado');
      expect(body.source.title).toBe('Fuente');
      expect(body.idempotencyKey).toBe(draft.id);
      return new Response(null, { status: 202 });
    };
    await deliverLocally(pending, { baseUrl: 'http://localhost:4173', client: 'vera-clip', credential: 'secret' }, [], fetcher);
  });
  it('sends the v1 envelope with idempotency key on the local route', async () => {
    const calls: Array<[RequestInfo | URL, RequestInit | undefined]> = [];
    const fetcher: typeof fetch = async (input, init) => {
      calls.push([input, init]);
      return new Response(null, { status: 202 });
    };
    await expect(deliverLocally(draft, {
      baseUrl: 'http://127.0.0.1:4173',
      client: 'vera-clip',
      credential: 'local-capture-secret',
    }, [], fetcher)).resolves.toBe(true);
    expect(calls[0]).toEqual([
      'http://127.0.0.1:4173/captures',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          authorization: 'Bearer local-capture-secret',
          'x-vera-client': 'vera-clip',
        }),
      }),
    ]);
    const body = JSON.parse(String(calls[0]?.[1]?.body));
    expect(body).toMatchObject({
      schema: 'vera.clip-envelope',
      version: 1,
      idempotencyKey: 'stable-capture',
      kind: 'selection',
      title: 'Fuente',
      url: 'https://example.com/article',
      capturedAt: expect.any(String),
      content: 'Texto',
      source: { url: 'https://example.com/article', title: 'Fuente' },
      assets: [],
      reference: expect.objectContaining({ kind: 'web-page', accessedAt: expect.any(String) }),
      classification: { type: 'Organización', concepts: ['accesibilidad', 'diseño'] },
    });
    expect(body.requestId).toBeDefined();
    expect(body.selection).toMatchObject({ exact: 'Texto' });
  });

  it('reads the governed capture schema without opening the corpus', async () => {
    const schema = {
      version: 1, properties: { kind: 'tipo', concepts: 'concepto' },
      defaultType: 'Referencia', types: ['Referencia', 'Organización'],
    };
    const calls: string[] = [];
    const fetcher: typeof fetch = async (input) => {
      calls.push(String(input)); return Response.json(schema);
    };
    await expect(captureSchemaLocally({
      baseUrl: 'http://127.0.0.1:4173', client: 'vera-clip', credential: 'local-secret',
    }, fetcher)).resolves.toEqual(schema);
    await expect(captureSchemaRemotely({
      baseUrl: 'https://conecta.mediafranca.net', installationId: 'vera/uno', credential: 'relay-secret',
    }, fetcher)).resolves.toEqual(schema);
    expect(calls).toEqual([
      'http://127.0.0.1:4173/captures/schema',
      'https://conecta.mediafranca.net/v/vera%2Funo/captures/schema',
    ]);
  });

  it('rejects malformed type choices at the schema boundary', async () => {
    const fetcher: typeof fetch = async () => Response.json({ defaultType: 'Referencia', types: ['Referencia', {}] });
    await expect(captureSchemaLocally({ baseUrl: 'http://localhost:4173', client: 'vera-clip', credential: 'secret' }, fetcher))
      .rejects.toThrow('invalid_capture_schema');
  });

  it('sends the v1 envelope through Vera Conecta', async () => {
    const calls: Array<[RequestInfo | URL, RequestInit | undefined]> = [];
    const fetcher: typeof fetch = async (input, init) => {
      calls.push([input, init]);
      return new Response(null, { status: 202 });
    };
    await expect(deliverRemotely(draft, {
      baseUrl: 'https://conecta.mediafranca.net/',
      installationId: 'vera/uno',
      credential: 'capture-secret',
    }, [], fetcher)).resolves.toBe(true);

    expect(calls[0]).toEqual([
      'https://conecta.mediafranca.net/v/vera%2Funo/captures',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ authorization: 'Bearer capture-secret' }),
      }),
    ]);
    const body = JSON.parse(String(calls[0]?.[1]?.body));
    expect(body).toMatchObject({ schema: 'vera.clip-envelope', version: 1, idempotencyKey: 'stable-capture' });
  });
});

describe('asset resolution', () => {
  it('resolves images and computes sha256', async () => {
    const png1px = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    const fetcher: typeof fetch = async () =>
      new Response(png1px, { headers: { 'content-type': 'image/png' } });

    const resolved = await resolveAssets(
      [{ id: 'image-0', sourceUrl: 'https://example.com/photo.png', alternativeText: 'foto' }],
      fetcher,
    );
    expect(resolved).toHaveLength(1);
    expect(resolved[0]).toMatchObject({
      id: 'image-0',
      part: 'asset.image-0',
      mediaType: 'image/png',
      filename: 'image-0.png',
      alternativeText: 'foto',
    });
    expect(resolved[0]!.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(resolved[0]!.blob).toBeInstanceOf(Blob);
  });

  it('skips assets that fail to fetch', async () => {
    const fetcher: typeof fetch = async () => new Response(null, { status: 404 });
    const resolved = await resolveAssets(
      [{ id: 'image-0', sourceUrl: 'https://example.com/gone.png' }],
      fetcher,
    );
    expect(resolved).toHaveLength(0);
  });
});

describe('multipart delivery', () => {
  it('sends FormData when resolved assets are present', async () => {
    const calls: Array<[RequestInfo | URL, RequestInit | undefined]> = [];
    const fetcher: typeof fetch = async (input, init) => {
      calls.push([input, init]);
      return new Response(null, { status: 202 });
    };
    const richDraft: CaptureDraft = {
      ...draft,
      kind: 'rich-selection',
      assets: [{ id: 'image-0', sourceUrl: 'https://example.com/photo.png' }],
    };
    const resolved: ResolvedAsset[] = [{
      id: 'image-0', part: 'asset.image-0', sourceUrl: 'https://example.com/photo.png',
      mediaType: 'image/png', filename: 'image-0.png', sha256: 'abc'.padEnd(64, '0'),
      blob: new Blob([new Uint8Array(8)], { type: 'image/png' }),
    }];

    await expect(deliverLocally(richDraft, {
      baseUrl: 'http://127.0.0.1:4173', client: 'vera-clip', credential: 'secret',
    }, resolved, fetcher)).resolves.toBe(true);

    const sentBody = calls[0]?.[1]?.body;
    expect(sentBody).toBeInstanceOf(FormData);
    const form = sentBody as FormData;
    expect(form.has('capture')).toBe(true);
    expect(form.has('asset.image-0')).toBe(true);

    const headers = calls[0]?.[1]?.headers as Record<string, string>;
    expect(headers['content-type']).toBeUndefined();
  });
});

describe('local destination configuration', () => {
  it('accepts loopback Vera and trims the delegated capability', () => {
    expect(normalizeLocalDelivery({
      baseUrl: ' http://127.0.0.1:4173/ ',
      client: ' vera-clip ',
      credential: ' local-secret ',
    })).toEqual({
      baseUrl: 'http://127.0.0.1:4173',
      client: 'vera-clip',
      credential: 'local-secret',
    });
  });

  it('accepts a directly reachable Vera over HTTPS', () => {
    expect(normalizeLocalDelivery({
      baseUrl: 'https://vera.tuatara-carat.ts.net/', client: 'vera-clip', credential: 'secret',
    })).toEqual({
      baseUrl: 'https://vera.tuatara-carat.ts.net', client: 'vera-clip', credential: 'secret',
    });
  });

  it('does not mistake Vera Conecta for a direct Vera', () => {
    expect(() => normalizeLocalDelivery({
      baseUrl: 'https://conecta.mediafranca.net', client: 'vera-clip', credential: 'secret',
    })).toThrow('relay_is_not_vera');
  });

  it('rejects insecure non-local Vera URLs', () => {
    expect(() => normalizeLocalDelivery({
      baseUrl: 'http://vera.example', client: 'vera-clip', credential: 'secret',
    })).toThrow('insecure_vera_url');
  });
});

describe('remote destination configuration', () => {
  it('normalizes the governed relay target', () => {
    const target = normalizeRemoteDelivery({
      baseUrl: ' https://conecta.mediafranca.net/ ',
      installationId: ' vera-1 ',
      credential: ' capture-secret ',
    });
    expect(target).toEqual({
      baseUrl: 'https://conecta.mediafranca.net',
      installationId: 'vera-1',
      credential: 'capture-secret',
    });
  });

  it('rejects an insecure remote relay', () => {
    expect(() => normalizeRemoteDelivery({
      baseUrl: 'http://conecta.example', installationId: 'vera-1', credential: 'secret',
    })).toThrow('insecure_relay_url');
  });

  it('rejects an ungoverned relay even when it uses HTTPS', () => {
    expect(() => normalizeRemoteDelivery({
      baseUrl: 'https://another-relay.example', installationId: 'vera-1', credential: 'secret',
    })).toThrow('unsupported_relay_url');
  });
});
