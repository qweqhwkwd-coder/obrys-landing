export function formatLevel(index, step = 3.5) {
  const v = index * step;
  if (v === 0) return "±0.00";
  const sign = v < 0 ? "-" : "+";
  const cents = Math.round(Math.abs(v) * 100);
  const intPart = String(Math.floor(cents / 100)).padStart(2, "0");
  const dec = String(cents % 100).padStart(2, "0");
  return `${sign}${intPart}.${dec}`;
}

export function validateLead({ name, email, projectType, message }) {
  const errors = {};
  if (!name || !name.trim()) errors.name = "Enter your name";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email || "")) errors.email = "Enter a valid email";
  if (!projectType) errors.projectType = "Choose a project type";
  if (!message || message.trim().length < 5) errors.message = "Tell us a bit more";
  return { valid: Object.keys(errors).length === 0, errors };
}
