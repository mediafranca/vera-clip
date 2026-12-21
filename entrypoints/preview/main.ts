import { setCaptureTypes } from '../../lib/preview';
import { classifyDraft, confirmDraft, type CaptureSchema } from '../../lib/domain';
import { CaptureRejected, deliverLocally, deliverRemotely } from '../../lib/delivery';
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
const title = document.querySelector<HTMLInputElement>('#title')!;
const type = document.querySelector<HTMLSelectElement>('#type')!;
for (const label of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
  label.textContent = browser.i18n.getMessage(label.dataset.i18n!);
}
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
  title.value = draft.reference.title;
  setCaptureTypes(type);
  concepts.value = draft.classification?.concepts.join(', ') || '';
  void browser.runtime.sendMessage({ type: 'capture-schema' }).then((schema: CaptureSchema | null) => {
    if (!schema) return;
    setCaptureTypes(type, schema);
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
  let pending;
  try {
    pending = confirmDraft(classifyDraft(draft, {
      title: title.value, type: type.value, concepts: concepts.value.split(','),
    }));
  } catch (error) {
    const key = error instanceof Error && error.message === 'invalid_capture_concepts' ? 'panelConceptsLimit' : 'panelTitleRequired';
    status.textContent = browser.i18n.getMessage(key);
    confirm.disabled = false;
    return;
  }
  const local = await getLocalDelivery();
  if (local) {
    try {
      if (await deliverLocally(pending, local)) {
        status.textContent = 'Guardado directamente en tu Vera.';
        await discardPreview();
        return;
      }
    } catch (error) {
      if (error instanceof CaptureRejected) { status.textContent = error.message; confirm.disabled = false; return; }
    }
  }
  const remote = await getRemoteDelivery();
  if (remote) {
    try {
      if (await deliverRemotely(pending, remote)) {
        status.textContent = 'Guardado en Vera mediante Vera Conecta.';
        await discardPreview();
        return;
      }
    } catch (error) {
      if (error instanceof CaptureRejected) { status.textContent = error.message; confirm.disabled = false; return; }
    }
  }
  await queuePending(pending);
  status.textContent = 'Vera no está disponible. La captura quedó pendiente en este navegador.';
  configure.dataset.visible = 'true';
});
