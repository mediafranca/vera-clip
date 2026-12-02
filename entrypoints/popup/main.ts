import './style.css';

const m = browser.i18n.getMessage;
document.querySelector<HTMLParagraphElement>('#hint')!.textContent = m('popupHint');
document.querySelector<HTMLButtonElement>('#selection')!.textContent = m('captureSelection');
document.querySelector<HTMLButtonElement>('#article')!.textContent = m('captureArticle');
document.querySelector<HTMLButtonElement>('#settings')!.textContent = m('configureTarget');

const status = document.querySelector<HTMLParagraphElement>('#status')!;

async function capture(kind: string): Promise<void> {
  status.textContent = m('preparing');
  try {
    await browser.runtime.sendMessage({ type: 'capture-current', kind });
    window.close();
  } catch (error) {
    status.textContent = error instanceof Error && error.message.includes('empty_capture')
      ? m('emptyCapture')
      : m('cannotCapture');
  }
}

document.querySelector<HTMLButtonElement>('#selection')!.addEventListener('click', () => void capture('selection'));
document.querySelector<HTMLButtonElement>('#article')!.addEventListener('click', () => void capture('article'));
document.querySelector<HTMLButtonElement>('#settings')!.addEventListener('click', () => void browser.runtime.openOptionsPage());
