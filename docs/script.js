"use strict";

// JavaScript mejora los controles; el contenido y los enlaces son HTML nativo.
const header = document.querySelector(".site-header");
const menu = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-nav");
const themeButton = document.querySelector(".theme-toggle");
const systemTheme = window.matchMedia("(prefers-color-scheme: light)");
let savedTheme = null;
try {
  const stored = localStorage.getItem("portfolio-theme");
  if (stored === "light" || stored === "dark") savedTheme = stored;
} catch { /* El sitio funciona también con almacenamiento bloqueado. */ }

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (themeButton) {
    const label = theme === "dark" ? "Modo iluminado" : "Modo nocturno";
    themeButton.querySelector(".theme-label").textContent = label;
    themeButton.setAttribute("aria-label", `Activar ${label.toLowerCase()}`);
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#09131b" : "#f0f6fa");
}

applyTheme(savedTheme || (systemTheme.matches ? "light" : "dark"));
if (themeButton) {
  themeButton.hidden = false;
  themeButton.addEventListener("click", () => {
    savedTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(savedTheme);
    try { localStorage.setItem("portfolio-theme", savedTheme); } catch { /* Preferencia sólo en memoria. */ }
  });
}
systemTheme.addEventListener("change", (event) => {
  if (!savedTheme) applyTheme(event.matches ? "light" : "dark");
});

if (header && menu && navigation) {
  header.classList.add("enhanced");
  menu.hidden = false;
  function closeMenu(returnFocus = false) {
    header.removeAttribute("data-menu-open");
    menu.setAttribute("aria-expanded", "false");
    if (returnFocus) menu.focus();
  }
  menu.addEventListener("click", () => {
    const open = header.toggleAttribute("data-menu-open");
    menu.setAttribute("aria-expanded", String(open));
  });
  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });
  header.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.hasAttribute("data-menu-open")) closeMenu(true);
  });
  window.matchMedia("(min-width: 761px)").addEventListener("change", () => closeMenu());
}

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

// El estado del menú acompaña enlaces directos y el historial sin interceptarlos.
function updateCurrentLink() {
  const hash = window.location.hash;
  document.querySelectorAll('#site-nav a[href^="#"]').forEach((link) => {
    if (link.getAttribute("href") === hash) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("hashchange", updateCurrentLink);
updateCurrentLink();
