import { validateLead } from "../assets/js/utils.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const data = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  if (data["bot-field"]) return res.status(200).json({ ok: true });   // silently drop bots
  const { valid, errors } = validateLead(data);
  if (!valid) return res.status(400).json({ errors });

  const key = process.env.RESEND_API_KEY;
  if (key) {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "OBRYS <leads@obrys.example>", to: ["hello@obrys.example"],
        subject: `New lead: ${data.projectType} — ${data.name}`,
        text: `${data.name} <${data.email}>\n${data.projectType}\n\n${data.message}`,
      }),
    });
  } else {
    console.log("LEAD (demo, no RESEND_API_KEY):", data);
  }
  return res.status(200).json({ ok: true });
}
