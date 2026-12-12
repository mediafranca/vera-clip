export type ReferenceKind = 'web-page' | 'academic-article';

export interface ReferenceMetadata {
  kind: ReferenceKind;
  title: string;
  url: string;
  canonicalUrl?: string;
  authors: string[];
  publication?: string;
  publisher?: string;
  publishedAt?: string;
  doi?: string;
  abstract?: string;
  keywords: string[];
  language?: string;
  accessedAt: string;
}

export interface PageMetadataInput {
  url: string;
  title: string;
  canonicalUrl?: string;
  siteName?: string;
  language?: string;
  meta: Array<{ name: string; content: string }>;
  jsonLd: unknown[];
}

const clean = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const one = value.replace(/\s+/g, ' ').trim();
  return one === '' ? undefined : one;
};

const unique = (values: Array<string | undefined>): string[] => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const one = clean(value);
    if (one === undefined) continue;
    const key = one.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(one);
  }
  return out;
};

const splitTerms = (value: string | undefined): string[] =>
  value === undefined ? [] : value.split(/[;,]/).map(clean).filter((one): one is string => one !== undefined);

const record = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;

function flattenedJsonLd(values: unknown[]): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) { value.forEach(visit); return; }
    const one = record(value);
    if (one === null) return;
    out.push(one);
    if (one['@graph'] !== undefined) visit(one['@graph']);
  };
  values.forEach(visit);
  return out;
}

function typeNames(value: unknown): string[] {
  return (Array.isArray(value) ? value : [value])
    .map(clean)
    .filter((one): one is string => one !== undefined)
    .map((one) => one.toLocaleLowerCase());
}

function authorNames(value: unknown): string[] {
  const values = Array.isArray(value) ? value : [value];
  return unique(values.flatMap((entry) => {
    const direct = clean(entry);
    if (direct !== undefined) return [direct];
    const one = record(entry);
    if (one === null) return [];
    const named = clean(one.name);
    if (named !== undefined) return [named];
    const given = clean(one.givenName);
    const family = clean(one.familyName);
    return [clean([given, family].filter(Boolean).join(' '))];
  }));
}

function named(value: unknown): string | undefined {
  const direct = clean(value);
  if (direct !== undefined) return direct;
  if (Array.isArray(value)) return value.map(named).find((one) => one !== undefined);
  return clean(record(value)?.name);
}

function doiFrom(value: unknown): string | undefined {
  const values = Array.isArray(value) ? value : [value];
  for (const entry of values) {
    const direct = clean(entry);
    if (direct !== undefined && /(?:doi\.org\/|^10\.\d{4,9}\/)/i.test(direct)) {
      return direct.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
    }
    const one = record(entry);
    if (one !== null && /doi/i.test(clean(one.propertyID) ?? '')) {
      const found = doiFrom(one.value);
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

export function referenceFromMetadata(input: PageMetadataInput, accessedAt: string): ReferenceMetadata {
  const meta = new Map<string, string[]>();
  for (const entry of input.meta) {
    const name = clean(entry.name)?.toLocaleLowerCase();
    const content = clean(entry.content);
    if (name === undefined || content === undefined) continue;
    meta.set(name, [...(meta.get(name) ?? []), content]);
  }
  const first = (...names: string[]): string | undefined =>
    names.flatMap((name) => meta.get(name.toLocaleLowerCase()) ?? [])[0];
  const all = (...names: string[]): string[] =>
    names.flatMap((name) => meta.get(name.toLocaleLowerCase()) ?? []);

  const nodes = flattenedJsonLd(input.jsonLd);
  const academic = nodes.find((one) => typeNames(one['@type']).some((type) =>
    ['scholarlyarticle', 'medicalscholarlyarticle', 'chapter', 'thesis'].includes(type),
  ));
  const article = academic ?? nodes.find((one) => typeNames(one['@type']).some((type) =>
    ['article', 'newsarticle', 'blogposting', 'report', 'techarticle'].includes(type),
  ));

  const doi = doiFrom(first('citation_doi', 'dc.identifier.doi', 'prism.doi')) ?? doiFrom(academic?.identifier);
  const authors = unique([
    ...all('citation_author', 'dc.creator', 'dc.contributor.author'),
    ...authorNames((academic ?? article)?.author),
  ]);
  const journal = first('citation_journal_title', 'prism.publicationname', 'dc.source');
  const isAcademic = academic !== undefined || doi !== undefined || journal !== undefined ||
    (first('citation_title') !== undefined && authors.length > 0);
  const node = isAcademic ? academic ?? article : article;
  const title = first('citation_title', 'dc.title', 'og:title', 'twitter:title') ??
    clean(node?.headline) ?? clean(node?.name) ?? input.title;
  const keywords = unique([
    ...all('citation_keywords', 'article:tag', 'news_keywords').flatMap(splitTerms),
    ...(Array.isArray(node?.keywords)
      ? (node?.keywords as unknown[]).map(clean)
      : splitTerms(clean(node?.keywords))),
  ]);

  return {
    kind: isAcademic ? 'academic-article' : 'web-page',
    title,
    url: input.url,
    canonicalUrl: input.canonicalUrl,
    authors,
    publication: journal ?? named(node?.isPartOf) ?? input.siteName,
    publisher: first('citation_publisher', 'dc.publisher') ?? named(node?.publisher),
    publishedAt: first('citation_publication_date', 'citation_date', 'article:published_time', 'dc.date', 'prism.publicationdate') ?? clean(node?.datePublished),
    doi,
    abstract: first('citation_abstract', 'dc.description', 'description', 'og:description') ?? clean(node?.abstract) ?? clean(node?.description),
    keywords,
    language: input.language ?? first('citation_language', 'dc.language'),
    accessedAt,
  };
}

