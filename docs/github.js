"use strict";

(() => {
  const panel = document.querySelector("#github-panel");
  if (!panel) return;
  const repositories = ["luisrc722/sinter-proyect", "luisrc722/motor_examen", "luisrc722/luisrc722.github.io"];
  const status = panel.querySelector(".api-status");
  const refresh = panel.querySelector(".api-refresh");
  const cacheKey = "portfolio-github-v1";
  const cacheLifetime = 30 * 60 * 1000;
  const number = new Intl.NumberFormat("es-MX");
  const dateFormat = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeZone: "America/Mexico_City" });
  const stampFormat = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Mexico_City" });
  const validDate = (value) => typeof value === "string" && Number.isFinite(Date.parse(value)) && Date.parse(value) <= Date.now() + 300000;
  const validCount = (value) => Number.isSafeInteger(value) && value >= 0;
  function validEntry(entry) {
    return entry && repositories.includes(entry.repo) && validCount(entry.stars) && validCount(entry.forks)
      && (entry.pushedAt === null || validDate(entry.pushedAt)) && validDate(entry.fetchedAt)
      && entry.languages && typeof entry.languages === "object" && !Array.isArray(entry.languages)
      && Object.entries(entry.languages).length <= 100
      && Object.entries(entry.languages).every(([name, bytes]) => name.length > 0 && name.length <= 80 && validCount(bytes));
  }
  function render(entry) {
    const card = panel.querySelector(`[data-repo="${entry.repo}"]`);
    if (!card) return;
    card.querySelector("[data-stars]").textContent = number.format(entry.stars);
    card.querySelector("[data-forks]").textContent = number.format(entry.forks);
    const pushed = card.querySelector("[data-pushed]");
    pushed.textContent = entry.pushedAt ? dateFormat.format(new Date(entry.pushedAt)) : "Sin fecha disponible";
    if (entry.pushedAt) pushed.setAttribute("datetime", entry.pushedAt);
    else pushed.removeAttribute("datetime");
    const stamp = card.querySelector("[data-fetched]");
    stamp.textContent = `Consulta: ${stampFormat.format(new Date(entry.fetchedAt))} (CDMX)`;
    stamp.setAttribute("datetime", entry.fetchedAt);
    const bar = card.querySelector(".language-bar");
    const legend = card.querySelector(".language-legend");
    bar.replaceChildren(); legend.replaceChildren();
    const languages = Object.entries(entry.languages).filter(([, bytes]) => bytes > 0).sort((a, b) => b[1] - a[1]);
    const total = languages.reduce((sum, [, bytes]) => sum + bytes, 0);
    if (total === 0) {
      const item = document.createElement("li");
      item.textContent = "GitHub no devuelve un desglose de lenguajes para este repositorio.";
      legend.append(item);
    } else {
      languages.forEach(([name, bytes], index) => {
        const share = bytes / total * 100;
        const segment = document.createElement("span");
        segment.className = `language-color-${index % 4}`;
        segment.style.width = `${share}%`;
        bar.append(segment);
        const item = document.createElement("li");
        const swatch = document.createElement("span");
        swatch.className = `language-swatch language-color-${index % 4}`;
        swatch.setAttribute("aria-hidden", "true");
        item.append(swatch, document.createTextNode(`${name} ${number.format(Math.round(share * 10) / 10)} %`));
        legend.append(item);
      });
    }
  }
  let loading = false;
  async function update(useCache = true) {
    if (loading) return;
    loading = true;
    refresh.disabled = true;
    panel.setAttribute("aria-busy", "true");
    try {
      if (useCache) {
        try {
          const cached = JSON.parse(localStorage.getItem(cacheKey));
          if (cached?.version === 1 && Array.isArray(cached.repositories) && cached.repositories.length === repositories.length
            && new Set(cached.repositories.map((entry) => entry?.repo)).size === repositories.length
            && cached.repositories.every(validEntry)) {
            // Caducar exige revalidar, pero no elimina el último respaldo válido.
            cached.repositories.forEach((entry) => {
              const card = panel.querySelector(`[data-repo="${entry.repo}"]`);
              const originalDate = Date.parse(card?.querySelector("[data-fetched]").getAttribute("datetime") || "");
              if (!Number.isFinite(originalDate) || Date.parse(entry.fetchedAt) >= originalDate) render(entry);
            });
            if (cached.repositories.every((entry) => Date.now() - Date.parse(entry.fetchedAt) < cacheLifetime)) {
              status.textContent = "Consulta reciente guardada en este navegador. Las fechas aparecen en cada proyecto.";
              return;
            }
          }
        } catch { /* Caché ausente, inválida o almacenamiento bloqueado. */ }
      }
      status.textContent = "Consultando datos públicos de GitHub…";
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      let results;
      async function request(path) {
        const response = await fetch(`https://api.github.com/repos/${path}`, {
          signal: controller.signal, credentials: "omit", headers: { Accept: "application/vnd.github+json" },
        });
        if (!response.ok) {
          const error = new Error("GitHub no disponible");
          error.rateLimited = response.status === 403 || response.status === 429;
          throw error;
        }
        return response.json();
      }
      try {
        results = await Promise.allSettled(repositories.map(async (repo) => {
          const [metadata, languages] = await Promise.all([request(repo), request(`${repo}/languages`)]);
          if (metadata.full_name?.toLowerCase() !== repo.toLowerCase()) throw new Error("Repositorio inesperado");
          const entry = { repo, stars: metadata.stargazers_count, forks: metadata.forks_count, pushedAt: metadata.pushed_at,
            languages, fetchedAt: new Date().toISOString() };
          if (!validEntry(entry)) throw new Error("Datos incompletos");
          return entry;
        }));
      } finally { clearTimeout(timer); }
      const entries = results.filter((result) => result.status === "fulfilled").map((result) => result.value);
      entries.forEach(render);
      if (entries.length === repositories.length) {
        status.textContent = "Datos consultados en la API pública de GitHub. Fechas de consulta en cada proyecto.";
        try { localStorage.setItem(cacheKey, JSON.stringify({ version: 1, repositories: entries })); } catch { /* La vista no depende de la caché. */ }
      } else if (entries.length) {
        status.textContent = `Se actualizaron ${entries.length} de ${repositories.length} proyectos. Los demás conservan su consulta anterior.`;
      } else {
        const limited = results.some((result) => result.status === "rejected" && result.reason?.rateLimited);
        status.textContent = limited ? "GitHub limitó las consultas. Se conserva la última información mostrada con su fecha." : "No se pudo consultar GitHub. Se conserva la última información mostrada con su fecha.";
      }
    } finally {
      loading = false;
      panel.setAttribute("aria-busy", "false");
      // Evita que clics repetidos agoten el límite público de GitHub.
      setTimeout(() => { refresh.disabled = false; }, 60000);
    }
  }
  refresh.hidden = false;
  refresh.addEventListener("click", () => update(false));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); update(); }
    }, { rootMargin: "200px" });
    observer.observe(panel);
  } else { update(); }
})();
