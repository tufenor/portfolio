(() => {
  const $ = (selector, root = document) => root.querySelectorAll(selector);
  const one = (selector, root = document) => root.querySelector(selector);
  const KEY = 'one-product-page-kit-v1';
  const defaults = window.PRODUCT_PAGE_CONTENT || {};
  const textKeys = ['brand','tagline','eyebrow','description','cta','price','priceNote','storyBody','productTitle','productDetails','faq1q','faq1a','faq2q','faq2a','faq3q','faq3a'];
  const textNames = {brand:'brand',tagline:'tagline',eyebrow:'eyebrow',description:'description',cta:'cta',price:'price',priceNote:'priceNote',storyBody:'storyBody',productTitle:'productTitle',productDetails:'productDetails',faq1q:'faq1q',faq1a:'faq1a',faq2q:'faq2q',faq2a:'faq2a',faq3q:'faq3q',faq3a:'faq3a'};
  const field = (key) => one(`[data-field="${key}"]`);
  function toast(message) { const el=one('#toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove('show'),2600); }
  function safeHeadline(value) { const parts=String(value||'').split('|').map(x=>x.trim()); const first=parts[0]||''; const second=parts.slice(1).join(' ').trim(); const esc=x=>x.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); return second?`${esc(first)}.<br><em>${esc(second)}.</em>`:esc(first); }
  function render(data) {
    for (const key of textKeys) { const el=field(textNames[key]||key); if(el) el.textContent=String(data[key]??''); }
    const headline=one('[data-headline]'); if(headline) headline.innerHTML=safeHeadline(data.headline);
    const storyTitle=one('[data-headline="storyTitle"]'); if(storyTitle) storyTitle.innerHTML=safeHeadline(data.storyTitle);
    const closingTitle=one('[data-headline="closingTitle"]'); if(closingTitle) closingTitle.innerHTML=safeHeadline(data.closingTitle);
    const faqTitle=one('[data-headline="faqTitle"]'); if(faqTitle) faqTitle.innerHTML=safeHeadline(data.faqTitle);
    for (const key of ['heroImage','detailImage','textureImage']) { const img=one(`[data-image="${key}"]`); if(img) img.src=String(data[key]||''); }
    document.title=String(data.pageTitle||'Página de produto'); const meta=one('meta[name="description"]'); if(meta) meta.content=String(data.metaDescription||'');
    [['heroImage','heroAlt'],['detailImage','detailAlt'],['textureImage','textureAlt']].forEach(([imageKey,altKey])=>{const img=one(`[data-image="${imageKey}"]`);if(img)img.alt=String(data[altKey]||'Imagem do produto');});
    const benefits=String(data.benefits||'').split('\n'); ['benefit1','benefit2','benefit3'].forEach((key,i)=>{const el=field(key); if(el) el.textContent=`0${i+1} — ${benefits[i]||''}`;});
  }
  function formData() {
    const f=one('#edit-form'); const fd=new FormData(f); const data={...defaults};
    for (const key of ['brand','tagline','eyebrow','headline','description','cta','price','priceNote','storyTitle','storyBody','productTitle','productDetails','heroImage','detailImage','textureImage','heroAlt','detailAlt','textureAlt','pageTitle','metaDescription','checkoutUrl']) data[key]=String(fd.get(key)||'').trim();
    const faq=String(fd.get('faq')||'').split('\n').map(x=>x.trim()).filter(Boolean); [1,2,3].forEach((n,i)=>{data[`faq${n}q`]=faq[i*2]||'';data[`faq${n}a`]=faq[i*2+1]||'';});
    const benefits=String(fd.get('benefits')||'').split('\n').map(x=>x.trim()); data.benefit1=benefits[0]||''; data.benefit2=benefits[1]||''; data.benefit3=benefits[2]||''; return data;
  }
  function fillForm(data) { const f=one('#edit-form'); for (const key of Object.keys(data)) if(f.elements[key]) f.elements[key].value=data[key]||''; f.elements.benefits.value=[data.benefit1,data.benefit2,data.benefit3].map(x=>String(x||'').replace(/^0\d — /,'')).join('\n'); f.elements.faq.value=[data.faq1q,data.faq1a,data.faq2q,data.faq2a,data.faq3q,data.faq3a].join('\n'); }
  function openEditor(){const box=one('#editor');box.classList.add('is-open');box.setAttribute('aria-hidden','false');one('#editor-close').focus();}
  function closeEditor(){const box=one('#editor');box.classList.remove('is-open');box.setAttribute('aria-hidden','true');one('#edit-open').focus();}
  function checkout(){const url=String(current.checkoutUrl||'').trim(); if(/^https:\/\//i.test(url)){window.open(url,'_blank','noopener,noreferrer');return;} const d=one('#checkout-dialog'); if(d.showModal)d.showModal(); else toast('Configure checkoutUrl no content.js.');}
  function downloadConfig(data){const payload='window.PRODUCT_PAGE_CONTENT = '+JSON.stringify(data,null,2)+';\n';const blob=new Blob([payload],{type:'text/javascript;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='content.js';a.click();URL.revokeObjectURL(a.href);localStorage.removeItem(KEY);toast('content.js baixado. Substitua o original e recarregue a página.');}
  let current={...defaults}; try { const saved=JSON.parse(localStorage.getItem(KEY)||'{}'); current={...defaults,...saved}; } catch {}
  render(current); fillForm(current);
  one('#edit-open').addEventListener('click',openEditor); one('#editor-close').addEventListener('click',closeEditor); one('#editor-close-scrim').addEventListener('click',closeEditor);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&one('#editor').classList.contains('is-open'))closeEditor();});
  one('#edit-form').addEventListener('submit',e=>{e.preventDefault();current=formData();localStorage.setItem(KEY,JSON.stringify(current));render(current);toast('Prévia salva neste navegador.');closeEditor();});
  one('#download-config').addEventListener('click',()=>downloadConfig(formData()));
  one('#edit-reset').addEventListener('click',()=>{localStorage.removeItem(KEY);current={...defaults};fillForm(current);render(current);toast('Conteúdo de exemplo restaurado.');});
  $('[data-cta]').forEach(button=>button.addEventListener('click',checkout)); one('#dialog-ok').addEventListener('click',()=>one('#checkout-dialog').close());
})();
