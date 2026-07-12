export function initTheme(doc = document) {
  const root = doc.documentElement;
  const stored = localStorage.getItem("obrys-theme");
  const initial = stored || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  root.setAttribute("data-theme", initial);
  const btn = doc.querySelector("[data-theme-toggle]");
  if (!btn) return;
  btn.setAttribute("aria-pressed", String(initial === "light"));
  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next); localStorage.setItem("obrys-theme", next);
    btn.setAttribute("aria-pressed", String(next === "light"));
  });
}
