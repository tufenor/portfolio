(() => {
  const KEY = "atelie-norte-crud-demo-v1";
  const seed = [
    { id: crypto.randomUUID(), name: "Caneca Horizonte", sku: "CER-042", category: "Cerâmica", stock: 18, price: 68, active: true, icon: "◌", tone: "terra" },
    { id: crypto.randomUUID(), name: "Jarra Brisa", sku: "CER-038", category: "Cerâmica", stock: 4, price: 124.9, active: true, icon: "♧", tone: "sage" },
    { id: crypto.randomUUID(), name: "Guardanapo Linho", sku: "TEX-017", category: "Têxtil", stock: 32, price: 29.9, active: true, icon: "▤", tone: "sky" },
    { id: crypto.randomUUID(), name: "Bandeja Areia", sku: "MES-009", category: "Mesa posta", stock: 7, price: 89, active: true, icon: "▱", tone: "sand" },
    { id: crypto.randomUUID(), name: "Vaso Duna", sku: "DEC-024", category: "Decoração", stock: 3, price: 145, active: true, icon: "♙", tone: "terra" },
    { id: crypto.randomUUID(), name: "Prato Maré", sku: "CER-031", category: "Cerâmica", stock: 11, price: 54, active: false, icon: "◉", tone: "sage" }
  ];
  const $ = (s) => document.querySelector(s);
  const state = { products: [], activity: [], api: false, toastTimer: null };
  const dialog = $("#product-dialog");
  const money = (value) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(value) || 0);
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const load = () => {
    try { const value = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(value) ? value : structuredClone(seed); }
    catch { return structuredClone(seed); }
  };
  const save = () => { if (!state.api) localStorage.setItem(KEY, JSON.stringify(state.products)); };
  const log = (action, product) => {
    state.activity.unshift({ action, name: product.name, time: new Date() });
    state.activity = state.activity.slice(0, 4);
  };
  const toast = (message) => {
    const el = $("#toast"); el.textContent = message; el.classList.add("show");
    clearTimeout(state.toastTimer); state.toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  };
  const stockClass = (p) => p.active && Number(p.stock) <= 6 ? "low" : p.active ? "ok" : "paused";
  const filtered = () => {
    const q = $("#search").value.trim().toLocaleLowerCase("pt-BR");
    const category = $("#category-filter").value, stock = $("#stock-filter").value;
    return state.products.filter(p => {
      const matchesQ = !q || `${p.name} ${p.sku}`.toLocaleLowerCase("pt-BR").includes(q);
      const matchesCategory = category === "all" || p.category === category;
      const type = stockClass(p); const matchesStock = stock === "all" || (stock === "low" ? type === "low" : type === "ok");
      return matchesQ && matchesCategory && matchesStock;
    });
  };
  const render = () => {
    const products = state.products;
    const active = products.filter(p => p.active);
    const low = active.filter(p => Number(p.stock) <= 6);
    const totalValue = products.reduce((sum, p) => sum + Number(p.stock) * Number(p.price), 0);
    $("#stat-items").textContent = products.length;
    $("#stat-low").textContent = low.length;
    $("#stat-value").textContent = money(totalValue);
    $("#stat-active").textContent = active.length;
    $("#nav-count").textContent = products.length;
    const banner = $("#attention-banner"); banner.classList.toggle("good", low.length === 0);
    $("#attention-title").textContent = low.length ? `${low.length} ${low.length === 1 ? "item precisa" : "itens precisam"} de reposição` : "Tudo em ordem";
    $("#attention-copy").textContent = low.length ? `${low.map(p => p.name).join(", ")} ${low.length === 1 ? "está" : "estão"} com até 6 unidades.` : "Nenhum item está abaixo do estoque mínimo.";
    const cats = [...new Set(products.map(p => p.category))].sort((a,b) => a.localeCompare(b, "pt-BR"));
    const categoryFilter = $("#category-filter"), previous = categoryFilter.value;
    categoryFilter.innerHTML = `<option value="all">Todas as categorias</option>${cats.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}`;
    if (cats.includes(previous)) categoryFilter.value = previous;
    const rows = filtered();
    $("#product-rows").innerHTML = rows.map(p => {
      const status = stockClass(p), percent = Math.min(100, Math.round(Number(p.stock) / 35 * 100));
      return `<tr data-id="${escapeHtml(p.id)}"><td><div class="product-cell"><span class="product-thumb ${escapeHtml(p.tone || "sage")}">${escapeHtml(p.icon || "▦")}</span><span><strong class="product-title">${escapeHtml(p.name)}</strong><small class="product-sub">Atualizado recentemente</small></span></div></td><td><span class="sku">${escapeHtml(p.sku)}</span></td><td><span class="category-pill">${escapeHtml(p.category)}</span></td><td><span class="stock-cell ${status}"><span>${Number(p.stock)}</span><span class="stock-bar"><i style="width:${percent}%"></i></span></span></td><td>${money(p.price)}</td><td><span class="status-pill ${status === "ok" ? "" : status}">${status === "low" ? "Estoque baixo" : status === "paused" ? "Pausado" : "Ativo"}</span></td><td><div class="row-actions"><button type="button" data-action="edit" aria-label="Editar ${escapeHtml(p.name)}" title="Editar">✎</button><button type="button" data-action="delete" aria-label="Excluir ${escapeHtml(p.name)}" title="Excluir">×</button></div></td></tr>`;
    }).join("");
    $("#empty-state").hidden = rows.length !== 0;
    $("#product-rows").closest("table").hidden = rows.length === 0;
    $("#result-count").textContent = `${rows.length} ${rows.length === 1 ? "produto" : "produtos"}`;
    $("#activity-list").innerHTML = state.activity.length ? state.activity.map(a=>`<div class="activity-row"><span class="activity-icon ${a.action === "edit" ? "edit" : ""}">${a.action === "delete" ? "×" : a.action === "edit" ? "✎" : "+"}</span><span class="activity-text"><strong>${a.action === "delete" ? "Produto removido" : a.action === "edit" ? "Produto atualizado" : "Produto cadastrado"}: ${escapeHtml(a.name)}</strong><small>Operação registrada nesta prévia</small></span><span class="activity-time">agora</span></div>`).join("") : `<div class="activity-row"><span class="activity-icon">↻</span><span class="activity-text"><strong>Catálogo pronto para uso</strong><small>As movimentações aparecerão aqui.</small></span></div>`;
    $("#last-updated").textContent = state.activity.length ? "Agora mesmo" : "Dados iniciais";
  };
  const resetForm = () => { $("#product-form").reset(); $("#product-id").value = ""; $("#product-stock").value = "12"; $("#dialog-title").textContent = "Novo produto"; $("#save-product").innerHTML = "Salvar produto <span>→</span>"; $("#form-error").hidden = true; };
  const openForm = (product) => {
    resetForm();
    if (product) {
      $("#dialog-title").textContent = "Editar produto"; $("#save-product").innerHTML = "Salvar alterações <span>→</span>";
      $("#product-id").value = product.id; $("#product-name").value = product.name; $("#product-sku").value = product.sku;
      $("#product-category").value = [...$("#product-category").options].some(o=>o.value===product.category) ? product.category : "Outra";
      $("#product-stock").value = product.stock; $("#product-price").value = product.price; $("#product-active").value = product.active ? "active" : "paused";
    }
    dialog.showModal(); setTimeout(() => $("#product-name").focus(), 0);
  };
  const apiCall = async (url, options={}) => {
    const response = await fetch(url, { ...options, headers: { "Content-Type": "application/json", ...(options.headers || {}) } });
    if (!response.ok) throw new Error((await response.json().catch(()=>({}))).error || `Falha ${response.status}`);
    return response.status === 204 ? null : response.json();
  };
  const tryApi = async () => {
    try { state.products = await apiCall("/api/items"); state.api = true; $(".live-status").innerHTML = "<i></i> API Python + SQLite"; }
    catch { state.products = load(); state.api = false; }
  };
  $("#add-product").addEventListener("click", ()=>openForm());
  $("#close-dialog").addEventListener("click", ()=>dialog.close()); $("#cancel-dialog").addEventListener("click", ()=>dialog.close());
  dialog.addEventListener("click", e=>{if(e.target===dialog)dialog.close();});
  $("#product-form").addEventListener("submit", async e=>{
    e.preventDefault();
    const id=$("#product-id").value, sku=$("#product-sku").value.trim().toUpperCase();
    const product={name:$("#product-name").value.trim(),sku,category:$("#product-category").value,stock:Number($("#product-stock").value),price:Number($("#product-price").value),active:$("#product-active").value==="active"};
    const duplicate=state.products.some(p=>p.sku.toUpperCase()===sku&&p.id!==id);
    if(duplicate){$("#form-error").textContent="Este código já está cadastrado. Use um código diferente.";$("#form-error").hidden=false;$("#product-sku").focus();return;}
    try{
      let saved;
      if(state.api){saved=id?await apiCall(`/api/items/${encodeURIComponent(id)}`,{method:"PUT",body:JSON.stringify(product)}):await apiCall("/api/items",{method:"POST",body:JSON.stringify(product)});}
      else {saved={...product,id:id||crypto.randomUUID(),icon:"▦",tone:"sage"};if(id)state.products=state.products.map(p=>p.id===id?{...p,...saved}:p);else state.products.unshift(saved);save();}
      log(id?"edit":"create",saved);await tryApi();render();dialog.close();toast(id?"Produto atualizado":"Produto cadastrado");
    }catch(err){$("#form-error").textContent=err.message;$("#form-error").hidden=false;}
  });
  $("#product-rows").addEventListener("click", async e=>{
    const btn=e.target.closest("button[data-action]");if(!btn)return;const row=btn.closest("tr"),product=state.products.find(p=>p.id===row.dataset.id);if(!product)return;
    if(btn.dataset.action==="edit"){openForm(product);return;}
    if(!window.confirm(`Excluir “${product.name}” do catálogo de demonstração?`))return;
    try{if(state.api)await apiCall(`/api/items/${encodeURIComponent(product.id)}`,{method:"DELETE"});else state.products=state.products.filter(p=>p.id!==product.id);log("delete",product);save();await tryApi();render();toast("Produto removido");}catch(err){toast(err.message);}
  });
  $("#search").addEventListener("input",render);$("#category-filter").addEventListener("change",render);$("#stock-filter").addEventListener("change",render);
  $("#clear-filters").addEventListener("click",()=>{$("#search").value="";$("#category-filter").value="all";$("#stock-filter").value="all";render();});
  $("#export-csv").addEventListener("click",()=>{const data=filtered();const lines=[["nome","codigo","categoria","estoque","preco","situacao"],...data.map(p=>[p.name,p.sku,p.category,p.stock,p.price,p.active?"ativo":"pausado"])];const csv=lines.map(row=>row.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(",")).join("\r\n");const url=URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="atelie-norte-catalogo.csv";a.click();URL.revokeObjectURL(url);toast("CSV exportado");});
  $("#reset-demo").addEventListener("click",async()=>{if(!window.confirm("Restaurar os dados fictícios originais? As alterações locais serão removidas."))return;localStorage.removeItem(KEY);state.activity=[];await tryApi();if(state.api)try{await apiCall("/api/reset",{method:"POST"});state.products=await apiCall("/api/items");}catch{}else state.products=load();render();toast("Dados de demonstração restaurados");});
  document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#search").focus();}if(e.key==="Escape"&&dialog.open)dialog.close();});
  (async()=>{await tryApi();render();})();
})();
