(() => {
  const key = 'lexflow-demo-cases-v1';
  const defaults = [
    {id:'LX-1048',client:'Marina Costa',matter:'Revisão de contrato comercial',area:'Contratos',owner:'Larissa Mendes',initials:'MC',ownerInitials:'LM',status:'Em andamento',due:'Hoje · 16:00',tone:'mint'},
    {id:'LX-1045',client:'André Nogueira',matter:'Acompanhamento trabalhista',area:'Trabalhista',owner:'Pedro Alves',initials:'AN',ownerInitials:'PA',status:'Em revisão',due:'Amanhã',tone:'sand'},
    {id:'LX-1042',client:'Residencial Ipê',matter:'Notificação extrajudicial',area:'Imobiliário',owner:'Camila Rocha',initials:'RI',ownerInitials:'CR',status:'Novo',due:'02 dez',tone:'blue'},
    {id:'LX-1039',client:'Helena Martins',matter:'Acordo de guarda',area:'Família',owner:'Larissa Mendes',initials:'HM',ownerInitials:'LM',status:'Em andamento',due:'04 dez',tone:'rose'},
    {id:'LX-1036',client:'Oficina Horizonte',matter:'Ajuste societário',area:'Empresarial',owner:'Pedro Alves',initials:'OH',ownerInitials:'PA',status:'Em revisão',due:'05 dez',tone:'mint'},
    {id:'LX-1032',client:'Daniel e Laura',matter:'Inventário extrajudicial',area:'Família',owner:'Camila Rocha',initials:'DL',ownerInitials:'CR',status:'Pausado',due:'Aguardando documentos',tone:'sand'}
  ];
  const read = () => { try { const value=JSON.parse(localStorage.getItem(key)); return Array.isArray(value)?value:defaults; } catch { return defaults; } };
  let cases=read(), query='', statusFilter='Todos os status', editingId=null;
  const rows=document.getElementById('case-rows'), mobile=document.getElementById('mobile-case-list'), search=document.getElementById('case-search'), filter=document.getElementById('filter-status'), dialog=document.getElementById('case-dialog'), form=document.getElementById('case-form'), toast=document.getElementById('toast');
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const toneClass=t=>({mint:'av-mint',sand:'av-sand',blue:'av-blue',rose:'av-rose'}[t]||'av-mint');
  const statusClass=s=>({'Em andamento':'st-active','Em revisão':'st-review','Novo':'st-new','Pausado':'st-paused'}[s]||'st-new');
  let toastTimer;
  const notify=message=>{toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2400);};
  const persist=()=>{try{localStorage.setItem(key,JSON.stringify(cases));}catch{notify('Não foi possível salvar neste navegador.');}};
  const filtered=()=>cases.filter(item=>{
    const terms=`${item.client} ${item.matter} ${item.area} ${item.owner} ${item.id}`.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const normalized=query.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    return (!normalized||terms.includes(normalized))&&(statusFilter==='Todos os status'||item.status===statusFilter);
  });
  function render(){
    const list=filtered();
    document.getElementById('case-total').textContent=String(cases.length).padStart(2,'0');
    document.getElementById('nav-count').textContent=String(cases.length).padStart(2,'0');
    document.getElementById('visible-count').textContent=`Mostrando ${list.length} de ${cases.length} atendimentos${cases.length>defaults.length?' · editado localmente':''}`;
    rows.innerHTML=list.length?list.map(item=>`<tr><td><div class="case-title"><span class="case-avatar ${toneClass(item.tone)}">${esc(item.initials)}</span><span><strong><button class="case-open" data-edit="${esc(item.id)}">${esc(item.client)}</button></strong><small>${esc(item.matter)} · ${esc(item.id)}</small></span></div></td><td><span class="area-tag">${esc(item.area)}</span></td><td><div class="assignee"><span>${esc(item.ownerInitials)}</span>${esc(item.owner)}</div></td><td><span class="status ${statusClass(item.status)}">${esc(item.status)}</span></td><td>${esc(item.due)}</td><td><button class="case-more" data-status="${esc(item.id)}" aria-label="Alterar status de ${esc(item.client)}">···</button></td></tr>`).join(''):`<tr><td colspan="6"><div class="empty-state"><strong>Nenhum atendimento encontrado</strong>Ajuste a busca ou o filtro para ver os registros.</div></td></tr>`;
    mobile.innerHTML=list.length?list.map(item=>`<article class="mobile-case-card"><div class="mobile-case-top"><div class="case-title"><span class="case-avatar ${toneClass(item.tone)}">${esc(item.initials)}</span><span><strong><button class="case-open" data-edit="${esc(item.id)}">${esc(item.client)}</button></strong><small>${esc(item.matter)} · ${esc(item.id)}</small></span></div><button class="case-more" data-status="${esc(item.id)}" aria-label="Alterar status de ${esc(item.client)}">···</button></div><div class="mobile-case-meta"><span class="area-tag">${esc(item.area)}</span><small>Responsável: ${esc(item.owner)}</small></div><div class="mobile-case-bottom"><span class="status ${statusClass(item.status)}">${esc(item.status)}</span><small>${esc(item.due)}</small></div></article>`).join(''):`<div class="empty-state"><strong>Nenhum atendimento encontrado</strong>Ajuste a busca ou o filtro.</div>`;
    document.getElementById('active-count').textContent=String(cases.filter(item=>item.status!=='Pausado').length).padStart(2,'0');
    document.getElementById('new-count').textContent=String(cases.filter(item=>item.status==='Novo').length+5).padStart(2,'0');
    document.getElementById('due-count').textContent=String(Math.min(9,cases.filter(item=>item.due.includes('Hoje')||item.due.includes('Amanhã')).length+2)).padStart(2,'0');
    document.querySelectorAll('[data-edit]').forEach(button=>button.addEventListener('click',()=>openEdit(button.dataset.edit)));
    document.querySelectorAll('[data-status]').forEach(button=>button.addEventListener('click',()=>cycleStatus(button.dataset.status)));
  }
  function cycleStatus(id){const item=cases.find(row=>row.id===id);if(!item)return;const states=['Em andamento','Em revisão','Novo','Pausado'];item.status=states[(states.indexOf(item.status)+1)%states.length];persist();render();notify(`Status atualizado na demonstração: ${item.status}.`);}
  function openNew(){editingId=null;form.reset();form.querySelector('[name="client"]').readOnly=false;form.querySelector('.eyebrow').textContent='NOVO REGISTRO';form.querySelector('h2').textContent='Novo atendimento';document.getElementById('save-case').textContent='Adicionar atendimento';dialog.showModal();}
  function openEdit(id){const item=cases.find(row=>row.id===id);if(!item)return;editingId=id;form.elements.client.value=item.client;form.elements.matter.value=item.matter;form.elements.area.value=item.area;form.elements.due.value='';form.querySelector('.eyebrow').textContent='EDIÇÃO LOCAL';form.querySelector('h2').textContent='Editar atendimento';document.getElementById('save-case').textContent='Salvar alterações';dialog.showModal();}
  document.getElementById('new-case').addEventListener('click',openNew);
  form.addEventListener('submit',event=>{event.preventDefault();const data=new FormData(form);const client=String(data.get('client')||'').trim(),matter=String(data.get('matter')||'').trim();if(!client||!matter)return;const area=String(data.get('area'));const rawDate=String(data.get('due')||'');const due=rawDate?new Date(`${rawDate}T12:00:00`).toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}):'A combinar';if(editingId){const item=cases.find(row=>row.id===editingId);if(item){item.client=client;item.matter=matter;item.area=area;item.due=due;}notify('Alterações salvas neste navegador.');}else{const initials=client.split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();cases.unshift({id:`LX-${Math.floor(1050+Math.random()*800)}`,client,matter,area,owner:'Larissa Mendes',initials,ownerInitials:'LM',status:'Novo',due,tone:'mint'});notify('Atendimento de demonstração adicionado.');}persist();render();dialog.close();});
  search.addEventListener('input',()=>{query=search.value;render();});
  const states=['Todos os status','Em andamento','Em revisão','Novo','Pausado'];filter.addEventListener('click',()=>{statusFilter=states[(states.indexOf(statusFilter)+1)%states.length];filter.innerHTML=`${esc(statusFilter)} <span>⌄</span>`;render();});
  document.getElementById('dismiss-tip').addEventListener('click',()=>document.querySelector('.tip-card').remove());
  document.getElementById('menu-toggle').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('open'));
  document.querySelectorAll('.nav-link').forEach(link=>link.addEventListener('click',()=>document.getElementById('sidebar').classList.remove('open')));
  render();
})();
