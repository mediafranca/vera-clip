import { describe, expect, it } from 'vitest';
import { referenceFromMetadata } from '../lib/reference';

describe('bibliographic metadata', () => {
  it('recognises Highwire academic metadata and preserves citable fields', () => {
    const reference = referenceFromMetadata({
      url: 'https://journal.example/paper', title: 'Browser title', language: 'en',
      canonicalUrl: 'https://journal.example/paper', siteName: 'Journal Example', jsonLd: [],
      meta: [
        { name: 'citation_title', content: 'Designing Sovereign Memory' },
        { name: 'citation_author', content: 'Ada Lovelace' },
        { name: 'citation_author', content: 'Alan Kay' },
        { name: 'citation_journal_title', content: 'Journal of Humane Computing' },
        { name: 'citation_publication_date', content: '2026-11-03' },
        { name: 'citation_doi', content: 'https://doi.org/10.1234/vera.7' },
        { name: 'citation_keywords', content: 'memory; sovereignty, design' },
        { name: 'citation_abstract', content: 'A governed memory system.' },
      ],
    }, '2026-12-12T18:00:00.000Z');

    expect(reference).toEqual({
      kind: 'academic-article', title: 'Designing Sovereign Memory',
      url: 'https://journal.example/paper', canonicalUrl: 'https://journal.example/paper',
      authors: ['Ada Lovelace', 'Alan Kay'], publication: 'Journal of Humane Computing',
      publisher: undefined, publishedAt: '2026-11-03', doi: '10.1234/vera.7',
      abstract: 'A governed memory system.', keywords: ['memory', 'sovereignty', 'design'],
      language: 'en', accessedAt: '2026-12-12T18:00:00.000Z',
    });
  });

  it('reads ScholarlyArticle JSON-LD without depending on one publisher', () => {
    const reference = referenceFromMetadata({
      url: 'https://repository.example/item/1', title: 'Fallback', meta: [],
      jsonLd: [{
        '@type': 'ScholarlyArticle', headline: 'A paper', datePublished: '2025',
        author: [{ givenName: 'Herbert', familyName: 'Spencer' }],
        identifier: { propertyID: 'doi', value: '10.5555/example' },
        publisher: { name: 'Example Press' }, keywords: ['HCI', 'PKM'],
      }],
    }, '2026-12-12T18:00:00.000Z');
    expect(reference).toMatchObject({
      kind: 'academic-article', title: 'A paper', authors: ['Herbert Spencer'],
      publishedAt: '2025', doi: '10.5555/example', publisher: 'Example Press',
      keywords: ['HCI', 'PKM'],
    });
  });

  it('turns an ordinary page into a formal web reference', () => {
    const reference = referenceFromMetadata({
      url: 'https://example.com/story', title: 'Story', siteName: 'Example', language: 'es',
      meta: [{ name: 'description', content: 'Resumen de la página.' }], jsonLd: [],
    }, '2026-12-12T18:00:00.000Z');
    expect(reference).toMatchObject({
      kind: 'web-page', title: 'Story', publication: 'Example',
      abstract: 'Resumen de la página.', language: 'es', authors: [], keywords: [],
    });
  });
});
