import { classifyDraft, confirmDraft, type CaptureSchema } from '../../lib/domain';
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
const type = document.querySelector<HTMLInputElement>('#type')!;
const types = document.querySelector<HTMLDataListElement>('#types')!;
const concepts = document.querySelector<HTMLInputElement>('#concepts')!;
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
  type.value = draft.classification?.type || 'Referencia';
  concepts.value = draft.classification?.concepts.join(', ') || '';
  void browser.runtime.sendMessage({ type: 'capture-schema' }).then((schema: CaptureSchema | null) => {
    if (!schema) return;
    types.replaceChildren(...schema.types.map((value) => {
      const option = document.createElement('option'); option.value = value; return option;
    }));
  }).catch(() => undefined);
}

discard.addEventListener('click', async () => {
  await discardPreview();
  window.close();
});

configure.addEventListener('click', () => void browser.runtime.openOptionsPage());

confirm.addEventListener('click', async () => {
  if (!draft) return;
  confirm.disabled = true;
  const pending = confirmDraft(classifyDraft(draft, {
    type: type.value,
    concepts: concepts.value.split(',').map((one) => one.trim()),
  }));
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
