import { expect, test } from "@playwright/test";

test("from the homepage and contact case to a working demo", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Desarrollo, automatización y apoyo de TI." })).toBeVisible();
  await page.getByRole("link", { name: "Ver el caso de contactos" }).click();
  await expect(page.getByRole("link", { name: "Consultar las 61 pruebas en GitHub Actions" }))
    .toHaveAttribute("href", /\/actions\/runs\/47816486104$/);
  await page.getByRole("link", { name: "Probar la demo con datos ficticios" }).click();
  await expect(page).toHaveURL(/\/laboratorio\/#demo$/);
  await expect(page.getByRole("list", { name: "Decisión por contacto" }).getByRole("listitem")).toHaveCount(5);

  await page.getByLabel("Lista de entrada", { exact: false }).fill("Ejemplo nuevo; +1 202 555 0199");
  await page.getByRole("button", { name: "Comparar listas" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Ejemplo nuevo" })).toContainText("Se agregaría");
  await expect(page.locator("#demo-status")).toContainText("1 fila comparada");

  await page.getByLabel("Lista maestra", { exact: false }).fill("Ejemplo incompleto; 123");
  await page.getByRole("button", { name: "Comparar listas" }).click();
  await expect(page.locator("#demo-status")).toContainText("Revisa la línea 1");
  await expect(page.getByRole("list", { name: "Decisión por contacto" })).toBeHidden();
  await page.getByRole("button", { name: "Restablecer ejemplo" }).click();
  await expect(page.locator("#demo-status")).toContainText("5 filas comparadas");
});

test("filters show matches, an empty state, and a recovery path", async ({ page }) => {
  await page.goto("/laboratorio/");
  await page.getByRole("button", { name: "Automatización", exact: true }).click();
  await page.getByRole("searchbox").fill("rust");
  const cards = page.locator("#project-grid article:visible");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Audio para equipos antiguos");

  await page.getByRole("searchbox").fill("término inexistente");
  await expect(page.getByText("No hay proyectos con esa combinación.")).toBeVisible();
  await expect(cards).toHaveCount(0);
  await page.getByRole("button", { name: "Todos", exact: true }).click();
  await page.getByRole("searchbox").fill("");
  await expect(cards).toHaveCount(8);
});

test("mobile keyboard navigation, persisted theme and readable results", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused();
  await page.getByRole("button", { name: "Activar modo iluminado" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const menu = page.getByRole("button", { name: "Menú" });
  await menu.press("Enter");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("link", { name: "Probar la demo", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("button", { name: "Movimiento reducido" })).toBeDisabled();

  const firstResult = page.getByRole("list", { name: "Decisión por contacto" }).getByRole("listitem").first();
  await expect(firstResult).toBeVisible();
  const hasOverflow = await firstResult.evaluate((item) =>
    item.scrollWidth > item.clientWidth
      || document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(hasOverflow).toBe(false);
});

test("catalog and API failures preserve readable evidence", async ({ page }) => {
  await page.route("**/laboratorio/projects.json", (route) => route.fulfill({ status: 503 }));
  await page.route("https://api.github.com/**", (route) => route.fulfill({ status: 503 }));
  await page.goto("/laboratorio/");
  await expect(page.getByText("Los filtros no están disponibles.", { exact: false })).toBeVisible();
  await expect(page.locator("#project-grid article:visible")).toHaveCount(8);
  await expect(page.locator("#demo-status")).toContainText("5 filas comparadas");

  await page.goto("/#github-panel");
  await expect(page.locator(".api-status")).toContainText("No se pudo consultar GitHub");
  await expect(page.locator(".repo-data-card")).toHaveCount(3);
  await expect(page.locator(".repo-data-card").first()).toContainText("Java");
});
