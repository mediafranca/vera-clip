import { describe, expect, it } from 'vitest';
import homepage from '../site/index.html?raw';

describe('homepage pública', () => {
  it('abre con el isotipo adaptable vigente de Vera', () => {
    expect(homepage).toContain('class="mark"');
    expect(homepage).toContain('viewBox="0 0 64 64"');
    expect(homepage).toContain('stroke="currentColor"');
    expect(homepage).toContain('<circle cx="18" cy="20" r="6"/>');
    expect(homepage).toContain('<circle cx="32" cy="44" r="6"/>');
    expect(homepage).toContain('<circle cx="46" cy="20" r="6"/>');
  });

  it('explica la capacidad estrecha y el recorrido completo', () => {
    expect(homepage).toContain('Permiso exclusivo de captura');
    expect(homepage).toContain('No puede buscar, recorrer ni abrir el corpus.');
    expect(homepage).toContain('La apariencia de tu Vera');
    expect(homepage).toContain('Encuentra. Revisa. Conserva.');
  });

  it('enlaza las releases reales y distingue firma de instalación manual', () => {
    expect(homepage).toContain('https://github.com/mediafranca/vera-clip/releases/latest');
    expect(homepage).toContain('https://github.com/mediafranca/vera-clip/releases/latest/download/vera-clip-chrome.zip');
    expect(homepage).toContain('Firma de Mozilla');
    expect(homepage).toContain('Instalación manual');
    expect(homepage).not.toContain('vera-clip-chromium.zip');
  });
});
