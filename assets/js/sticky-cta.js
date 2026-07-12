export function initStickyCta(doc = document) {
  const bar = doc.querySelector("[data-sticky-cta]");
  const contact = doc.querySelector("#contact");
  if (!bar || !contact) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      // Hide while #contact is in view, and keep it hidden once the page has
      // scrolled past it (e.g. into the footer) rather than reappearing.
      const passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      const hide = entry.isIntersecting || passed;
      bar.dataset.visible = hide ? "false" : "true";
    });
  }, { threshold: 0 });
  io.observe(contact);
}
