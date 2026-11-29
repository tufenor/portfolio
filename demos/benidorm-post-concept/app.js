(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const initial = {
    headline: 'La ciudad mira al mar: un nuevo paseo conecta dos barrios históricos',
    deck: 'El proyecto propone recuperar el frente marítimo para caminar, encontrarse y disfrutar de la costa durante todo el año.',
    breaking: 'El paseo marítimo amplía su horario peatonal durante el fin de semana',
    edition: 'MIÉRCOLES, 29 DE NOVIEMBRE DE 2026'
  };
  const key = 'coastline-journal-demo-v1';
  const saved = (() => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } })();
  const title = $('#hero-title');
  const deck = $('.lead-deck');
  const breaking = $('#breaking-text');
  const edition = $('#edition-date');
  const toast = $('#toast');
  let toastTimer;
  let lang = 'es';

  const strings = {
    es: {
      breaking: 'ÚLTIMA HORA', date: 'EDICIÓN MEDITERRÁNEA · Nº 248', home: 'Portada', city: 'Ciudad', business: 'Economía', culture: 'Cultura', coast: 'Costa', living: 'Vivir aquí',
      weather: 'Benidorm · despejado', subscribe: 'Recibe el resumen', context: 'En contexto', today: 'HOY', latest: 'Lo último', kicker: 'UNA MIRADA LOCAL, ABIERTA AL MUNDO', edit: 'Editar contenido', stories: 'historias',
      searchTitle: 'Buscar en esta edición', searchPlaceholder: 'Prueba: playa, cultura, comercio', clear: 'Limpiar', noStories: 'No hay historias para esta búsqueda.', searchHint: 'Prueba otra palabra o sección.', more: 'Buscar en esta edición',
      newsletterKicker: 'UN BUEN RESUMEN, SIN RUIDO', newsletterTitle: 'La ciudad, en tu correo.', newsletterText: 'Un resumen de lo que importa, de lunes a viernes. Demostración: el formulario no envía datos.', emailLabel: 'Tu correo electrónico', emailPlaceholder: 'nombre@correo.com', emailButton: 'Quiero leerlo',
      editorKicker: 'PANEL LOCAL DE CONTENIDO', editorTitle: 'Ajusta el concepto', editorIntro: 'Los cambios se guardan solo en este navegador. No existe un servidor ni se envía información.', headlineLabel: 'Titular principal', deckLabel: 'Resumen principal', breakingLabel: 'Última hora', editionLabel: 'Edición', restore: 'Restaurar ejemplo', save: 'Guardar cambios',
      leadTitle: initial.headline, leadDeck: initial.deck, breakText: initial.breaking,
      rail1: 'Pequeños comercios prueban una ruta común para atraer visitas en invierno', rail1p: 'Una iniciativa piloto reúne a tiendas independientes de cuatro calles del centro.',
      rail2: 'Qué cambia en la playa con el nuevo plan de limpieza estacional', rail2p: 'Calendario, zonas y preguntas que los residentes han enviado al ayuntamiento.',
      agenda: 'La agenda local', agendaP: 'Exposiciones, encuentros y actividades para esta semana.',
      c1: 'Festival de cine documental abre convocatoria para creadores de la región', c1p: 'La muestra busca historias que expliquen cómo cambia la vida junto al Mediterráneo.',
      c2: 'El mercado municipal prueba un horario ampliado los sábados', c2p: 'El piloto de cuatro semanas incluirá puestos de productores de la comarca.',
      c3: 'Un tramo del sendero litoral estrena señalización accesible', c3p: 'La primera fase añade descansos, orientación y avisos sobre el estado del camino.',
      c4: 'Una guía independiente ayuda a los negocios a contar mejor su historia digital', c4p: 'Fotografía, horarios y una web clara: tres cambios sencillos que comienzan esta semana.',
      c5: 'Vecinos crean un archivo fotográfico compartido sobre la memoria del barrio', c5p: 'Las imágenes se digitalizarán y podrán consultarse en una exposición abierta.',
      footerStrong: 'Información local. Perspectiva amplia.', footerText: 'Proyecto conceptual para una publicación digital bilingüe. Todos los titulares, personas y datos son ficticios.', footerNews: 'Noticias', footerAgenda: 'Agenda', footerEdit: 'Editar esta demo',
      formSent: 'Vista previa: el formulario funciona localmente y no envía datos.', saved: 'Cambios guardados en este navegador.', reset: 'Se restauró el contenido de ejemplo.', toastSaved: 'Guardado localmente', toastReset: 'Ejemplo restaurado'
    },
    en: {
      breaking: 'BREAKING', date: 'MEDITERRANEAN EDITION · NO. 248', home: 'Front page', city: 'City', business: 'Business', culture: 'Culture', coast: 'Coast', living: 'Local life',
      weather: 'Benidorm · clear skies', subscribe: 'Get the briefing', context: 'In context', today: 'TODAY', latest: 'Latest', kicker: 'A LOCAL VIEW, OPEN TO THE WORLD', edit: 'Edit content', stories: 'stories',
      searchTitle: 'Search this edition', searchPlaceholder: 'Try: beach, culture, business', clear: 'Clear', noStories: 'No stories match this search.', searchHint: 'Try another word or section.', more: 'Search this edition',
      newsletterKicker: 'A BRIEFING, WITHOUT THE NOISE', newsletterTitle: 'The city, in your inbox.', newsletterText: 'A weekday summary of what matters. Demo: this form does not send data.', emailLabel: 'Your email address', emailPlaceholder: 'name@email.com', emailButton: 'Count me in',
      editorKicker: 'LOCAL CONTENT PANEL', editorTitle: 'Shape the concept', editorIntro: 'Changes are saved only in this browser. There is no server and no information is sent.', headlineLabel: 'Main headline', deckLabel: 'Main summary', breakingLabel: 'Breaking update', editionLabel: 'Edition line', restore: 'Restore example', save: 'Save changes',
      leadTitle: 'The city turns to the sea: a new promenade links two historic districts', leadDeck: 'The proposal would reclaim the waterfront as a place to walk, meet and enjoy the coast throughout the year.', breakText: 'The seafront promenade extends its pedestrian hours this weekend',
      rail1: 'Independent shops test a shared route to welcome winter visitors', rail1p: 'A pilot initiative brings together local businesses across four central streets.',
      rail2: 'What changes on the beach under the new seasonal cleaning plan', rail2p: 'A calendar, mapped zones and answers to residents’ questions.',
      agenda: 'The local calendar', agendaP: 'Exhibitions, meetups and things to do this week.',
      c1: 'Documentary film festival opens submissions to regional creators', c1p: 'The programme is looking for stories about life beside the Mediterranean.',
      c2: 'Municipal market tests longer opening hours on Saturdays', c2p: 'The four-week pilot will include producers from the surrounding area.',
      c3: 'A section of the coastal path adds accessible wayfinding', c3p: 'The first phase adds resting points, clear directions and trail updates.',
      c4: 'An independent guide helps local businesses tell their digital story', c4p: 'Photography, opening hours and a clear website: three practical improvements.',
      c5: 'Neighbours build a shared photo archive of the district’s past', c5p: 'The images will be digitised and shared in a free public exhibition.',
      footerStrong: 'Local information. A wider perspective.', footerText: 'Concept for a bilingual digital publication. All headlines, people and details are fictional.', footerNews: 'News', footerAgenda: 'What’s on', footerEdit: 'Edit this demo',
      formSent: 'Preview only: the form works locally and does not send data.', saved: 'Changes saved in this browser.', reset: 'Example content restored.', toastSaved: 'Saved locally', toastReset: 'Example restored'
    }
  };

  function notify(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
  }

  function applySaved() {
    title.textContent = saved.headline || (lang === 'es' ? initial.headline : strings.en.leadTitle);
    deck.textContent = saved.deck || (lang === 'es' ? initial.deck : strings.en.leadDeck);
    breaking.textContent = saved.breaking || (lang === 'es' ? initial.breaking : strings.en.breakText);
    edition.textContent = saved.edition || new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).toLocaleUpperCase(lang === 'es' ? 'es-ES' : 'en-GB');
  }

  function setLanguage(next) {
    lang = next;
    document.documentElement.lang = next === 'es' ? 'es' : 'en';
    $('#lang-toggle').textContent = next === 'es' ? 'EN' : 'ES';
    $('#lang-toggle').setAttribute('aria-label', next === 'es' ? 'Switch to English' : 'Cambiar a español');
    $('#breaking-label').textContent = strings[next].breaking;
    $('.edition span:last-child').textContent = strings[next].date;
    $$('.section-nav>a').forEach((item, index) => item.textContent = [strings[next].home, strings[next].city, strings[next].business, strings[next].culture, strings[next].coast, strings[next].living][index]);
    $('.weather-copy').textContent = strings[next].weather;
    $('#subscribe-top').textContent = strings[next].subscribe;
    $('.rail-heading h2').textContent = strings[next].context;
    $('.rail-heading span').textContent = strings[next].today;
    $('#latest-title').textContent = strings[next].latest;
    $('.section-heading .section-kicker').textContent = strings[next].kicker;
    $('#edit-content').lastChild.textContent = ` ${strings[next].edit}`;
    $('#search-panel label').textContent = strings[next].searchTitle;
    $('#story-search').placeholder = strings[next].searchPlaceholder;
    $('#clear-search').textContent = strings[next].clear;
    $('#empty-state strong').textContent = strings[next].noStories;
    $('#empty-state span').textContent = strings[next].searchHint;
    $('#load-more').innerHTML = `${strings[next].more} <span>⌕</span>`;
    $('.newsletter .section-kicker').textContent = strings[next].newsletterKicker;
    $('.newsletter h2').textContent = strings[next].newsletterTitle;
    $('.newsletter p').textContent = strings[next].newsletterText;
    $('label[for="newsletter-email"]').textContent = strings[next].emailLabel;
    $('#newsletter-email').placeholder = strings[next].emailPlaceholder;
    $('#newsletter-form button').innerHTML = `${strings[next].emailButton} <span>→</span>`;
    $('#editor-title').textContent = strings[next].editorTitle;
    $('.dialog-head .section-kicker').textContent = strings[next].editorKicker;
    $('#editor-form>p').textContent = strings[next].editorIntro;
    const editorLabels = $$('.editor-dialog label');
    [strings[next].headlineLabel, strings[next].deckLabel, strings[next].breakingLabel, strings[next].editionLabel].forEach((value, i) => { editorLabels[i].firstChild.textContent = value; });
    $('#reset-content').textContent = strings[next].restore;
    $('.save-button-primary').textContent = strings[next].save;
    $('.site-footer>div:nth-child(2)>strong').textContent = strings[next].footerStrong;
    $('.site-footer>div:nth-child(2)>p').textContent = strings[next].footerText;
    $$('.footer-links a').forEach((link, i) => link.textContent = i === 0 ? strings[next].footerNews : strings[next].footerAgenda);
    $('#edit-footer').textContent = strings[next].footerEdit;
    const pairs = [
      ['rail1', $('.rail-story:nth-of-type(1) h3')], ['rail1p', $('.rail-story:nth-of-type(1) p')],
      ['rail2', $('.rail-story:nth-of-type(2) h3')], ['rail2p', $('.rail-story:nth-of-type(2) p')],
      ['agenda', $('.rail-brief strong')], ['agendaP', $('.rail-brief p')],
      ['c1', $$('.story-card h3')[0]], ['c1p', $$('.story-card p')[0]],
      ['c2', $$('.story-card h3')[1]], ['c2p', $$('.story-card p')[1]],
      ['c3', $$('.story-card h3')[2]], ['c3p', $$('.story-card p')[2]],
      ['c4', $$('.story-card h3')[3]], ['c4p', $$('.story-card p')[3]],
      ['c5', $$('.story-card h3')[4]], ['c5p', $$('.story-card p')[4]]
    ];
    pairs.forEach(([id, target]) => { if (target) target.textContent = strings[next][id]; });
    applySaved();
  }

  applySaved();
  $('#lang-toggle').addEventListener('click', () => setLanguage(lang === 'es' ? 'en' : 'es'));
  $$('.section-nav>a').forEach(link => link.addEventListener('click', () => {
    $$('.section-nav>a').forEach(item => item.classList.remove('active'));
    link.classList.add('active');
    const category = link.dataset.filter;
    $$('.story-card').forEach(card => { card.hidden = category !== 'all' && card.dataset.category !== category; });
    updateCount();
  }));
  function updateCount() {
    const visible = $$('.story-card').filter(card => !card.hidden).length;
    $('#story-count').textContent = `${String(visible).padStart(2, '0')} ${strings[lang].stories}`;
    $('#empty-state').hidden = visible !== 0;
  }
  $('#search-toggle').addEventListener('click', () => {
    const panel = $('#search-panel');
    panel.hidden = !panel.hidden;
    if (!panel.hidden) $('#story-search').focus();
  });
  $('#story-search').addEventListener('input', event => {
    const query = event.target.value.trim().toLocaleLowerCase();
    $$('.story-card').forEach(card => { card.hidden = !`${card.dataset.title} ${card.textContent}`.toLocaleLowerCase().includes(query); });
    updateCount();
  });
  $('#clear-search').addEventListener('click', () => { $('#story-search').value = ''; $('#story-search').dispatchEvent(new Event('input')); $('#story-search').focus(); });
  $('#load-more').addEventListener('click', () => { $('#search-panel').hidden = false; $('#story-search').focus(); });
  $('#menu-toggle').addEventListener('click', event => {
    const button = event.currentTarget;
    const nav = $('#section-nav');
    const open = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('nav-open', !open);
  });
  $$('.save-button').forEach(button => button.addEventListener('click', () => {
    const savedState = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!savedState));
    button.textContent = savedState ? '☆' : '★';
    notify(savedState ? (lang === 'es' ? 'Artículo quitado de guardados' : 'Story removed from saved') : (lang === 'es' ? 'Artículo guardado en esta sesión' : 'Story saved for this session'));
  }));
  $('#newsletter-form').addEventListener('submit', event => {
    event.preventDefault();
    $('#form-message').textContent = strings[lang].formSent;
    event.currentTarget.reset();
  });
  const dialog = $('#editor-dialog');
  const editorForm = $('#editor-form');
  function openEditor() {
    editorForm.elements.headline.value = title.textContent;
    editorForm.elements.deck.value = deck.textContent;
    editorForm.elements.breaking.value = breaking.textContent;
    editorForm.elements.edition.value = edition.textContent;
    dialog.showModal();
  }
  $('#edit-content').addEventListener('click', openEditor);
  $('#edit-footer').addEventListener('click', openEditor);
  editorForm.addEventListener('submit', event => {
    event.preventDefault();
    saved.headline = editorForm.elements.headline.value.trim() || title.textContent;
    saved.deck = editorForm.elements.deck.value.trim() || deck.textContent;
    saved.breaking = editorForm.elements.breaking.value.trim() || breaking.textContent;
    saved.edition = editorForm.elements.edition.value.trim() || edition.textContent;
    localStorage.setItem(key, JSON.stringify(saved));
    applySaved();
    dialog.close();
    notify(strings[lang].toastSaved);
  });
  $('#reset-content').addEventListener('click', () => {
    Object.keys(saved).forEach(prop => delete saved[prop]);
    localStorage.removeItem(key);
    applySaved();
    openEditor();
    notify(strings[lang].toastReset);
  });
  $('#subscribe-top').addEventListener('click', () => $('#newsletter-email').focus({ preventScroll: false }));
})();
