(() => {
  const state = { connection: 'online', sent: 0, events: 0, check: [true, false, false, true] };
  const chat = document.querySelector('#chat-body');
  const composer = document.querySelector('#composer');
  const input = document.querySelector('#message-input');
  const status = document.querySelector('#connection-status');
  const notice = document.querySelector('#chat-notice');
  const eventList = document.querySelector('#event-list');
  const summary = document.querySelector('#summary-text');
  const eventSummary = document.querySelector('.event-summary b');
  const count = document.querySelector('#check-count');
  const checklist = [...document.querySelectorAll('#checklist li')];
  const sendButton = document.querySelector('.send-button');

  const safeText = (value) => value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function updateChecklist(index, value) {
    state.check[index] = value;
    checklist.forEach((item, i) => {
      item.classList.toggle('done', state.check[i]);
      item.querySelector('.check-icon').textContent = state.check[i] ? '✓' : '○';
    });
    count.textContent = `${state.check.filter(Boolean).length} / ${state.check.length}`;
  }

  function addEvent(title, detail, kind = 'info') {
    const item = document.createElement('li');
    item.className = 'event-item';
    item.innerHTML = `<span class="event-marker ${kind}-marker"></span><div><b>${safeText(title)}</b><small>${safeText(detail)}</small></div><time>${new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date())}</time>`;
    eventList.prepend(item);
    while (eventList.children.length > 7) eventList.lastElementChild.remove();
    state.events += 1;
  }

  function setConnection(next) {
    state.connection = next;
    document.querySelectorAll('[data-connection]').forEach((button) => {
      const selected = button.dataset.connection === next;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    const descriptions = {
      online: ['Conectada', 'Mensagens de teste são locais e não são transmitidas.', '✓', 'Sem erro no cenário', 'O chat está respondendo normalmente.', 'good-marker'],
      slow: ['Instável', 'Este cenário simula uma resposta que demora.', '◷', 'Resposta lenta simulada', 'Aguarde e evite repetir o envio.', 'info-marker'],
      offline: ['Desconectada', 'Falha simulada: reconecte o cenário para tentar novamente.', '!', 'Conexão indisponível', 'A mensagem não foi adicionada. Nenhum dado saiu do navegador.', 'error-marker']
    }[next];
    status.className = `connection-status ${next}`;
    status.innerHTML = `<span class="state-dot ${next === 'online' ? 'online-dot' : next === 'slow' ? 'slow-dot' : 'offline-dot'}"></span><span>${descriptions[0]}</span>`;
    notice.className = `chat-notice ${next}`;
    notice.innerHTML = `<span class="notice-symbol">${descriptions[2]}</span><span>${descriptions[1]}</span>`;
    eventSummary.textContent = descriptions[3];
    summary.textContent = descriptions[4];
    sendButton.disabled = next === 'offline';
    updateChecklist(0, true);
    updateChecklist(2, next !== 'offline');
    addEvent(next === 'online' ? 'Conexão restabelecida' : next === 'slow' ? 'Latência simulada' : 'Conexão interrompida', descriptions[4], descriptions[5]);
  }

  updateChecklist(0, true);
  updateChecklist(3, true);

  document.querySelectorAll('[data-connection]').forEach((button) => {
    button.addEventListener('click', () => setConnection(button.dataset.connection));
  });

  input.addEventListener('input', () => updateChecklist(1, input.value.trim().length > 0));

  composer.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || state.connection === 'offline') return;
    const bubble = document.createElement('div');
    bubble.className = 'chat-message sent';
    const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date());
    bubble.innerHTML = `<div class="message-content"><span class="message-name">Você <time>${time}</time></span><p>${safeText(message)}</p><span class="message-status">${state.connection === 'slow' ? 'Aguardando · simulado' : 'Entregue · simulado'}</span></div>`;
    chat.append(bubble);
    input.value = '';
    updateChecklist(1, false);
    updateChecklist(2, true);
    state.sent += 1;
    addEvent('Mensagem de teste', state.connection === 'slow' ? 'Entrega atrasada simulada · sem servidor' : 'Adicionada somente à tela local', 'good');
    if (state.connection === 'slow') {
      setTimeout(() => {
        const delivery = bubble.querySelector('.message-status');
        if (delivery && state.connection !== 'offline') delivery.textContent = 'Entregue · simulado';
        addEvent('Retorno simulado', 'A interface retomou o estado conectado', 'good');
      }, 1400);
    }
    chat.scrollTop = chat.scrollHeight;
  });

  document.querySelector('#reset-lab').addEventListener('click', () => window.location.reload());
})();
