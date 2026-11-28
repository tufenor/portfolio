const form = document.querySelector('#identity-form');
const brandInput = document.querySelector('#brand-name');
const taglineInput = document.querySelector('#brand-tagline');
const accentInput = document.querySelector('#accent-color');
const colorValue = document.querySelector('#color-value');
const stage = document.querySelector('#preview-stage');
const previewBrand = document.querySelector('#preview-brand');
const previewTagline = document.querySelector('#preview-tagline');
const previewSymbol = document.querySelector('#preview-symbol');

function updatePreview() {
  const brand = brandInput.value.trim() || 'SUA MARCA';
  const tagline = taglineInput.value.trim() || 'SUA ASSINATURA';
  const accent = accentInput.value.toUpperCase();
  previewBrand.textContent = brand.toUpperCase();
  previewTagline.textContent = tagline.toUpperCase();
  previewSymbol.textContent = [...brand][0]?.toUpperCase() || 'N';
  colorValue.value = accent;
  stage.style.setProperty('--user-accent', accent);
}

form.addEventListener('input', updatePreview);
document.querySelector('#export-config').addEventListener('click', () => {
  const config = {
    brand: brandInput.value.trim() || 'SUA MARCA',
    tagline: taglineInput.value.trim() || 'SUA ASSINATURA',
    accent: accentInput.value.toUpperCase(),
    note: 'Arquivo de configuração demonstrativo. Substitua identidade e trilha somente com materiais autorizados.'
  };
  const blob = new Blob([`${JSON.stringify(config, null, 2)}\n`], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'identidade-da-vinheta.json';
  link.click();
  URL.revokeObjectURL(link.href);
  document.querySelector('#download-status').textContent = 'Configuração baixada para este dispositivo.';
});
updatePreview();
