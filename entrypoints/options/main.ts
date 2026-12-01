import { normalizeLocalDelivery, normalizeRemoteDelivery } from '../../lib/config';
import {
  clearLocalDelivery,
  clearRemoteDelivery,
  getLocalDelivery,
  getRemoteDelivery,
  saveLocalDelivery,
  saveRemoteDelivery,
} from '../../lib/storage';
import './style.css';

const form = document.querySelector<HTMLFormElement>('#auth')!;
const authorization = document.querySelector<HTMLTextAreaElement>('#authorization')!;
const status = document.querySelector<HTMLParagraphElement>('#status')!;
const forget = document.querySelector<HTMLButtonElement>('#forget')!;

async function authorizeVeraOrigin(baseUrl: string): Promise<void> {
  const url = new URL(baseUrl);
  if (url.protocol !== 'https:') return;
  await browser.permissions.request({ origins: [`${url.origin}/*`] });
}

const storedLocal = await getLocalDelivery();
const storedRemote = await getRemoteDelivery();
if (storedLocal) authorization.value = JSON.stringify(storedLocal, null, 2);
else if (storedRemote) authorization.value = JSON.stringify(storedRemote, null, 2);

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
      status.textContent = 'Vera configurada.';
    } else if (parsed.installationId) {
      const target = normalizeRemoteDelivery({
        baseUrl,
        installationId: String(parsed.installationId),
        credential: String(parsed.credential ?? ''),
      });
      await saveRemoteDelivery(target);
      await clearLocalDelivery();
      authorization.value = JSON.stringify(target, null, 2);
      status.textContent = 'Vera configurada mediante Conecta.';
    } else {
      status.textContent = 'Formato no reconocido.';
    }
  } catch {
    status.textContent = 'Pega la autorización completa entregada por Vera.';
  }
});

forget.addEventListener('click', async () => {
  await clearLocalDelivery();
  await clearRemoteDelivery();
  authorization.value = '';
  status.textContent = 'Autorización olvidada.';
});
