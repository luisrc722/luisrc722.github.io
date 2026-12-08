import {compareContacts} from "./contacts.mjs";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const motionButton = document.querySelector("#motion-toggle");
let paused = false;
const animations = new Set();
function updateMotion() {
  document.body.classList.toggle("motion-enabled", !reducedMotion.matches);
  document.body.classList.toggle("motion-paused", paused);
  motionButton.hidden = false;
  motionButton.disabled = reducedMotion.matches;
  motionButton.textContent = reducedMotion.matches ? "Movimiento reducido" : paused ? "Activar movimiento" : "Pausar movimiento";
  if (paused || reducedMotion.matches) animations.forEach((animation) => animation.cancel());
}
motionButton.addEventListener("click", () => { paused = !paused; updateMotion(); });
reducedMotion.addEventListener("change", updateMotion);
updateMotion();

async function loadJSON(path) {
  const response = await fetch(new URL(path, import.meta.url), {credentials: "omit"});
  if (!response.ok) throw new Error("No se pudo cargar la muestra.");
  return response.json();
}
const fold = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");

async function setupFilters() {
  const status = document.querySelector("#filter-status");
  try {
    const data = await loadJSON("./projects.json");
    const cards = [...document.querySelectorAll("[data-project]")];
    const areas = ["desarrollo", "automatizacion", "ti"];
    if (data.version !== 1 || !Array.isArray(data.projects) || data.projects.length !== cards.length) throw new Error("Catálogo incompleto.");
    const catalog = new Map();
    for (const item of data.projects) {
      if (!item || typeof item.id !== "string" || catalog.has(item.id)
        || !Array.isArray(item.areas) || !item.areas.length || !item.areas.every((area) => areas.includes(area))
        || !Array.isArray(item.technologies) || !item.technologies.every((technology) => typeof technology === "string")
        || typeof item.title !== "string" || typeof item.description !== "string") throw new Error("Catálogo inválido.");
      catalog.set(item.id, item);
    }
    if (cards.some((card) => !catalog.has(card.dataset.project))) throw new Error("Faltan proyectos.");
    let selected = "todos";
    const search = document.querySelector("#project-search");
    const buttons = [...document.querySelectorAll("[data-filter]")];
    const apply = () => {
      const query = fold(search.value.trim());
      let count = 0;
      cards.forEach((card) => {
        const item = catalog.get(card.dataset.project);
        const show = (selected === "todos" || item.areas.includes(selected))
          && fold([item.title, item.description, ...item.technologies].join(" ")).includes(query);
        const wasHidden = card.hidden;
        card.hidden = !show;
        if (show) {
          count += 1;
          if (wasHidden && !paused && !reducedMotion.matches && typeof card.animate === "function") {
            const animation = card.animate([{opacity: .45}, {opacity: 1}], {duration: 180});
            animations.add(animation);
            animation.finished.finally(() => animations.delete(animation)).catch(() => {});
          }
        }
      });
      status.textContent = `${count} de ${cards.length} proyectos. ${selected === "todos" ? "Todas las áreas" : buttons.find((button) => button.dataset.filter === selected).textContent}.${query ? " Búsqueda aplicada." : ""}`;
      document.querySelector("#empty-state").hidden = count !== 0;
    };
    buttons.forEach((button) => button.addEventListener("click", () => {
      selected = button.dataset.filter;
      buttons.forEach((candidate) => candidate.setAttribute("aria-pressed", String(candidate === button)));
      apply();
    }));
    search.addEventListener("input", apply);
    document.querySelector("#filters").hidden = false;
    apply();
  } catch {
    status.textContent = "Los filtros no están disponibles. Puedes explorar todas las fichas y sus enlaces.";
  }
}

async function setupDemo() {
  const form = document.querySelector("#contact-form");
  const status = document.querySelector("#demo-status");
  const results = document.querySelector("#demo-results");
  const master = document.querySelector("#master");
  const incoming = document.querySelector("#incoming");
  const labels = {added: "Se agregaría", existing: "Ya existe", review: "Para revisar"};
  try {
    const sample = await loadJSON("./contact-sample.json");
    if (sample.fictional !== true || typeof sample.master !== "string" || typeof sample.incoming !== "string") throw new Error("Muestra inválida.");
    const compare = () => {
      try {
        const result = compareContacts(master.value, incoming.value);
        const list = document.querySelector("#result-rows");
        list.replaceChildren();
        for (const row of result.rows) {
          const item = document.createElement("li");
          const name = document.createElement("strong");
          name.textContent = row.name || `Línea ${row.line} sin nombre`;
          const phone = document.createElement("span");
          phone.className = "result-phone";
          phone.textContent = row.valid ? row.uid : "Formato por revisar";
          const person = document.createElement("div");
          person.append(name, phone);

          const decision = document.createElement("div");
          const label = document.createElement("strong");
          label.className = `decision ${row.status}`;
          label.textContent = labels[row.status];
          const detail = document.createElement("p");
          detail.textContent = row.detail;
          decision.append(label, detail);
          item.append(person, decision);
          list.append(item);
        }
        for (const type of Object.keys(labels)) document.querySelector(`#count-${type}`).textContent = String(result.summary[type]);
        results.hidden = false;
        const {added, existing, review} = result.summary;
        status.textContent = `${result.rows.length} ${result.rows.length === 1 ? "fila comparada" : "filas comparadas"}: ${added} ${added === 1 ? "se agregaría" : "se agregarían"}, ${existing} ${existing === 1 ? "ya existe" : "ya existen"} y ${review} ${review === 1 ? "requiere" : "requieren"} revisión. No se modificó ninguna lista.`;
      } catch (error) {
        results.hidden = true;
        status.textContent = error.message;
      }
    };
    const reset = () => { master.value = sample.master; incoming.value = sample.incoming; compare(); };
    form.addEventListener("submit", (event) => { event.preventDefault(); compare(); });
    form.addEventListener("input", () => { results.hidden = true; status.textContent = "Cambiaste las entradas. Pulsa Comparar listas para obtener el nuevo resultado."; });
    document.querySelector("#reset-demo").addEventListener("click", reset);
    form.hidden = false;
    reset();
  } catch {
    status.textContent = "La demo no se pudo cargar. Puedes consultar el proyecto Python y sus pruebas mediante el enlace superior.";
  }
}

await Promise.allSettled([setupFilters(), setupDemo()]);
