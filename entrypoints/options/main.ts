import { normalizeLocalDelivery, normalizeRemoteDelivery } from '../../lib/config';
import {
  clearLocalDelivery,
  clearRemoteDelivery,
  clearDesignTokens,
  getLocalDelivery,
  getRemoteDelivery,
  getDesignTokens,
  saveLocalDelivery,
  saveRemoteDelivery,
  saveDesignTokens,
  type StoredDesign,
} from '../../lib/storage';
import { applyDesignTokens } from '../../lib/design';
import './style.css';

const m = browser.i18n.getMessage;

document.querySelector<HTMLParagraphElement>('#eyebrow')!.textContent = m('optionsEyebrow');
document.querySelector<HTMLHeadingElement>('#heading')!.textContent = m('optionsHeading');
document.querySelector<HTMLParagraphElement>('#lede')!.textContent = m('optionsLede');
document.querySelector<HTMLLabelElement>('#auth-label')!.prepend(m('authLabel'));
document.querySelector<HTMLParagraphElement>('#auth-note')!.textContent = m('authNote');
document.querySelector<HTMLButtonElement>('#forget')!.textContent = m('forget');
document.querySelector<HTMLButtonElement>('#verify')!.textContent = m('verify');
document.querySelector<HTMLButtonElement>('#save')!.textContent = m('save');

const form = document.querySelector<HTMLFormElement>('#auth')!;
const authorization = document.querySelector<HTMLTextAreaElement>('#authorization')!;
const status = document.querySelector<HTMLParagraphElement>('#status')!;
const forget = document.querySelector<HTMLButtonElement>('#forget')!;
const verify = document.querySelector<HTMLButtonElement>('#verify')!;

async function authorizeVeraOrigin(baseUrl: string): Promise<void> {
  const url = new URL(baseUrl);
  if (url.protocol !== 'https:') return;
  await browser.permissions.request({ origins: [`${url.origin}/*`] });
}

async function fetchDesignTokens(baseUrl: string, credential?: string): Promise<StoredDesign | null> {
  try {
    const headers: Record<string, string> = {};
    if (credential) headers.authorization = `Bearer ${credential}`;
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}/public-designs`, { headers });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.designTokens) return null;
    const library = typeof data.designTokens === 'string'
      ? JSON.parse(data.designTokens) : data.designTokens;
    const activeId = library.active;
    const design = library.designs?.find((d: { id: string }) => d.id === activeId);
    if (!design?.tokens) return null;
    return { name: design.name, tokens: design.tokens, common: library.common };
  } catch { return null; }
}

function getAuthParts(): { baseUrl: string; credential: string } | null {
  try {
    const parsed = JSON.parse(authorization.value);
    const baseUrl = String(parsed.baseUrl ?? parsed.url ?? '');
    const credential = String(parsed.credential ?? '');
    if (!baseUrl || !credential) return null;
    return { baseUrl, credential };
  } catch { return null; }
}

const storedLocal = await getLocalDelivery();
const storedRemote = await getRemoteDelivery();
if (storedLocal) authorization.value = JSON.stringify(storedLocal, null, 2);
else if (storedRemote) authorization.value = JSON.stringify(storedRemote, null, 2);

const storedDesign = await getDesignTokens();
if (storedDesign) applyDesignTokens(storedDesign);

form.addEventListener('submit', async event => {
  event.preventDefault();
  status.textContent = '';
  try {
    const parsed = JSON.parse(authorization.value);
    const baseUrl = String(parsed.baseUrl ?? parsed.url ?? '');
    if (parsed.client) {
      const target = normalizeLocalDelivery({
        baseUrl,
        client: String(parsed.client),
        credential: String(parsed.credential ?? ''),
      });
      await authorizeVeraOrigin(target.baseUrl);
      await saveLocalDelivery(target);
      await clearRemoteDelivery();
      authorization.value = JSON.stringify(target, null, 2);
      status.textContent = m('configuredLocal');
    } else if (parsed.installationId) {
      const target = normalizeRemoteDelivery({
        baseUrl,
        installationId: String(parsed.installationId),
        credential: String(parsed.credential ?? ''),
      });
      await saveRemoteDelivery(target);
      await clearLocalDelivery();
      authorization.value = JSON.stringify(target, null, 2);
      status.textContent = m('configuredRelay');
    } else {
      status.textContent = m('formatUnknown');
    }
  } catch {
    status.textContent = m('pasteAuth');
  }
});

verify.addEventListener('click', async () => {
  const auth = getAuthParts();
  if (!auth) { status.textContent = m('pasteFirst'); return; }
  status.textContent = m('verifying');
  const design = await fetchDesignTokens(auth.baseUrl, auth.credential);
  if (design) {
    await saveDesignTokens(design);
    applyDesignTokens(design);
    status.textContent = m('designApplied', [design.name]);
  } else {
    status.textContent = m('designFailed');
  }
});

forget.addEventListener('click', async () => {
  await clearLocalDelivery();
  await clearRemoteDelivery();
  await clearDesignTokens();
  authorization.value = '';
  status.textContent = m('forgotten');
});
