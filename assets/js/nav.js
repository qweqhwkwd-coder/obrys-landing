export function initNav(root = document) {
  const btn = root.querySelector("[data-nav-toggle]");
  const nav = root.querySelector("#site-nav");
  if (!btn || !nav) return;
  const set = (open) => { btn.setAttribute("aria-expanded", String(open)); nav.dataset.open = String(open); };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
}
