(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const storeKey = 'launchpad-concept-0bigs549-v1';
  const baseInitiatives = [
    { id: '01', name: 'Agendamento sem troca de mensagens', user: 'Cliente de serviço local', scope: 'Escolher horário e confirmar pedido', problem: 'Pessoas abandonam o pedido quando precisam esperar uma confirmação manual de horário.', state: 'PROTÓTIPO', symbol: '◇', color: 'symbol-green' },
    { id: '02', name: 'Central de respostas recorrentes', user: 'Equipe de suporte', scope: 'Encontrar uma resposta e revisar antes de enviar', problem: 'A equipe perde tempo procurando respostas já aprovadas.', state: 'DESCOBERTA', symbol: '◌', color: 'symbol-coral' },
    { id: '03', name: 'Resumo de operação em um só lugar', user: 'Responsável de operações', scope: 'Ver o que precisa de atenção hoje', problem: 'Atualizações de rotina ficam distribuídas em ferramentas diferentes.', state: 'VALIDAÇÃO', symbol: '⌁', color: 'symbol-blue' }
  ];
  let data;
  try { data = JSON.parse(localStorage.getItem(storeKey) || 'null'); } catch { data = null; }
  if (!data || !Array.isArray(data.initiatives)) data = { initiatives: baseInitiatives.map(item => ({ ...item })), selectedId: '01', decisions: [] };
  const dialog = $('#initiative-dialog');
  const form = $('#initiative-form');
  const toast = $('#toast');
  let editId = null;
  let toastTimer;

  function persist() {
    try { localStorage.setItem(storeKey, JSON.stringify(data)); } catch { notify('Não foi possível salvar neste navegador.'); }
  }
  function notify(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }
  function escapeText(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }
  function updateInitiative(item) {
    if (!item) return;
    data.selectedId = item.id;
    $('#focus-title').textContent = item.name;
    $('#focus-problem').textContent = item.problem || item.scope;
    $('#focus-user').textContent = item.user;
    $('#focus-scope').textContent = item.scope;
    $('.status-tag').lastChild.textContent = ` ${item.state}`;
    $('#focus-title').closest('.focus-card').dataset.selectedId = item.id;
    persist();
  }
  function rowFor(item, index) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'initiative-row added-row';
    row.dataset.id = item.id;
    const colors = ['symbol-green','symbol-coral','symbol-blue'];
    row.innerHTML = `<span class="row-symbol ${colors[index % colors.length]}">${escapeText(item.symbol || '◇')}</span><span class="row-main"><strong>${escapeText(item.name)}</strong><small>${escapeText(item.user)} · ${escapeText(item.scope)}</small></span><span class="row-status status-review">${escapeText(item.state)}</span><span class="row-date">agora <b>→</b></span>`;
    return row;
  }
  function renderRows() {
    const root = $('#initiative-rows');
    root.replaceChildren();
    const remaining = data.initiatives.filter(item => item.id !== data.selectedId);
    remaining.forEach((item, index) => root.append(rowFor(item, index)));
    const count = String(data.initiatives.length).padStart(2, '0');
    $('#initiative-count').textContent = count;
    $('#stat-initiatives').textContent = count;
  }
  function renderDecisions() {
    const root = $('#decision-log');
    const existing = $$('.log-entry', root);
    data.decisions.slice().reverse().forEach((entry, index) => {
      if (index >= existing.length) return;
      existing[index].querySelector('.log-date').textContent = entry.date;
      existing[index].querySelector('strong').textContent = entry.title;
      existing[index].querySelector('p').textContent = entry.note;
    });
  }
  data.initiatives.forEach(item => { if (!item.state) item.state = 'EXPERIMENTO'; });
  renderRows();
  updateInitiative(data.initiatives.find(item => item.id === data.selectedId) || data.initiatives[0]);
  renderDecisions();

  function openInitiativeEditor(item = null) {
    editId = item?.id || null;
    $('#initiative-dialog h2').textContent = editId ? 'Ajuste o recorte' : 'Recorte uma iniciativa';
    form.elements.name.value = item?.name || '';
    form.elements.user.value = item?.user || '';
    form.elements.scope.value = item?.scope || '';
    $('#initiative-feedback').textContent = '';
    dialog.showModal();
    form.elements.name.focus();
  }
  $('#new-initiative').addEventListener('click', () => openInitiativeEditor());
  $('#edit-focus').addEventListener('click', () => openInitiativeEditor(data.initiatives.find(item => item.id === data.selectedId)));
  $('.dialog-close').addEventListener('click', () => dialog.close());
  $('.cancel-dialog').addEventListener('click', () => dialog.close());
  form.addEventListener('submit', event => {
    event.preventDefault();
    const values = {
      name: form.elements.name.value.trim(),
      user: form.elements.user.value.trim(),
      scope: form.elements.scope.value.trim()
    };
    if (Object.values(values).some(value => !value)) {
      $('#initiative-feedback').textContent = 'Complete os três campos para continuar.';
      return;
    }
    if (editId) {
      const item = data.initiatives.find(entry => entry.id === editId);
      Object.assign(item, values, { problem: values.scope, state: item.state || 'EXPERIMENTO' });
      updateInitiative(item);
      notify('Recorte atualizado neste navegador.');
    } else {
      const item = { id: String(Date.now()), ...values, problem: values.scope, state: 'NOVA IDEIA', symbol: '◇' };
      data.initiatives.unshift(item);
      updateInitiative(item);
      notify('Nova iniciativa adicionada ao exemplo local.');
    }
    persist();
    renderRows();
    dialog.close();
  });

  $('#initiative-rows').addEventListener('click', event => {
    const row = event.target.closest('.initiative-row');
    const item = row && data.initiatives.find(entry => entry.id === row.dataset.id);
    if (item) { updateInitiative(item); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  $('#all-initiatives').addEventListener('click', () => { $('#initiative-rows').scrollIntoView({ behavior: 'smooth', block: 'center' }); notify(`${data.initiatives.length} iniciativas fictícias neste exemplo.`); });
  $('#sort-initiatives').addEventListener('click', event => {
    data.initiatives.reverse();
    persist(); renderRows();
    event.currentTarget.innerHTML = event.currentTarget.textContent.includes('recentes') ? 'Ordem alterada <span>⌄</span>' : 'Mais recentes <span>⌄</span>';
  });
  $('#log-decision').addEventListener('click', () => {
    const item = data.initiatives.find(entry => entry.id === data.selectedId);
    data.decisions.unshift({ date: 'AGORA · NOTA LOCAL', title: `Próxima decisão: ${item?.name || 'iniciativa atual'}`, note: 'Este registro é demonstrativo e fica salvo apenas neste navegador.' });
    persist();
    const target = $('.log-entry', $('#decision-log'));
    if (target) {
      target.querySelector('.log-date').textContent = data.decisions[0].date;
      target.querySelector('strong').textContent = data.decisions[0].title;
      target.querySelector('p').textContent = data.decisions[0].note;
    }
    $('#decision-log').scrollIntoView({ behavior: 'smooth', block: 'center' });
    notify('Nota de decisão salva localmente.');
  });
  $('#add-note').addEventListener('click', () => $('#log-decision').click());

  const briefDialog = $('#brief-dialog');
  $('#open-test').addEventListener('click', () => briefDialog.showModal());
  $('#cycle-info').addEventListener('click', () => notify('Ciclo ilustrativo de 30 dias; datas não estão conectadas a um calendário.'));
  $('#help-button').addEventListener('click', () => notify('Protótipo conceitual: dados fictícios, sem servidor ou integrações.'));
  $('.dialog-done').addEventListener('click', () => briefDialog.close());
  $('#open-preview').addEventListener('click', () => $('#prototype').scrollIntoView({ behavior: 'smooth', block: 'center' }));
  $('#confirm-slot').addEventListener('click', () => notify('Etapa de exemplo concluída. Nenhum horário foi reservado.'));
  $$('.day-option').forEach(button => button.addEventListener('click', () => {
    $$('.day-option').forEach(option => option.classList.remove('active'));
    button.classList.add('active');
  }));
  $$('.time-option').forEach(button => button.addEventListener('click', () => {
    $$('.time-option').forEach(option => option.classList.remove('active'));
    button.classList.add('active');
  }));
  $$('.device-button').forEach(button => button.addEventListener('click', () => {
    $$('.device-button').forEach(device => device.classList.toggle('active', device === button));
    $('#mock-app').classList.toggle('mobile', button.dataset.device === 'mobile');
  }));

  const menu = $('#menu-toggle');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') === 'true';
    menu.setAttribute('aria-expanded', String(!open));
    $('#sidebar').classList.toggle('open', !open);
  });
  $$('.nav-link').forEach(link => link.addEventListener('click', () => {
    $$('.nav-link').forEach(item => item.classList.toggle('active', item === link));
    menu.setAttribute('aria-expanded', 'false');
    $('#sidebar').classList.remove('open');
  }));
})();
