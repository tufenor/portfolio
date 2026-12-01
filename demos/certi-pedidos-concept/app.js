const examples = [
  { id: "NX-2048", service: "Matrícula atualizada", city: "Campinas", date: "29 nov 2026", status: "Em análise", next: "Conferir referência do imóvel" },
  { id: "NX-2047", service: "Certidão de ônus reais", city: "Valinhos", date: "29 nov 2026", status: "Recebido", next: "Triagem inicial pela equipe" },
  { id: "NX-2046", service: "Pesquisa de matrícula", city: "Jundiaí", date: "28 nov 2026", status: "Aguardando retorno", next: "Solicitar dado complementar" },
  { id: "NX-2045", service: "Certidão de inteiro teor", city: "Campinas", date: "28 nov 2026", status: "Recebido", next: "Triagem inicial pela equipe" }
];

const tbody = document.querySelector("#request-rows");
const search = document.querySelector("#row-search");
const filter = document.querySelector("#status-filter");
const empty = document.querySelector("#empty-rows");
const form = document.querySelector("#request-form");
const feedback = document.querySelector("#form-feedback");

function drawRows() {
  const term = (search?.value || "").trim().toLocaleLowerCase("pt-BR");
  const status = filter?.value || "all";
  const rows = examples.filter((item) => {
    const matchesStatus = status === "all" || item.status === status;
    const matchesText = `${item.id} ${item.service} ${item.city} ${item.next}`.toLocaleLowerCase("pt-BR").includes(term);
    return matchesStatus && matchesText;
  });
  tbody.innerHTML = rows.map((item) => {
    const className = item.status === "Em análise" ? "analysis" : item.status === "Aguardando retorno" ? "waiting" : "";
    return `<tr><td>${item.id}</td><td>${item.service}</td><td>${item.city}</td><td>${item.date}</td><td><span class="state-pill ${className}">${item.status}</span></td><td>${item.next}</td></tr>`;
  }).join("");
  empty.hidden = rows.length !== 0;
}

search?.addEventListener("input", drawRows);
filter?.addEventListener("change", drawRows);
drawRows();

document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    const select = document.querySelector("#service");
    const option = [...select.options].find((item) => item.text === link.dataset.service);
    if (option) select.value = option.value;
  });
});

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const protocol = `NX-DEMO-${String(Math.floor(1000 + Math.random() * 9000))}`;
  feedback.innerHTML = `<strong>Simulação concluída · ${protocol}</strong><p>O exemplo mostra a confirmação que a pessoa receberia. Nenhum dado foi enviado, salvo ou compartilhado.</p>`;
  feedback.hidden = false;
  feedback.focus?.();
});

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#main-nav");
menuToggle?.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Fechar navegação" : "Abrir navegação");
  nav.classList.toggle("is-open", open);
});
nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Abrir navegação");
  nav.classList.remove("is-open");
}));
