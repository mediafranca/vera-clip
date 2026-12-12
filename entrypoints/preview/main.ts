import { confirmDraft } from '../../lib/domain';
import { deliverLocally, deliverRemotely } from '../../lib/delivery';
import {
  discardPreview,
  getLocalDelivery,
  getPreview,
  getRemoteDelivery,
  queuePending,
} from '../../lib/storage';
import './style.css';

const source = document.querySelector<HTMLParagraphElement>('#source')!;
const content = document.querySelector<HTMLTextAreaElement>('#content')!;
const status = document.querySelector<HTMLParagraphElement>('#status')!;
const confirm = document.querySelector<HTMLButtonElement>('#confirm')!;
const discard = document.querySelector<HTMLButtonElement>('#discard')!;
const configure = document.querySelector<HTMLButtonElement>('#configure')!;
const draft = await getPreview();

if (!draft) {
  status.textContent = 'No hay una captura para revisar.';
  confirm.disabled = true;
} else {
  const kind = browser.i18n.getMessage(draft.reference.kind === 'academic-article' ? 'referenceAcademic' : 'referenceWeb');
  source.textContent = `${kind} · ${draft.source.title} · ${draft.source.url}`;
  content.value = draft.content;
}

discard.addEventListener('click', async () => {
  await discardPreview();
  window.close();
});

configure.addEventListener('click', () => void browser.runtime.openOptionsPage());

confirm.addEventListener('click', async () => {
  if (!draft) return;
  confirm.disabled = true;
  const pending = confirmDraft(draft);
  const local = await getLocalDelivery();
  if (local) {
    try {
      if (await deliverLocally(pending, local)) {
        status.textContent = 'Guardado directamente en tu Vera.';
        await discardPreview();
        return;
      }
    } catch { /* La Vera directa no está disponible: conservar abajo. */ }
  }
  const remote = await getRemoteDelivery();
  if (remote) {
    try {
      if (await deliverRemotely(pending, remote)) {
        status.textContent = 'Guardado en Vera mediante Vera Conecta.';
        await discardPreview();
        return;
      }
    } catch { /* El relay tampoco está disponible: conservar abajo. */ }
  }
  await queuePending(pending);
  status.textContent = 'Vera no está disponible. La captura quedó pendiente en este navegador.';
  configure.dataset.visible = 'true';
});
