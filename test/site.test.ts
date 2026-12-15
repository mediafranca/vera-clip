import { describe, expect, it } from 'vitest';
import homepage from '../site/index.html?raw';

describe('homepage pública', () => {
  it('abre con el isotipo adaptable vigente de Vera', () => {
    expect(homepage).toContain('class="mark"');
    expect(homepage).toContain('viewBox="0 0 24 24"');
    expect(homepage).toContain('M5.88 6.48 12 17.52 18.12 6.48');
    expect(homepage).toContain('<circle cx="5.88" cy="6.48" r="1.92"/>');
    expect(homepage).toContain('<circle cx="12" cy="17.52" r="1.92"/>');
    expect(homepage).toContain('<circle cx="18.12" cy="6.48" r="1.92"/>');
    expect(homepage).toContain('width: 88px; height: 88px; padding: 10px;');
    expect(homepage).toContain('color: var(--ink);');
    expect(homepage).toContain('aria-label="Isotipo de VERA"');
  });

  it('explica la capacidad estrecha y el recorrido completo', () => {
    expect(homepage).toContain('Permiso exclusivo de captura');
    expect(homepage).toContain('No puede buscar, recorrer ni abrir el corpus.');
    expect(homepage).toContain('La apariencia de tu Vera');
    expect(homepage).toContain('Encuentra. Revisa. Conserva.');
  });

  it('enlaza los canales estables y conserva la instalación manual', () => {
    expect(homepage).toContain('https://github.com/mediafranca/vera-clip/releases/latest');
    expect(homepage).toContain('https://github.com/mediafranca/vera-clip/releases/latest/download/vera-clip-chrome.zip');
    expect(homepage).toContain('https://chromewebstore.google.com/detail/vera-clip/fdpklfjpckjmokampjceagimkdkplabf');
    expect(homepage).toContain('Firma de Mozilla');
    expect(homepage).toContain('Disponible · Chrome Web Store');
    expect(homepage).not.toContain('vera-clip-chromium.zip');
  });
});
