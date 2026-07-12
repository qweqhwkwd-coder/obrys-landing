import { validateLead } from "./utils.js";

const MESSAGES = {
  en: {
    fix: "Please fix the highlighted fields.",
    sending: "Sending…",
    sent: "Sent — we'll reply within 1 business day.",
    error: "Something went wrong. Email us at hello@obrys.example.",
    errors: {
      name: "Enter your name",
      email: "Enter a valid email",
      projectType: "Choose a project type",
      message: "Tell us a bit more",
    },
  },
  uk: {
    fix: "Будь ласка, виправте виділені поля.",
    sending: "Надсилаємо…",
    sent: "Надіслано — відповімо протягом робочого дня.",
    error: "Щось пішло не так. Напишіть нам: hello@obrys.example.",
    errors: {
      name: "Вкажіть ваше ім'я",
      email: "Вкажіть коректний email",
      projectType: "Оберіть тип проєкту",
      message: "Розкажіть трохи більше",
    },
  },
};

export function initForm(doc = document) {
  const form = doc.querySelector('form[name="lead"]');
  if (!form) return;
  const status = form.querySelector("[data-form-status]");
  const lang = (doc.documentElement.lang || "en").toLowerCase().startsWith("uk") ? "uk" : "en";
  const t = MESSAGES[lang];
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    if (data["bot-field"]) return;
    const { valid, errors } = validateLead(data);
    form.querySelectorAll("[data-error]").forEach((el) => (el.textContent = ""));
    if (!valid) {
      Object.keys(errors).forEach((k) => {
        const slot = form.querySelector(`[data-error="${k}"]`);
        if (slot) slot.textContent = t.errors[k] || errors[k];
      });
      status.textContent = t.fix;
      return;
    }
    status.textContent = t.sending;
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      status.textContent = t.sent;
    } catch {
      status.textContent = t.error;
    }
  });
}
