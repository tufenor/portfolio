const defaults = {
  brand: 'NORTE',
  headline: 'O treino é seu. O próximo passo também.',
  subheadline: 'Uma seleção objetiva de suplementos e acessórios para acompanhar o seu ritmo — com informação clara e atendimento direto.',
  price1: 'R$ 89,90',
  price2: 'R$ 149,90',
  price3: 'R$ 39,90',
  whatsapp: ''
};
const storageKey = 'norte-demo-801775-v1';
const editor = document.querySelector('#editor');
const form = document.querySelector('#editorForm');
const hint = document.querySelector('#whatsappHint');
const toast = document.querySelector('#toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

function loadState() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(storageKey) || '{}') }; }
  catch { return { ...defaults }; }
}

function renderState(state) {
  document.querySelectorAll('[data-edit="brand"]').forEach(el => el.textContent = state.brand || defaults.brand);
  const headline = document.querySelector('[data-edit="headline"]');
  const words = (state.headline || defaults.headline).split('. ');
  headline.innerHTML = `${escapeHTML(words[0] || defaults.headline)}.<br><em>${escapeHTML(words.slice(1).join('. ') || 'O próximo passo também.')}</em>`;
  document.querySelector('[data-edit="subheadline"]').textContent = state.subheadline || defaults.subheadline;
  ['price1', 'price2', 'price3'].forEach(key => {
    const price = document.querySelector(`[data-edit="${key}"]`);
    price.innerHTML = `${escapeHTML(state[key] || defaults[key])} <small>ilustrativo</small>`;
  });
  const number = (state.whatsapp || '').replace(/\D/g, '');
  document.querySelectorAll('.whatsapp-cta').forEach(link => {
    const product = link.dataset.product || 'Atendimento da loja';
    link.classList.toggle('is-ready', Boolean(number));
    link.classList.toggle('is-disabled', !number);
    link.setAttribute('aria-label', number ? `${product}: abrir WhatsApp` : `${product}: configure o WhatsApp no editor`);
    if (link.tagName === 'A') link.href = number ? `https://wa.me/${number}?text=${encodeURIComponent(`Olá! Gostaria de saber mais sobre ${product}.`)}` : '#contato';
    if (link.tagName === 'BUTTON') link.type = 'button';
  });
  hint.textContent = number ? 'Número configurado neste navegador. Confira o destino antes de publicar.' : 'O botão de contato está desativado até configurar o número.';
  hint.classList.toggle('is-ready', Boolean(number));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
}

function openEditor() {
  const state = loadState();
  form.elements.brand.value = state.brand;
  form.elements.headline.value = state.headline;
  form.elements.subheadline.value = state.subheadline;
  form.elements.price1.value = state.price1;
  form.elements.price2.value = state.price2;
  form.elements.price3.value = state.price3;
  form.elements.whatsapp.value = state.whatsapp;
  editor.showModal();
  form.elements.brand.focus();
}

document.querySelectorAll('.edit-trigger').forEach(button => button.addEventListener('click', openEditor));
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const state = {
    brand: String(data.get('brand') || '').trim().slice(0, 24) || defaults.brand,
    headline: String(data.get('headline') || '').trim().slice(0, 90) || defaults.headline,
    subheadline: String(data.get('subheadline') || '').trim().slice(0, 180) || defaults.subheadline,
    price1: String(data.get('price1') || '').trim().slice(0, 30) || defaults.price1,
    price2: String(data.get('price2') || '').trim().slice(0, 30) || defaults.price2,
    price3: String(data.get('price3') || '').trim().slice(0, 30) || defaults.price3,
    whatsapp: String(data.get('whatsapp') || '').replace(/\D/g, '').slice(0, 15)
  };
  localStorage.setItem(storageKey, JSON.stringify(state));
  renderState(state);
  editor.close();
  showToast('Conteúdo salvo neste navegador.');
});
document.querySelector('#resetEditor').addEventListener('click', () => {
  localStorage.removeItem(storageKey);
  form.reset();
  renderState(defaults);
  editor.close();
  showToast('Demonstração restaurada.');
});
document.querySelectorAll('.whatsapp-cta').forEach(link => link.addEventListener('click', event => {
  const state = loadState();
  if (!(state.whatsapp || '').replace(/\D/g, '')) {
    event.preventDefault();
    showToast('Abra “Editar conteúdo” e configure o WhatsApp para ativar este botão.');
  }
}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && editor.open) editor.close();
});
renderState(loadState());
