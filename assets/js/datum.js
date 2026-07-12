import { formatLevel } from "./utils.js";
export function initDatum(doc = document) {
  const spine = doc.querySelector("[data-datum]");
  const sections = [...doc.querySelectorAll("[data-level]")];
  if (!spine || !sections.length) return;
  spine.innerHTML = sections.map((s, i) =>
    `<span class="datum-tick util" data-tick="${i}">${formatLevel(i)}</span>`).join("");
  const ticks = [...spine.querySelectorAll("[data-tick]")];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const i = sections.indexOf(e.target);
        ticks.forEach((t, ti) => t.classList.toggle("is-active", ti === i));
      }
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  sections.forEach((s) => io.observe(s));
}
