import type { CaptureSchema } from './domain';

export function setCaptureTypes(select: HTMLSelectElement, schema?: CaptureSchema | null): void {
  const selected = select.value || 'Referencia';
  const preferred = ['Referencia', 'Web', 'Libro', 'Repositorio'];
  const declared = schema?.types ?? preferred;
  const types = [...new Set([...preferred.filter((type) => declared.includes(type)), ...declared])];
  select.replaceChildren(...types.map((type) => {
    const option = document.createElement('option');
    option.value = option.textContent = type;
    return option;
  }));
  select.value = types.includes(selected) ? selected : 'Referencia';
}
