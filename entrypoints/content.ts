import { Readability } from '@mozilla/readability';
import { captureMarkdown } from '../lib/content';
import { setCaptureTypes } from '../lib/preview';
import { referenceFromMetadata } from '../lib/reference';
import { classifyDraft, type CaptureDraft, type CaptureSchema } from '../lib/domain';

type PreviewDraft = CaptureDraft;

const PANEL_ID = 'vera-clip-host';

const PANEL_CSS = `
:host{all:initial}
*{box-sizing:border-box;margin:0}
.panel{width:min(560px,calc(100vw - 2rem));max-height:calc(100dvh - 2rem);display:flex;flex-direction:column;border-radius:8px;overflow:hidden;font:14px/1.5 system-ui,sans-serif;box-shadow:0 8px 32px rgba(0,0,0,.18),0 2px 8px rgba(0,0,0,.12);background:var(--bg);color:var(--text)}
:host{--bg:#edede9;--text:#37483b;--dim:#6b7080;--rule:#00000012;--accent:#bf4040}
@media(prefers-color-scheme:dark){:host{--bg:#272026;--text:#e7eae1c7;--dim:#a7b49d;--rule:#0a03005c;--accent:#fd8a58}}
.bar{flex-shrink:0;display:flex;align-items:center;gap:.5rem;padding:.6rem .8rem;border-bottom:1px solid var(--rule);cursor:grab;user-select:none}
.bar:active{cursor:grabbing}
.bar strong{font-size:1rem}
.bar span{color:var(--dim);font-size:.9rem}
.spacer{flex:1}
.x{all:unset;cursor:pointer;padding:.15rem .35rem;font:1.1rem/1 system-ui;color:var(--dim);border-radius:4px}
.x:hover{background:rgba(128,128,128,.15)}
.body{padding:.8rem;display:flex;flex-direction:column;gap:.6rem;overflow-y:auto}
.src{font-size:.78rem;color:var(--dim);overflow-wrap:anywhere}
.ref{font-size:.82rem;color:var(--text);font-weight:600}
textarea{width:100%;height:220px;tab-size:2;white-space:pre-wrap;resize:vertical;padding:.5rem;border:1px solid var(--rule);border-radius:4px;font:.84rem/1.5 ui-monospace,monospace;color:var(--text);background:transparent}
textarea:focus{outline:2px solid var(--accent);outline-offset:1px}
.fields{display:grid;grid-template-columns:1fr;gap:.55rem}.field{display:flex;flex-direction:column;gap:.2rem}.field label{font-size:.82rem;color:var(--dim)}.field :is(input,select){min-width:0;padding:.45rem .5rem;border:1px solid var(--rule);border-radius:4px;color:var(--text);background:transparent;font:.82rem/1.35 system-ui,sans-serif}.field :is(input,select):focus{outline:2px solid var(--accent);outline-offset:1px}.hint{font-size:.78rem;color:var(--dim)}
select{color-scheme:light dark}.title input{font-size:1rem;font-weight:600}.body>label{font-size:.82rem;color:var(--dim)}button:focus-visible,.x:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.st{font-size:.82rem;color:var(--accent);min-height:1.2em}
.meta{font-size:.75rem;color:var(--dim)}
.act{flex-shrink:0;padding:.7rem .8rem;border-top:1px solid var(--rule);display:flex;justify-content:flex-end;gap:.5rem}
button{padding:.45rem .75rem;border:1px solid var(--rule);border-radius:4px;font:600 .84rem system-ui,sans-serif;cursor:pointer;background:transparent;color:var(--text)}
button:hover{background:rgba(128,128,128,.08)}
.ok{color:var(--bg);background:var(--accent);border-color:var(--accent)}
.ok:hover{opacity:.9}
.ok:disabled{opacity:.5;cursor:default}
`;

const RICH_SELECTORS = 'p,div,section,br,hr,dl,a,img,strong,em,b,i,h1,h2,h3,h4,h5,h6,ul,ol,table,blockquote,pre,code,figure';

function getPageMeta() {
  return {
    canonicalUrl: document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href,
    siteName: document.querySelector<HTMLMetaElement>('meta[property="og:site_name"]')?.content,
    language: document.documentElement.lang || undefined,
  };
}

function getReferenceMetadata() {
  const page = getPageMeta();
  const meta = Array.from(document.querySelectorAll<HTMLMetaElement>('meta'))
    .map((one) => ({
      name: one.getAttribute('name') ?? one.getAttribute('property') ?? one.getAttribute('itemprop') ?? '',
      content: one.content,
    }));
  const jsonLd = Array.from(document.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]'))
    .flatMap((one) => {
      try { return [JSON.parse(one.textContent ?? '') as unknown]; }
      catch { return []; }
    });
  return referenceFromMetadata({
    url: location.href,
    title: document.title,
    canonicalUrl: page.canonicalUrl,
    siteName: page.siteName,
    language: page.language,
    meta,
    jsonLd,
  }, new Date().toISOString());
}

function getSelectionContext(): { exact: string; prefix: string; suffix: string } | undefined {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return undefined;
  const exact = sel.toString();
  if (!exact.trim()) return undefined;

  const range = sel.getRangeAt(0);
  const container = range.commonAncestorContainer;
  const text = container.textContent || '';
  const idx = text.indexOf(exact);
  if (idx < 0) return { exact, prefix: '', suffix: '' };

  return {
    exact,
    prefix: text.slice(Math.max(0, idx - 150), idx),
    suffix: text.slice(idx + exact.length, idx + exact.length + 150),
  };
}

function collectImages(container: Element): Array<{ id: string; sourceUrl: string; alternativeText?: string; width?: number; height?: number }> {
  return Array.from(container.querySelectorAll('img'))
    .filter(img => img.src && !img.src.startsWith('data:'))
    .map((img, i) => ({
      id: `image-${i}`,
      sourceUrl: img.src,
      alternativeText: img.alt || undefined,
      width: img.naturalWidth || undefined,
      height: img.naturalHeight || undefined,
    }));
}

function showPanel(draft: PreviewDraft): void {
  document.getElementById(PANEL_ID)?.remove();

  const host = document.createElement('div');
  host.id = PANEL_ID;
  host.style.cssText = 'all:initial;position:fixed;z-index:2147483647;top:1rem;right:1rem;';
  const shadow = host.attachShadow({ mode: 'closed' });

  const style = document.createElement('style');
  style.textContent = PANEL_CSS;
  shadow.appendChild(style);

  const panel = document.createElement('form');
  panel.className = 'panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', browser.i18n.getMessage('panelHeading'));
  shadow.appendChild(panel);

  const bar = document.createElement('div');
  bar.className = 'bar';
  bar.innerHTML = '<strong>VERA</strong><span>Clip</span><div class="spacer"></div>';
  const closeBtn = document.createElement('button');
  closeBtn.className = 'x';
  closeBtn.type = 'button';
  closeBtn.textContent = '✕';
  closeBtn.title = browser.i18n.getMessage('panelDiscard');
  closeBtn.setAttribute('aria-label', closeBtn.title);
  bar.appendChild(closeBtn);
  panel.appendChild(bar);

  const body = document.createElement('div');
  body.className = 'body';

  const src = document.createElement('p');
  src.className = 'src';
  src.textContent = `${draft.source.title} · ${draft.source.url}`;
  const titleField = document.createElement('div');
  titleField.className = 'field title';
  const titleLabel = document.createElement('label');
  titleLabel.htmlFor = 'vera-clip-title';
  titleLabel.textContent = browser.i18n.getMessage('panelTitle');
  const titleInput = document.createElement('input');
  titleInput.id = titleLabel.htmlFor;
  titleInput.value = draft.reference.title;
  titleInput.required = true;
  titleInput.maxLength = 4096;
  titleField.append(titleLabel, titleInput);
  body.appendChild(titleField);
  body.appendChild(src);

  const ref = document.createElement('p');
  ref.className = 'ref';
  const referenceParts = [
    browser.i18n.getMessage(draft.reference.kind === 'academic-article' ? 'referenceAcademic' : 'referenceWeb'),
    draft.reference.authors.join(', '),
    draft.reference.doi ? `DOI ${draft.reference.doi}` : '',
  ].filter(Boolean);
  ref.textContent = referenceParts.join(' · ');
  body.appendChild(ref);

  const fields = document.createElement('div');
  fields.className = 'fields';
  const typeField = document.createElement('div');
  typeField.className = 'field';
  const typeLabel = document.createElement('label');
  typeLabel.textContent = browser.i18n.getMessage('panelType');
  const typeInput = document.createElement('select');
  typeLabel.htmlFor = typeInput.id = 'vera-clip-type';
  setCaptureTypes(typeInput);
  const typeHint = document.createElement('span');
  typeHint.className = 'hint';
  typeHint.textContent = browser.i18n.getMessage('panelTypeHint');
  typeField.append(typeLabel, typeInput, typeHint);
  const conceptField = document.createElement('div');
  conceptField.className = 'field';
  const conceptLabel = document.createElement('label');
  conceptLabel.textContent = browser.i18n.getMessage('panelConcepts');
  const conceptInput = document.createElement('input');
  conceptLabel.htmlFor = conceptInput.id = 'vera-clip-concepts';
  conceptInput.placeholder = browser.i18n.getMessage('panelConceptsPlaceholder');
  conceptInput.value = draft.classification?.concepts.join(', ') || '';
  const conceptHint = document.createElement('span');
  conceptHint.className = 'hint';
  conceptHint.textContent = browser.i18n.getMessage('panelConceptsHint');
  conceptField.append(conceptLabel, conceptInput, conceptHint);
  fields.append(typeField, conceptField);
  body.appendChild(fields);

  void browser.runtime.sendMessage({ type: 'capture-schema' }).then((schema: CaptureSchema | null) => {
    if (!schema) return;
    setCaptureTypes(typeInput, schema);
  }).catch(() => undefined);

  const contentLabel = document.createElement('label');
  contentLabel.htmlFor = 'vera-clip-content';
  contentLabel.textContent = browser.i18n.getMessage('panelContent');
  body.appendChild(contentLabel);
  const ta = document.createElement('textarea');
  ta.id = contentLabel.htmlFor;
  ta.readOnly = true;
  ta.value = draft.content;
  body.appendChild(ta);

  if (draft.assets.length > 0) {
    const meta = document.createElement('p');
    meta.className = 'meta';
    meta.textContent = browser.i18n.getMessage(
      draft.assets.length > 1 ? 'panelImagesPlural' : 'panelImages',
      [String(draft.assets.length)],
    );
    body.appendChild(meta);
  }

  const statusEl = document.createElement('p');
  statusEl.className = 'st';
  statusEl.setAttribute('role', 'status');
  body.appendChild(statusEl);

  const act = document.createElement('div');
  act.className = 'act';
  const discardBtn = document.createElement('button');
  discardBtn.type = 'button';
  discardBtn.textContent = browser.i18n.getMessage('panelDiscard');
  act.appendChild(discardBtn);
  const confirmBtn = document.createElement('button');
  confirmBtn.type = 'submit';
  confirmBtn.className = 'ok';
  confirmBtn.textContent = browser.i18n.getMessage('panelConfirm');
  act.appendChild(confirmBtn);
  panel.append(body, act);

  const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  document.documentElement.appendChild(host);
  titleInput.focus();

  let dragging = false, startX = 0, startY = 0, originX = 0, originY = 0;
  bar.addEventListener('mousedown', e => {
    if ((e.target as Element).closest('button')) return;
    dragging = true;
    startX = e.clientX; startY = e.clientY;
    const r = host.getBoundingClientRect();
    originX = r.left; originY = r.top;
    e.preventDefault();
  });
  const movePanel = (e: MouseEvent) => {
    if (!dragging) return;
    host.style.left = `${originX + e.clientX - startX}px`;
    host.style.top = `${originY + e.clientY - startY}px`;
    host.style.right = 'auto';
  };
  const endDrag = () => { dragging = false; };
  document.addEventListener('mousemove', movePanel);
  document.addEventListener('mouseup', endDrag);

  const escHandler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); dismiss(); }
  };
  document.addEventListener('keydown', escHandler);

  function closePanel() {
    host.remove();
    document.removeEventListener('keydown', escHandler);
    document.removeEventListener('mousemove', movePanel);
    document.removeEventListener('mouseup', endDrag);
    previouslyFocused?.focus();
  }

  function dismiss() {
    void browser.runtime.sendMessage({ type: 'discard-draft' });
    closePanel();
  }

  closeBtn.addEventListener('click', dismiss);
  discardBtn.addEventListener('click', dismiss);

  panel.addEventListener('submit', async (event) => {
    event.preventDefault();
    confirmBtn.disabled = true;
    statusEl.textContent = browser.i18n.getMessage('panelSaving');
    if (!titleInput.value.trim()) {
      statusEl.textContent = browser.i18n.getMessage('panelTitleRequired');
      titleInput.focus();
      confirmBtn.disabled = false;
      return;
    }
    try {
      const classified = classifyDraft(draft, {
        title: titleInput.value,
        type: typeInput.value,
        concepts: conceptInput.value.split(',').map((one) => one.trim()),
      });
      const res = await browser.runtime.sendMessage({ type: 'deliver-draft', draft: classified }) as { ok: boolean; message: string };
      statusEl.textContent = res.message;
      if (res.ok) setTimeout(closePanel, 1200);
      else confirmBtn.disabled = false;
    } catch (error) {
      statusEl.textContent = browser.i18n.getMessage(error instanceof Error && error.message === 'invalid_capture_concepts' ? 'panelConceptsLimit' : 'panelError');
      confirmBtn.disabled = false;
    }
  });
}

export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    browser.runtime.onMessage.addListener(async message => {
      if (message?.type === 'extract-selection') {
        const sel = window.getSelection();
        const plainText = sel?.toString() ?? '';
        const meta = getPageMeta();
        const reference = getReferenceMetadata();
        const selection = getSelectionContext();

        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0);
          const fragment = range.cloneContents();
          const container = document.createElement('div');
          container.appendChild(fragment);

          if (container.querySelector(RICH_SELECTORS)) {
            const markdown = captureMarkdown(container);
            const images = collectImages(container);
            return { content: plainText, markdown, title: reference.title, meta, reference, selection, images };
          }
        }

        return { content: plainText, title: reference.title, meta, reference, selection };
      }

      if (message?.type === 'extract-article') {
        const meta = getPageMeta();
        const reference = getReferenceMetadata();
        const doc = document.cloneNode(true) as Document;
        const article = new Readability(doc).parse();
        if (!article?.content) return { content: '', meta, reference };

        const temp = document.createElement('div');
        temp.innerHTML = article.content;
        const images = collectImages(temp);
        const markdown = captureMarkdown(temp);
        return { content: markdown, title: reference.title || article.title, meta, reference, images };
      }

      if (message?.type === 'show-preview') {
        showPanel(message.draft as PreviewDraft);
      }
      return undefined;
    });
  },
});
