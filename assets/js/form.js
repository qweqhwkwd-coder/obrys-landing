import { validateLead } from "./utils.js";
export function initForm(doc = document) {
  const form = doc.querySelector('form[name="lead"]');
  if (!form) return;
  const status = form.querySelector("[data-form-status]");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    if (data["bot-field"]) return;                       // honeypot tripped
    const { valid, errors } = validateLead(data);
    form.querySelectorAll("[data-error]").forEach((el) => (el.textContent = ""));
    if (!valid) {
      Object.entries(errors).forEach(([k, msg]) => {
        const slot = form.querySelector(`[data-error="${k}"]`); if (slot) slot.textContent = msg;
      });
      status.textContent = "Please fix the highlighted fields."; return;
    }
    status.textContent = "Sending…";
    try {
      const res = await fetch("/api/lead", { method: "POST",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error(String(res.status));
      form.reset(); status.textContent = "Sent — we'll reply within 1 business day.";
    } catch { status.textContent = "Something went wrong. Email us at hello@obrys.example."; }
  });
}
