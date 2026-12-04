/* Lead magnet du Claude Wrapped 2026 : reçoit un mail (et un prénom facultatif) avec un consentement explicite, et crée une page dans une base Notion.
   Le jeton Notion ne quitte jamais le serveur. Variables d'environnement Vercel : NOTION_TOKEN (intégration interne), NOTION_LEADS_DB (identifiant de la base).
   Propriétés attendues dans la base : « Email » (type e-mail), « Nom » (titre), « Source » (texte), « Consentement » (case à cocher), « Reçu le » (date). */
const RE_MAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[a-z]{2,24}$/i;
const recents = new Map();

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.status(405).json({ ok: false, erreur: "méthode" }); return; }
  const corps = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const email = String(corps.email || "").trim().toLowerCase(), nom = String(corps.nom || "").trim().slice(0, 80), source = String(corps.source || "wrap-claude-2026").slice(0, 60);
  if (corps.site) { res.status(200).json({ ok: true }); return; }
  if (!RE_MAIL.test(email)) { res.status(400).json({ ok: false, erreur: "Cette adresse ne ressemble pas à un e-mail." }); return; }
  if (corps.consentement !== true) { res.status(400).json({ ok: false, erreur: "Il manque ton accord pour recevoir le kit." }); return; }
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0] || "?", t = Date.now();
  for (const [k, v] of recents) if (t - v > 60e3) recents.delete(k);
  if ((recents.get(ip) || 0) > t - 4e3) { res.status(429).json({ ok: false, erreur: "Doucement : réessaie dans quelques secondes." }); return; }
  recents.set(ip, t);
  const token = process.env.NOTION_TOKEN, base = process.env.NOTION_LEADS_DB;
  if (!token || !base) { res.status(503).json({ ok: false, erreur: "La boîte aux lettres n'est pas encore branchée. Le kit reste téléchargeable sur GitHub." }); return; }
  const r = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
    body: JSON.stringify({ parent: { database_id: base }, properties: {
      Nom: { title: [{ text: { content: nom || email } }] },
      Email: { email },
      Source: { rich_text: [{ text: { content: source } }] },
      Consentement: { checkbox: true },
      "Reçu le": { date: { start: new Date(t).toISOString() } }
    } })
  });
  if (!r.ok) { const d = await r.text(); console.error("notion", r.status, d.slice(0, 300)); res.status(502).json({ ok: false, erreur: "Notion n'a pas pris l'inscription. Le kit reste téléchargeable sur GitHub." }); return; }
  res.status(200).json({ ok: true });
}
