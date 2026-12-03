"use strict";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const fr = (n, d = 0) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const md = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

/* Mesure, d'après le plan « récolter de la data » d'Opaline (2026-12-03) : Umami sans cookie, chargé seulement sur opaline.design (ni en local, ni dans les copies du dépôt),
   six étapes comptées (bouton, début, wrap généré, export, partage, e-mail) et jamais une donnée du wrap. Les UTM du lien d'arrivée suivent l'e-mail jusque dans Brevo. */
const mesure = /(^|\.)opaline\.design$/.test(location.hostname), fileMesure = [];
if (mesure && !document.querySelector("script[data-website-id]")) {
  const s = document.createElement("script"); s.defer = true; s.src = "https://cloud.umami.is/script.js";
  s.dataset.websiteId = "f2f7e785-2513-47e7-b526-9c1b3d143045"; s.dataset.domains = "opaline.design,www.opaline.design";
  s.onload = () => fileMesure.splice(0).forEach(([n, d]) => window.umami && window.umami.track(n, d));
  document.head.appendChild(s);
}
const compter = (nom, data) => { if (!mesure) return; try { if (window.umami) window.umami.track(nom, data); else fileMesure.push([nom, data]); } catch {} };
const utm = (() => { const q = new URLSearchParams(location.search), v = ["utm_source", "utm_medium", "utm_campaign", "utm_content"].map((k) => q.get(k)).filter(Boolean).join("/"); if (v) sessionStorage.setItem("wrap-utm", v.slice(0, 80)); return sessionStorage.getItem("wrap-utm") || ""; })();
const origine = () => [location.hostname || "local", utm].filter(Boolean).join(" · ");
const genere = sessionStorage.getItem("wrap-neuf"); if (genere) { sessionStorage.removeItem("wrap-neuf"); compter("wrap-genere", { chemin: genere }); }

/* Illustrations SVG dessinées ici : trait de 2,4, orange pour l'accent */
const ink = "#171412", clay = "#FF3C34";
const S = (body, stroke = ink) => `<svg viewBox="0 0 64 64" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const LOGOS = {
  batisseur: S(`<path d="M10 54V10h8v36h36v8z"/><path d="M18 20h6M18 28h8M18 36h6"/><circle cx="46" cy="22" r="7" fill="${clay}"/>`),
  explorateur: S(`<circle cx="32" cy="32" r="22"/><path d="M32 10v6M32 48v6M10 32h6M48 32h6"/><path d="M40 24l-6 14-10 2 6-14z" fill="${clay}"/>`),
  orchestrateur: S(`<circle cx="32" cy="12" r="6" fill="${clay}"/><circle cx="12" cy="48" r="6"/><circle cx="52" cy="48" r="6"/><path d="M29 17L15 43M35 17l14 26M18 48h28"/>`),
  connecte: S(`<path d="M22 6v14M42 6v14"/><path d="M14 20h36v10a18 18 0 0 1-36 0z" fill="${clay}"/><path d="M32 48v10"/>`),
  planificateur: S(`<rect x="8" y="12" width="48" height="42" rx="6"/><path d="M8 24h48M20 8v8M44 8v8"/><path d="M18 36h10M18 44h20"/><circle cx="46" cy="40" r="5" fill="${clay}"/>`),
  automatise: S(`<path d="M42 8a24 24 0 1 0 14 30A19 19 0 0 1 42 8z" fill="${clay}"/><path d="M50 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>`),
  parallele: S(`<path d="M10 54V30c0-6 6-10 12-10h20c6 0 12 4 12 10v24" stroke-dasharray="3 6"/><path d="M22 54V10M42 54V10" stroke-dasharray="3 6"/>`)
};
/* Icônes de section, même trait, sur la grille 24 */
const I = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ICONS = {
  clock: I(`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`),
  profil: I(`<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>`),
  dossier: I(`<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>`),
  calendrier: I(`<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="16" cy="15" r="1.6" fill="${clay}" stroke="none"/>`),
  drapeau: I(`<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>`),
  boite: I(`<path d="M3 8l9-4 9 4-9 4z"/><path d="M3 8v8l9 4 9-4V8M12 12v8"/>`),
  prise: I(`<path d="M9 3v5M15 3v5"/><path d="M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v4"/>`),
  metronome: I(`<path d="M9 3h6l3 18H6z"/><path d="M12 15L17 6"/><circle cx="12" cy="15" r="1.4" fill="${clay}" stroke="none"/>`),
  etiquette: I(`<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4" fill="${clay}" stroke="none"/>`),
  fleche: I(`<path d="M4 12h15M13 6l6 6-6 6"/>`),
  cartes: I(`<rect x="7" y="3" width="12" height="18" rx="2"/><path d="M4 7v12"/>`),
  jour: I(`<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>`),
  heure: I(`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`),
  longue: I(`<path d="M3 12h18M15 8l4 4-4 4"/>`),
  serie: I(`<path d="M4 16l5-5 4 4 7-7"/><path d="M15 8h5v5"/>`),
  mcp: I(`<path d="M9 3v5M15 3v5"/><path d="M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v4"/>`),
  outil: I(`<path d="M14 4l6 6-9 9H5v-6z"/><path d="M12 6l6 6"/>`),
  terminal: I(`<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12 15h5"/>`),
  skill: I(`<path d="M12 3l2.5 6 6.5.5-5 4 1.6 6.5L12 16.5 6.4 20l1.6-6.5-5-4L9.5 9z"/>`),
  agent: I(`<circle cx="12" cy="6" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M10.5 8.5L6.5 15M13.5 8.5l4 6.5M8 18h8"/>`)
};
const STICKERS = {
  star: `<svg viewBox="0 0 80 80" fill="${clay}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path d="M40 4l8 22 22-8-14 20 18 14-24 2 2 24-12-20-14 18-2-24L2 40l22-6-8-22 22 12z"/></svg>`,
  heart: `<svg viewBox="0 0 80 80" fill="#CDFE00" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path d="M40 70C10 50 6 30 20 18c10-8 18-2 20 6 2-8 10-14 20-6 14 12 10 32-20 52z"/><circle cx="30" cy="36" r="3" fill="${ink}"/><circle cx="48" cy="36" r="3" fill="${ink}"/></svg>`,
  bolt: `<svg viewBox="0 0 80 80" fill="#0055FF" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path d="M46 4L14 46h20l-6 30 38-46H46z"/></svg>`
};
const MARK = `<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(12 12)" fill="currentColor"><rect x="3" y="-2.2" width="7" height="4.4" rx="2.2"/><rect x="3" y="-2.2" width="7" height="4.4" rx="2.2" transform="rotate(60)"/><rect x="3" y="-2.2" width="7" height="4.4" rx="2.2" transform="rotate(120)"/><rect x="3" y="-2.2" width="7" height="4.4" rx="2.2" transform="rotate(180)"/><rect x="3" y="-2.2" width="7" height="4.4" rx="2.2" transform="rotate(240)"/><rect x="3" y="-2.2" width="7" height="4.4" rx="2.2" transform="rotate(300)"/></g></svg>`;

/* Révélations et compteurs */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll("[data-count]").forEach(count);
    if (e.target.hasAttribute("data-count")) count(e.target);
    io.unobserve(e.target);
  });
}, { threshold: 0.06, rootMargin: "0px 0px -6% 0px" });
function count(el) {
  if (el.dataset.done) return;
  el.dataset.done = "1";
  const to = parseFloat(el.dataset.count), d = +(el.dataset.dec || 0);
  if (reduce) { el.textContent = fr(to, d); return; }
  const t0 = performance.now(), dur = 1800;
  const tick = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = fr(to * e, d); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
const observe = () => document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

/* Parallax : chaque élément data-speed glisse à sa vitesse, jamais si l'animation est réduite */
function parallax() {
  const bar = $("#progress");
  const items = reduce ? [] : [...document.querySelectorAll("[data-speed]")].map((el) => ({ el, s: +el.dataset.speed, base: el.style.transform || "" }));
  let ticking = false;
  const run = () => {
    const vh = innerHeight;
    items.forEach(({ el, s, base }) => {
      const r = el.parentElement.getBoundingClientRect();
      el.style.transform = `${base} translate3d(0, ${((r.top + r.height / 2 - vh / 2) * s).toFixed(1)}px, 0)`;
    });
    bar.style.transform = `scaleX(${Math.min(1, scrollY / (document.body.scrollHeight - vh))})`;
    /* filet de sécurité : tout ce qui est déjà passé au-dessus du bas de l'écran se montre, même après un saut d'ancre */
    document.querySelectorAll(".reveal:not(.in)").forEach((el) => { if (el.getBoundingClientRect().top < vh) { el.classList.add("in"); el.querySelectorAll("[data-count]").forEach(count); if (el.hasAttribute("data-count")) count(el); } });
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  addEventListener("resize", run);
  run();
}

/* Bouton « copier le prompt » : un seul gabarit, un seul écouteur délégué pour toute la page */
const copyBtn = (prompt, nom, label = "Copier le prompt pour ouvrir ce chantier", cls = "") => prompt ? `<span class="copie"><button class="btn copier-prompt ${cls}" type="button" data-prompt="${esc(prompt)}" data-nom="${esc(nom)}" data-label="${esc(label)}"><span class="pts" aria-hidden="true"><i></i><i></i><i></i></span><span class="lbl">${label}</span></button><span class="etat" role="status" aria-live="polite"></span></span>` : "";
/* Wildcard « Copy prompt button » : le balayage traverse la pilule, le libellé se fond en « Copié » puis revient après 1,8 s ; la confirmation reste dans le bouton */
const fondu = (b, texte) => new Promise((res) => { const l = b.querySelector(".lbl"); if (reduce) { l.textContent = texte; return res(); } b.classList.add("fondu"); setTimeout(() => { l.textContent = texte; b.classList.remove("fondu"); res(); }, 350); });
document.addEventListener("click", async (e) => {
  const b = e.target.closest(".copier-prompt");
  if (!b || b.dataset.busy) return;
  const etat = b.nextElementSibling;
  try {
    await navigator.clipboard.writeText(b.dataset.prompt);
    b.dataset.busy = "1"; b.classList.add("balaye");
    await fondu(b, "Copié");
    etat.textContent = `Prompt « ${b.dataset.nom} » copié : colle-le dans une nouvelle session Claude Code.`;
    setTimeout(async () => { await fondu(b, b.dataset.label); b.classList.remove("balaye"); delete b.dataset.busy; }, 1800);
  }
  catch { etat.textContent = "Copie refusée par le navigateur : sélectionne le texte ci-dessous."; etat.insertAdjacentHTML("afterend", `<textarea readonly rows="6">${esc(b.dataset.prompt)}</textarea>`); }
});

/* Liste classée avec trait proportionnel */
const list = (titre, icon, arr) => {
  const max = Math.max(...arr.map((x) => x.n));
  return `<div class="list"><h3>${titre}</h3><ol>${arr.map((x) => `<li><span>${esc(x.nom)}</span><b>${fr(x.n)}</b><span class="trace" aria-hidden="true" style="--w:${(x.n / max).toFixed(3)}"><i></i></span></li>`).join("")}</ol></div>`;
};

/* Source des données : le wrap collé par la personne (gardé dans son navigateur seulement), sinon l'exemple data.json */
const CLE = "wrap-claude-2026";
const lireStock = () => { try { return JSON.parse(localStorage.getItem(CLE) || "null"); } catch { return null; } };
const stock = lireStock();
document.body.classList.toggle("perso", !!stock);
/* Chaque section est optionnelle : si sa donnée manque ou casse, la section disparaît au lieu de casser la page */
const manques = [];
const cacher = (id) => { const s = document.getElementById(id); if (s) s.hidden = true; if (!manques.includes(id)) manques.push(id); };
/* ce qu'il faut à chaque section, pour écrire le prompt qui la complète */
const MANQUES = {
  heures: ["Le temps passé", "heures.total (nombre d'heures), heures.jours_actifs, heures.limite"],
  profil: ["Ton profil", "profil.titre, profil.niveau, profil.sur, profil.verdict, profil.types (sept familles avec nom, outils, appels, actif)"],
  projets: ["Tes projets", "projets.top5 (nom, role, heures ou tokens_milliards, jours)"],
  mois: ["Les mois les plus actifs", "mois.classement (rang, mois, heures ou tokens_milliards, jours) avec au moins deux mois chiffrés"],
  aboutis: ["Aboutis et abandonnés", "aboutis.total et aboutis.categories (id, nom, n, projets)"],
  outils: ["Ta boîte à outils", "skills.top et agents.top (nom, n)"],
  connexions: ["Tes branchements", "connexions.mcp, connexions.outils, connexions.cli (nom, n)"],
  rythme: ["Ton rythme", "rythme.jour_semaine, rythme.heure_pic, rythme.jour_pic, rythme.plus_longue, rythme.serie, rythme.heures_par_heure"],
  titre: ["Le titre de ton année", "titre_annee.titre, titre_annee.legende, titre_annee.fiche"],
  conclusion: ["Et maintenant", "conclusion.mettre_en_place (titre, texte, prompt), conclusion.recommandations"]
};
const promptManque = (id) => `Dans mon bloc « Wrap Claude 2026 », la section « ${MANQUES[id][0]} » manque ou n'a pas de chiffres. Pose-moi les questions nécessaires pour la remplir, par petits groupes, sans inventer : ce que je ne sais pas reste absent ou est annoncé comme une estimation. Puis rends-moi uniquement ce fragment JSON (clés : ${MANQUES[id][1]}), que je collerai dans mon bloc existant au même niveau que les autres clés.`;
const essaie = (id, fn) => { try { fn(); } catch (e) { console.warn(`section ${id} masquée :`, e.message); cacher(id); } };
const txt = (s, d = "") => (s == null ? d : String(s));

(stock ? Promise.resolve(stock) : fetch("data.json").then((r) => r.json())).then((D) => {
  const lib = txt(D.periode && D.periode.libelle, "cette année");
  const [du, au] = lib.includes(" → ") ? lib.split(" → ") : [null, null];
  /* vitrine : des données marquées « exemple » et aucun wrap collé, la page vend l'outil au lieu de raconter une année */
  const vitrine = !!D.exemple && !stock;
  document.body.classList.toggle("vitrine", vitrine);
  if (vitrine) { $("#h1").innerHTML = "ton année<br>avec <em>claude</em>"; $("#periode").hidden = true; $("#cartes-titre").innerHTML = "ton année en <em>treize</em> cartes"; document.title = "Wrap Claude 2026 : fais le bilan de ton année avec Claude, en cartes à partager"; }
  else $("#periode").textContent = du ? `Mesuré sur ta machine, du ${du} au ${au}. Rien d'inventé.` : `Mesuré sur ta machine, ${lib}. Rien d'inventé.`;

  let h = D.heures || {}, est = null, HH = 0, p = D.profil || {}, P = D.projets || {}, M = [], A = null, R = D.rythme || {}, T = null;
  /* heures */
  essaie("heures", () => {
    const c = $("#c-heures"); est = h.estimation && h.estimation.retenue; HH = est || h.total;
    if (HH == null) throw new Error("pas d'heures");
    c.dataset.count = HH; c.dataset.dec = est ? 0 : (HH % 1 ? 1 : 0);
    if (D.source === "export claude.ai") $("#heures .lede").textContent = "heures avec Claude, mesurées sur les dates de tes messages, pauses de plus de dix minutes retirées.";
    if (est) { c.insertAdjacentHTML("beforebegin", "<span class=\"approx\">≈</span>"); $("#heures .lede").textContent = `heures estimées sur l'année, entre ${fr(h.estimation.basse)} et ${fr(h.estimation.haute)}. Mesurées sur les transcripts restants : ${fr(h.total, 1)} h.`; }
    const stats = [[h.tokens_milliards, 2, "milliards de tokens"], [h.jours_actifs, 0, "jours actifs"], [h.conversations, 0, "conversations"], [h.messages, 0, "messages envoyés"], [h.valeur_api_dollars, 0, "dollars de valeur API estimée"], [D.compteurs && D.compteurs.commits, 0, "commits depuis janvier"]].filter((s) => s[0] != null);
    $("#stats-heures").innerHTML = stats.map(([n, d, l]) => `<div class="stat"><b data-count="${n}" data-dec="${d}">0</b><span>${l}</span></div>`).join("");
    $("#note-heures").innerHTML = `<b>Ce qui limite ce chiffre.</b> ${esc(txt(D.limite_generale))} ${esc(txt(h.limite))} ${h.methode ? `Méthode de mesure : ${esc(h.methode.toLowerCase())}` : ""}${est ? ` Estimation : ${esc(txt(h.estimation.methode))} ${esc(txt(h.estimation.limite))}` : ""}${copyBtn(h.prompt, "Garder tes transcripts", "Copier le prompt qui règle la purge", "sm")}`;
  });

  /* profil */
  essaie("profil", () => {
  if (!p.titre || !p.types) throw new Error("pas de profil");
  $("#profil-titre").textContent = p.titre.toLowerCase();
  $("#profil-verdict").textContent = txt(p.verdict);
  $("#profil-niveau").innerHTML = Array.from({ length: p.sur || 5 }, (_, i) => `<i class="${i < p.niveau ? "on" : ""}"></i>`).join("") + `<span>ton profil de vibe coder, niveau ${p.niveau} sur ${p.sur || 5}${p.second ? ` · second profil ${esc(p.second.toLowerCase())}` : ""}${p.badge ? ` · badge ${esc(p.badge.toLowerCase())}` : ""}</span>`;
  /* Une liste classée, du profil le plus actif au jamais utilisé : le logo, le nom, le chiffre en grand, puis le conseil sur toute la largeur quand la famille est en retrait */
  $("#types").innerHTML = p.types.map((t, i) => `
    <li class="type reveal ${t.actif ? "on" : ""} ${t.verrouille ? "locked" : ""} ${t.conseil ? "lacune" : ""}" style="--d:${i * 0.06}s">
      <span class="hz" aria-hidden="true">${LOGOS[t.id] || LOGOS.batisseur}</span>
      <div class="tname"><h3>${esc(t.nom)}</h3><p>${esc(txt(t.outils))}</p></div>
      <span class="pill">${t.verrouille ? "jamais utilisé" : t.actif ? "ton profil" : "en retrait"}</span>
      <span class="n">${fr(t.appels)} <small>appels</small></span>
      ${t.conseil ? `<div class="conseil">
        <p class="enjeu"><b>L'enjeu.</b> ${esc(t.conseil.enjeu)}</p>
        <p class="geste"><b>Le geste.</b> ${esc(t.conseil.geste)}</p>
        ${copyBtn(t.conseil.prompt, t.nom)}
      </div>` : ""}
    </li>`).join("");
  $("#note-profil").innerHTML = p.prompts ? `<b>${fr(p.prompts)} prompts pour ${fr(p.appels_outils)} appels d'outils</b>, soit environ ${p.ratio_outils_par_prompt} appels par prompt. ${esc(txt(p.limite))}` : esc(txt(p.limite));
  /* la liste « ameliorer » de data.json redit les conseils déjà posés dans chaque famille en retrait : elle n'est plus affichée */
  if (p.niveau_5) $("#niveau5").textContent = p.niveau_5; else $(".monter").hidden = true;
  });

  /* projets */
  essaie("projets", () => {
  if (!P.top5 || !P.top5.length) throw new Error("pas de projets");
  /* après un import claude.ai, les « projets » sont des conversations : le titre le dit */
  if (P.top5[0].role === "ta conversation") $("#projets h2").innerHTML = `tes conversations <em>marathon</em>`;
  /* le poids d'un projet : des tokens quand ils sont mesurés, sinon des heures déclarées */
  const poids = (x) => (x.tokens_milliards != null ? x.tokens_milliards : x.heures != null ? x.heures : 0);
  const poidsTxt = (x) => (x.tokens_milliards != null ? `${fr(x.tokens_milliards, 2)} Md` : x.heures != null ? `${fr(x.heures, x.heures % 1 ? 1 : 0)} h` : "");
  const max = Math.max(...P.top5.map(poids)) || 1;
  $("#projets .h2").innerHTML = P.top5.length > 1 ? `tes ${["", "deux", "trois", "quatre", "cinq"][P.top5.length - 1] || P.top5.length} projets les plus <em>nourris</em>` : `ton projet de <em>l'année</em>`;
  $("#rank").innerHTML = P.top5.map((x, i) => `
    <li class="reveal" style="--d:${i * 0.08}s;--w:${(poids(x) / max).toFixed(3)}">
      <h3>${esc(x.nom)}</h3><span class="v">${poidsTxt(x)}</span>
      <span class="role">${[x.role, x.jours != null ? `${x.jours} jours actifs` : "", x.dollars ? `${fr(x.dollars)} $ estimés` : ""].filter(Boolean).map(esc).join(" · ")}</span>
      <div class="bar" aria-hidden="true"><i></i></div></li>`).join("");
  const shots = P.top5.filter((x) => x.image).slice(0, 3);
  $("#shots").innerHTML = shots.map((x, i) => `
    <figure class="shot ${"abc"[i]} reveal" style="--d:${i * 0.1}s">
      <img src="${esc(x.image)}" alt="Capture de ${esc(x.nom)}" loading="lazy" width="1200" height="630">
      <figcaption><b>${esc(x.nom)}</b><span>${esc(x.legende || "")}</span></figcaption></figure>`).join("");
  if (!shots.length) $(".projets-grid").style.gridTemplateColumns = "1fr";
  $("#note-projets").innerHTML = `<b>Classement par tokens.</b> ${P.part_atelier != null ? `${P.part_atelier} % de tes tokens vont à l'outillage${P.libelle_atelier ? ` (${esc(P.libelle_atelier)})` : ""} et ${P.part_portfolio} % au produit${P.libelle_produit ? ` (${esc(P.libelle_produit)})` : ""}. ` : ""}${esc(txt(P.limite))}${copyBtn(P.prompt, "Atelier et livrables", "Copier le prompt qui relie l'atelier aux livrables", "sm")}`;
  });

  /* mois */
  essaie("mois", () => {
  M = ((D.mois && D.mois.classement) || []).filter((m) => m && m.mois && (m.tokens_milliards != null || m.heures != null));
  if (M.length < 2) throw new Error("pas de mois chiffrés");
  $("#podium").innerHTML = M.slice(0, 3).map((m, i) => `
    <div class="step reveal" style="--d:${i * 0.12}s"><h3>${esc(m.mois.toLowerCase())}</h3>
    <div class="v">${m.tokens_milliards != null ? `<span data-count="${m.tokens_milliards}" data-dec="${m.tokens_milliards < 1 ? 3 : 2}">0</span><small class="u">Md tokens</small>` : `<span data-count="${m.heures || 0}" data-dec="${(m.heures || 0) % 1 ? 1 : 0}">0</span><small class="u">h</small>`}</div>
    <span class="r">${m.jours != null ? `${m.jours} jours actifs` : ""}${m.dollars ? ` · ${fr(m.dollars)} $ estimés` : ""}</span></div>`).join("");
  $("#mois h2").innerHTML = `<em>${esc(M[0].mois.split(" ")[0].toLowerCase())}</em>, ton mois record, ${esc(M[1].mois.split(" ")[0].toLowerCase())} juste derrière`;
  $("#note-mois").innerHTML = `<b>Classement par tokens.</b> ${esc(txt(D.mois.limite))}`;
  });

  /* aboutis : publiés, en cours, archivés, en pause, idées, non classé, six tons du plus franc au plus effacé */
  const tint = ["#FF3C34", "#F5923E", "#D6D1C4", "#EEE1D7", "#3D2FA9", "#F2F0E7"];
  essaie("aboutis", () => {
  A = D.aboutis;
  if (!A || !A.categories || !A.categories.length) { A = null; throw new Error("pas de statuts"); }
  $("#aboutis-titre").innerHTML = `${esc(A.categories[0].n)} projets <em>publiés</em>, sur ${esc(A.total)} ouverts`;
  $("#aboutis-viz").innerHTML = `
    <div class="mix" role="img" aria-label="${A.categories.map((c) => `${c.n} ${c.nom.toLowerCase()}`).join(", ")}">
      ${A.categories.map((c, i) => `<div style="--p:${(c.n / A.total * 100).toFixed(2)}%;background:${tint[i % tint.length]}">${c.n > 1 ? c.n : ""}</div>`).join("")}</div>
    <div class="cats">${A.categories.map((c, i) => `<div class="cat ${c.id === "pause" ? "lacune" : ""}"><h3>${c.n}<span><i class="sw" style="background:${tint[i % tint.length]}"></i>${esc(c.nom.toLowerCase())}</span></h3><p>${esc(txt(c.projets))}</p>${c.id === "pause" ? copyBtn(A.prompt_pause, "Projets en pause", "Copier le prompt qui trie les projets en pause", "sm") : ""}</div>`).join("")}</div>`;
  $("#note-aboutis").innerHTML = `<b>Critère.</b> Les statuts viennent du registre de projets. ${esc(txt(A.limite))}`;
  });

  /* skills, agents et compteurs */
  essaie("outils", () => {
  const S = D.skills || {}, G = D.agents || {}, Cp = D.compteurs;
  const lignes = Cp ? (Cp.lignes || [["skills installés", Cp.skills], ["cas de garde-fous", Cp.cas_garde_fous], ["actions refusées", Cp.actions_refusees], ["décisions écrites", Cp.decisions], ["nuits de l'agent", Cp.nuits_agent], ["idées au parking", Cp.idees_parking]]).filter((l) => l[1] != null) : [];
  const blocs = [S.top && S.top.length ? list("Skills", "skill", S.top) : "", G.top && G.top.length ? list("Agents", "agent", G.top) : "", lignes.length ? `<div class="list"><h3>${esc(Cp.titre || "Ce que ton registre compte")}</h3><ol>${lignes.map(([l, n]) => `<li><span>${esc(l)}</span><b>${fr(n)}</b></li>`).join("")}</ol></div>` : ""].filter(Boolean);
  if (!blocs.length) throw new Error("pas d'outils");
  $("#cols").innerHTML = blocs.join("");
  $("#note-outils").innerHTML = `<b>D'où ça vient.</b> ${[S.source, G.source, Cp && Cp.source].filter(Boolean).map((s) => esc(s)).join(", et ")}.`;
  });

  /* connexions */
  essaie("connexions", () => {
  const X = D.connexions;
  if (!X) throw new Error("pas de connexions");
  const blocs = [X.mcp && X.mcp.length ? list("Serveurs MCP", "mcp", X.mcp) : "", X.outils && X.outils.length ? list("Outils intégrés", "outil", X.outils) : "", X.cli && X.cli.length ? list("Ligne de commande", "terminal", X.cli) : ""].filter(Boolean);
  if (!blocs.length) throw new Error("connexions vides");
  $("#cols-cx").innerHTML = blocs.join("");
  $("#note-cx").innerHTML = `${X.total_mcp != null ? `<b>${fr(X.total_mcp)} appels MCP au total.</b> ` : ""}${esc(txt(X.source))}. ${esc(txt(X.limite))}`;
  });

  /* rythme */
  essaie("rythme", () => {
  if (!R.jour_semaine) throw new Error("pas de rythme");
  if (R.heure_pic && !R.horaire) { const hh = parseInt(R.heure_pic.heure, 10); R.horaire = hh < 5 || hh >= 23 ? "oiseau de nuit" : hh < 9 ? "lève-tôt" : hh < 12 ? "du matin" : hh < 18 ? "de l'après-midi" : "du soir"; }
  if (R.heure_pic && R.horaire) R.heure_pic.note = `${R.heure_pic.note ? R.heure_pic.note + ", " : ""}profil ${R.horaire}`;
  $("#rythme h2").innerHTML = `ton créneau : le <em>${esc(R.jour_semaine)}</em>${R.heure_pic ? `, vers ${esc(R.heure_pic.heure)}` : ""}`;
  const cartes = [R.jour_pic && ["jour", R.jour_pic.date, `jour de pic${R.jour_pic.heures != null ? `, ${fr(R.jour_pic.heures, 1)} h de travail` : ""}`, 1], R.heure_pic && ["heure", R.heure_pic.heure, `heure de pic${R.heure_pic.note ? `, ${R.heure_pic.note}` : ""}`, 0], R.plus_longue && ["longue", R.plus_longue.duree, `plus longue session, ${txt(R.plus_longue.quand)}`, 0], R.serie && ["serie", `${R.serie.jours} jours`, `série la plus longue${R.serie.sur_jours_actifs ? `, sur ${R.serie.sur_jours_actifs} jours actifs` : ""}`, 0]].filter(Boolean);
  $("#rgrid").innerHTML = cartes.map(([ic, b, s, hl], i) => `<div class="rcard reveal ${hl ? "hl" : ""}" style="--d:${i * 0.08}s"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("");
  $("#note-rythme").innerHTML = `<b>Limite.</b> ${esc(txt(R.limite))}${R.jour_record_tokens ? ` Côté tokens, ton jour record est le ${esc(R.jour_record_tokens.date)}${R.jour_record_tokens.dollars ? ` (${fr(R.jour_record_tokens.dollars)} $ estimés)` : ""}.` : ""}`;
  });

  /* titre de l'année */
  essaie("titre", () => {
  T = D.titre_annee;
  if (!T || !T.titre) { T = null; throw new Error("pas de titre"); }
  $("#titre-annee").innerHTML = `« <em>${esc(T.titre)}</em> »`;
  $("#titre-legende").textContent = `Si ton année était un titre de projet, ce serait celui-là. ${txt(T.legende)}`;
  $("#fiche").innerHTML = (T.fiche || []).map((f) => `<div><dt>${esc(f.champ)}</dt><dd>${esc(f.valeur)}</dd></div>`).join("");
  $("#note-titre").innerHTML = `<b>D'où ça vient.</b> ${esc(txt(T.source))}.`;
  });

  /* conclusion : chaque colonne n'apparaît que si elle a du contenu */
  essaie("conclusion", () => {
  const C = D.conclusion;
  if (!C) throw new Error("pas de conclusion");
  const col = (id, ok) => { const el = $("#" + id).closest(".ccl"); if (!ok) el.hidden = true; return ok; };
  const n = [
    col("ccl-place", C.mettre_en_place && C.mettre_en_place.length) && ($("#ccl-place").innerHTML = C.mettre_en_place.map((x) => `<li><div><h4>${esc(x.titre)}</h4><p class="g">${md(txt(x.texte))}</p>${copyBtn(x.prompt, x.titre, "Copier le prompt", "sm")}</div></li>`).join("")),
    col("ccl-fixes", C.objectifs_fixes && C.objectifs_fixes.length) && ($("#ccl-fixes").innerHTML = C.objectifs_fixes.map((o) => `<li><span class="p">${esc(o.projet)}</span><span class="t">${esc(o.texte)}</span><span class="e">${[o.echeance, o.sert_a ? `sert à : ${o.sert_a}` : ""].filter(Boolean).map(esc).join(" · ")}</span>${copyBtn(o.prompt, o.projet, "Copier le prompt", "sm")}</li>`).join("")),
    col("ccl-definir", C.objectifs_a_definir && C.objectifs_a_definir.length) && (($("#ccl-note").textContent = txt(C.a_definir_note)), ($("#ccl-definir").innerHTML = C.objectifs_a_definir.map((x) => `<li><span>${esc(x.nom)}</span>${copyBtn(x.prompt, x.nom, "Cadrer", "sm")}</li>`).join(""))),
    col("ccl-reco", C.recommandations && C.recommandations.length) && ($("#ccl-reco").innerHTML = C.recommandations.map((x) => `<li><div><h4>${esc(x.titre)}</h4><p class="g">${md(txt(x.texte))}</p>${copyBtn(x.prompt, x.titre, "Copier le prompt", "sm")}</div></li>`).join(""))
  ].filter(Boolean).length;
  if (!n) throw new Error("conclusion vide");
  $("#note-ccl").innerHTML = `<b>Sources.</b> ${esc(txt(C.source))}.`;
  });

  /* cartes à partager : un lecteur de stories, une idée par carte, et seulement les cartes dont la donnée existe */
  const top = (P.top5 || [])[0] || {};
  const K = D.calendrier, Q = D.quiz, F = D.flop, PP = D.premier_prompt, MO = D.modeles, RC = D.recus, EC = D.ecriture;
  /* « claude-sonnet-5-5 » devient « Sonnet 5.5 », « claude-3-5-sonnet-20241022 » devient « Sonnet 3.5 » */
  const nomModele = (n) => { const p = String(n).replace(/^claude-/, "").split("-").filter((x) => !/^\d{8}$/.test(x)); const fam = p.find((x) => /^[a-z]+$/.test(x)); const v = p.filter((x) => /^\d{1,2}$/.test(x)).join("."); return fam ? `${fam[0].toUpperCase()}${fam.slice(1)}${v ? " " + v : ""}` : String(n); };
  const hd = () => `<header><span>wrap claude 2026</span>${MARK}</header>`;
  const ft = (cat) => `<footer><span>${esc(D.periode.libelle)}</span><span>${esc(cat)}</span></footer>`;
  const bars = (arr, cls = "") => { const mx = Math.max(...arr.map((a) => a[1])); return `<div class="bars ${cls}" aria-hidden="true">${arr.map(([l, v, hl]) => `<div class="bar-col ${hl ? "hl" : ""}"><i style="--h:${Math.max(0.02, v / mx).toFixed(3)}"></i><span>${esc(l)}</span></div>`).join("")}</div>`; };
  const calendrier = () => {
    const set = new Set(K.jours_actifs), mois = [[7, "juil"], [8, "août"], [9, "sept"], [10, "oct"], [11, "nov"], [12, "déc"]];
    return `<div class="cal" role="img" aria-label="${K.n} jours actifs de juillet à décembre">${mois.map(([m, l]) => { const nb = new Date(2026, m, 0).getDate(); return `<div class="cal-m"><span>${l}</span><div class="cal-g">${Array.from({ length: nb }, (_, i) => `<i class="${set.has(`2026-${String(m).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`) ? "on" : ""}"></i>`).join("")}</div></div>`; }).join("")}</div>`;
  };
  const hph = R.heures_par_heure ? Object.entries(R.heures_par_heure).map(([h, v]) => [+h % 6 === 0 ? `${h} h` : "", v, +h === 14]) : null;
  /* le plus gros succès : le projet publié désigné dans data.json, avec ses chiffres pris dans le top 5 */
  const SU = D.succes || null, suP = SU && (P.top5 || []).find((x) => x.nom === SU.projet) || {};
  const lettres = (p.types || []).filter((t) => t.actif).map((t) => `<div class="tile"><b>${t.nom[0]}</b><span>${esc(t.nom)}</span></div>`).join("");
  const shape = (k) => `<span class="shape ${k}" aria-hidden="true"></span>`;
  const besoin = (ok, msg) => { if (!ok) throw new Error(msg); };
  const defs = [
    () => ({ cat: "le début", cls: "clay", body: `<div class="body"><p class="num" style="font-size:clamp(3.2rem,10vw,4.8rem)">wrap<br>claude<br>2026</p><p class="s">prêt·e à voir ton année ?</p></div>${shape("ring")}` }),
    () => (besoin(PP && PP.texte && PP.date, "premier prompt"), { cat: "où ça a commencé", cls: "dark", body: `<div class="body"><p class="t">Tout a commencé le ${esc(PP.date.split(",")[0])}.</p><div class="term" aria-label="Premier prompt"><span class="dots"><i></i><i></i><i></i></span><p><span class="ps">&gt;</span> <span class="type-in" data-text="${esc(PP.texte)}"></span><span class="cur"></span></p></div></div>` }),
    () => (besoin(Q && Q.choix && Q.bonne != null, "quiz"), { cat: "petit jeu", cls: "sky", body: `<div class="body"><p class="t">Devine tes heures avec Claude.</p><div class="quiz" data-bonne="${Q.bonne}">${Q.choix.map((c) => `<button type="button" class="qbtn" data-v="${c}">${fr(c, c % 1 ? 1 : 0)}</button>`).join("")}</div><p class="s qres" role="status" aria-live="polite"></p></div>${shape("ring")}` }),
    () => (besoin(HH, "heures"), { cat: "le temps passé", cls: "peach", body: `<div class="body"><p class="t">Tu as passé</p><p class="num">${est ? "≈" : ""}${fr(HH, est || !(HH % 1) ? 0 : 1)}</p><p class="t">heures avec Claude.</p>${est ? `<p class="s">${fr(h.total, 1)} h mesurées, le reste estimé.</p>` : ""}</div>${shape("disc")}` }),
    () => (besoin(MO && MO.top && MO.top.length, "modèles"), { cat: "ton modèle", cls: "lime", body: `<div class="body"><p class="t">Ton Claude de l'année :</p><p class="num" style="font-size:clamp(3rem,9vw,4.4rem)">${esc(nomModele(MO.top[0].nom))}</p><p class="s">${MO.top[0].part} % de tes échanges${MO.top[1] ? `, devant ${esc(nomModele(MO.top[1].nom))}` : ""}.</p></div>${shape("ring")}` }),
    () => (besoin(EC && EC.mots_claude, "mots"), { cat: "les mots", cls: "sky", body: `<div class="body"><p class="t">Claude t'a écrit</p><p class="num" style="font-size:clamp(2.8rem,8vw,4rem);white-space:nowrap">${fr(EC.mots_claude)}</p><p class="t">mots.</p><p class="s">Toi, ${fr(EC.mots_toi || 0)}.${EC.mots_claude >= 80000 ? ` De quoi remplir ${fr(Math.round(EC.mots_claude / 80000))} roman${Math.round(EC.mots_claude / 80000) > 1 ? "s" : ""} de 80 000 mots.` : ""}${EC.lignes ? ` Et ${fr(EC.lignes)} lignes de code.` : ""}</p></div>${shape("disc")}` }),
    () => (besoin(RC && RC.questions != null, "reçus"), { cat: "tes reçus", cls: "dark", body: `<div class="body"><p class="t">${RC.merci ? `Tu as dit merci <b>${fr(RC.merci)}</b> fois.` : "Pas un seul merci cette année."}</p><p class="s">${[RC.questions ? `${fr(RC.questions)} questions posées` : "", RC.stp ? `${fr(RC.stp)} « s'il te plaît »` : "", RC.raison ? `${fr(RC.raison)} fois, Claude t'a donné raison` : "", RC.interruptions ? `${fr(RC.interruptions)} fois, tu l'as coupé` : ""].filter(Boolean).join(". ")}.</p></div>${shape("disc")}` }),
    () => (besoin(K && K.jours_actifs && K.n, "calendrier"), { cat: "présence", cls: "mineral", body: `<div class="body"><p class="t"><b>${K.n} jours</b> ensemble.</p>${calendrier()}${K.serie_max ? `<p class="s">${K.serie_max} d'affilée, record.</p>` : ""}</div>` }),
    () => (besoin(p.titre && p.niveau, "profil"), { cat: "ton profil", cls: "dark", body: `<div class="body"><p class="t">Tu es ${esc(p.titre.toLowerCase())}.</p><p class="num">${p.niveau}<small>/${p.sur || 5}</small></p><div class="tiles">${lettres}</div></div>${shape("ring")}` }),
    () => (besoin(SU && SU.quoi, "succès"), { cat: "le plus gros succès", cls: "lime", body: `<div class="body"><p class="t">${esc(SU.titre || "Ton plus gros succès")}</p><p class="num mot">${esc(SU.quoi)}</p><p class="s">${esc(txt(SU.texte))}</p>${suP.jours || suP.tokens_milliards ? `<div class="mini">${suP.jours ? `<div><b>${suP.jours}</b><span>jours actifs</span></div>` : ""}${suP.tokens_milliards ? `<div><b>${fr(suP.tokens_milliards, 2)} Md</b><span>tokens</span></div>` : ""}</div>` : ""}</div>${shape("disc")}` }),
    () => (besoin(top.nom && (top.tokens_milliards != null || top.heures != null), "projet"), { cat: "le projet n° 1", cls: "", body: `<div class="body"><p class="t">${esc(top.nom)} a tout pris.</p><p class="num" style="font-size:4.2rem">${top.tokens_milliards != null ? `${fr(top.tokens_milliards, 2)}<small>Md</small>` : `${fr(top.heures, top.heures % 1 ? 1 : 0)}<small>h</small>`}</p>${bars(P.top5.map((x, i) => [x.nom.split("-")[0].slice(0, 8), x.tokens_milliards != null ? x.tokens_milliards : (x.heures || 0), i === 0]), "five")}</div>` }),
    () => (besoin(R.jour_pic && R.jour_pic.date, "jour de pic"), { cat: "ton plus gros jour", cls: "clay", body: `<div class="body"><p class="t">${esc(R.jour_pic.date)}, tout donné.</p><div class="mini">${R.jour_pic.heures != null ? `<div class="box dark"><b>${fr(R.jour_pic.heures, 1)} h</b><span>mesurées</span></div>` : ""}${R.plus_longue ? `<div class="box light"><b>${esc(R.plus_longue.duree)}</b><span>d'une traite</span></div>` : ""}${R.jour_record_tokens ? `<div class="box light"><b>${esc(R.jour_record_tokens.date)}</b><span>record tokens</span></div>${R.jour_record_tokens.dollars ? `<div class="box dark"><b>${fr(R.jour_record_tokens.dollars)} $</b><span>ce jour-là</span></div>` : ""}` : ""}</div></div>` }),
    () => (besoin(R.jour_semaine && R.heure_pic && hph, "rythme"), { cat: "ton rythme", cls: "cactus", body: `<div class="body"><p class="t">Le ${esc(R.jour_semaine)} à ${esc(R.heure_pic.heure.replace(" ", ""))}, personne ne t'arrête.</p>${bars(hph, "hours")}</div>` }),
    () => (besoin(F && F.n != null, "flop"), { cat: "ton flop", cls: "peach", body: `<div class="body"><p class="num">${F.n}</p><p class="t">${esc(F.court || "projets en pause.")}</p><p class="s">${esc(F.conseil || "Archive ou date, mais choisis.")}</p></div>${shape("ring")}` }),
    () => (besoin(P.part_atelier != null && P.part_portfolio != null, "parts"), { cat: "l'atelier et le produit", cls: "sky", body: `<div class="body"><p class="num" style="font-size:5rem">${P.part_atelier}<small>%</small></p><p class="t">de tes tokens pour l'atelier, ${P.part_portfolio} % pour le produit.</p></div>${shape("disc")}` }),
    () => ({ cat: "le résumé", cls: "dark final", body: `<div class="body"><p class="t">ton année avec claude</p><div class="mini">${HH ? `<div><b>${est ? "≈" : ""}${fr(HH, est || !(HH % 1) ? 0 : 1)} h</b><span>avec Claude</span></div>` : ""}${h.tokens_milliards != null ? `<div><b>${fr(h.tokens_milliards, 1)} Md</b><span>tokens</span></div>` : ""}${K && K.n ? `<div><b>${K.n}</b><span>jours actifs</span></div>` : ""}${A ? `<div><b>${A.categories[0].n}</b><span>publiés</span></div>` : ""}${top.nom ? `<div><b>${esc(top.nom)}</b><span>n° 1</span></div>` : ""}${p.niveau ? `<div><b>${p.niveau}/${p.sur || 5}</b><span>${esc(p.titre.toLowerCase())}</span></div>` : ""}</div></div>` })
  ];
  const cards = defs.map((f) => { try { return f(); } catch (e) { console.warn("carte sautée :", e.message); return null; } }).filter(Boolean);
  /* le titre compte les cartes vraiment rendues, puisque chacune dépend des données collées */
  const NB = ["", "une", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf", "vingt"];
  $("#cartes-titre").innerHTML = `ton année en <em>${NB[cards.length] || cards.length}</em> carte${cards.length > 1 ? "s" : ""}`;
  const slider = $("#slider");
  slider.innerHTML = cards.map((k, i) => `<article class="card ${k.cls}" role="group" aria-roledescription="carte" aria-label="Carte ${i + 1} sur ${cards.length}">${hd()}${k.body}${ft(k.cat)}</article>`).join("");
  /* quiz */
  slider.querySelectorAll(".quiz").forEach((q) => q.addEventListener("click", (e) => { const b = e.target.closest(".qbtn"); if (!b || q.dataset.done) return; q.dataset.done = "1"; const ok = +b.dataset.v === +q.dataset.bonne; q.querySelectorAll(".qbtn").forEach((x) => { x.disabled = true; if (+x.dataset.v === +q.dataset.bonne) x.classList.add("ok"); }); q.nextElementSibling.textContent = ok ? Q.bravo : Q.rate; }));
  /* thèmes de la carte finale */
  const themes = [["dark", "encre"], ["clay", "vert"], ["lime", "lime"]];
  const finale = slider.querySelector(".card.final");
  /* nuancier Wildcard : un groupe radio, la case choisie porte l'anneau et la coche, les flèches déplacent le choix */
  const coche = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5l4 4 8-9"/></svg>`;
  $("#themes").setAttribute("role", "radiogroup");
  $("#themes").innerHTML = themes.map(([c, l], i) => `<button type="button" role="radio" class="sw-btn ${c}" aria-checked="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span class="case" style="color:${c === "dark" ? "#EBE4D8" : "#000000"}">${coche}</span><span>${l}</span></button>`).join("");
  const choisir = (b) => { const i = [...b.parentElement.children].indexOf(b); finale.className = `card final ${themes[i][0]}`; $("#themes").querySelectorAll("button").forEach((x) => { x.setAttribute("aria-checked", x === b); x.tabIndex = x === b ? 0 : -1; }); b.focus(); };
  $("#themes").addEventListener("click", (e) => { const b = e.target.closest(".sw-btn"); if (b) choisir(b); });
  $("#themes").addEventListener("keydown", (e) => { const bs = [...$("#themes").children], i = bs.indexOf(document.activeElement); if (i < 0) return; if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); choisir(bs[(i + 1) % bs.length]); } if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); choisir(bs[(i - 1 + bs.length) % bs.length]); } });
  /* frappe du premier prompt, segments de progression, lecture automatique */
  const typeIn = slider.querySelector(".type-in");
  const typer = () => { if (!typeIn || typeIn.dataset.done) return; typeIn.dataset.done = "1"; const t = typeIn.dataset.text; if (reduce) { typeIn.textContent = t; return; } let i = 0; const tick = () => { typeIn.textContent = t.slice(0, ++i); if (i < t.length) setTimeout(tick, 28); }; tick(); };
  const segs = $("#segs");
  segs.innerHTML = cards.map((_, i) => `<span class="seg" aria-hidden="true"><i></i></span>`).join("");
  const dots = $("#dots"), items = [...slider.children];
  dots.innerHTML = items.map((_, i) => `<button type="button" role="tab" aria-selected="${i === 0}" aria-label="Carte ${i + 1}"></button>`).join("");
  /* L'index est l'état de référence : un appui pendant un défilement en cours ne se perd pas */
  let idx = 0, timer = 0;
  const paint = () => { items.forEach((c, j) => { if (j === idx) c.setAttribute("aria-current", "true"); else c.removeAttribute("aria-current"); }); dots.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-selected", j === idx)); segs.querySelectorAll(".seg").forEach((sg, j) => sg.className = `seg ${j < idx ? "done" : j === idx ? "now" : ""}`); if (idx === 1) typer(); };
  /* Le défilement piloté est un ressort sur scrollLeft : il part toujours de la position affichée, hérite de la vitesse en cours,
     et se laisse reprendre à tout instant (une flèche, un point ou la souris pendant le mouvement ne font que changer la cible). */
  const padL = () => parseFloat(getComputedStyle(slider).paddingLeft);
  const leftOf = (i) => items[i].offsetLeft - slider.offsetLeft - padL();
  const maxScroll = () => slider.scrollWidth - slider.clientWidth;
  const nearest = (x) => { x = Math.max(0, Math.min(maxScroll(), x)); let best = 0, d = 1e9; items.forEach((_, i) => { const e = Math.abs(leftOf(i) - x); if (e < d) { d = e; best = i; } }); return best; };
  let anim = null;
  const vitesse = () => (anim ? anim.vel() : 0);
  const stopAnim = () => { if (anim) { cancelAnimationFrame(anim.raf); anim = null; } };
  const springTo = (to, v0 = 0, damping = 1, response = 0.4, done) => {
    stopAnim();
    to = Math.max(0, Math.min(maxScroll(), to));
    if (reduce) { slider.scrollLeft = to; if (done) done(); return; }
    slider.classList.add("libre");
    const k = Math.pow((2 * Math.PI) / response, 2), c = 2 * damping * Math.sqrt(k);
    let x = slider.scrollLeft, v = v0, last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.064, (now - last) / 1000); last = now;
      const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
      for (let i = 0; i < n; i++) { v += (-k * (x - to) - c * v) * h; x += v * h; }
      slider.scrollLeft = x;
      if (Math.abs(x - to) < 0.5 && Math.abs(v) < 20) { slider.scrollLeft = to; anim = null; slider.classList.remove("libre"); if (done) done(); return; }
      anim.raf = requestAnimationFrame(tick);
    };
    anim = { raf: requestAnimationFrame(tick), vel: () => v };
  };
  const goTo = (i, v0 = vitesse(), bounce = false) => { idx = Math.max(0, Math.min(items.length - 1, i)); paint(); springTo(leftOf(idx), v0, bounce ? 0.85 : 1, 0.4); };
  const current = () => { const l = slider.getBoundingClientRect().left + parseFloat(getComputedStyle(slider).paddingLeft); let best = 0, d = 1e9; items.forEach((el, i) => { const x = Math.abs(el.getBoundingClientRect().left - l); if (x < d) { d = x; best = i; } }); return best; };
  const sync = () => { clearTimeout(timer); timer = setTimeout(() => { const atEnd = slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 2; idx = atEnd ? Math.max(idx, current()) : current(); paint(); }, 140); };
  slider.addEventListener("scroll", sync, { passive: true });
  $("#prev").addEventListener("click", () => goTo(idx - 1));
  $("#next").addEventListener("click", () => goTo(idx + 1));
  dots.querySelectorAll("button").forEach((b, i) => b.addEventListener("click", () => goTo(i)));
  /* lecture automatique : 7 s par carte, pause au survol, au focus, sur le bouton, et jamais si l'animation est réduite */
  let auto = !reduce, timerAuto = 0;
  const lecteur = $("#lecture");
  const arme = () => { clearTimeout(timerAuto); if (!auto) return; timerAuto = setTimeout(() => { if (idx < items.length - 1) { goTo(idx + 1); arme(); } else { auto = false; lecteur.textContent = "Rejouer"; lecteur.setAttribute("aria-pressed", "false"); } }, 7000); };
  const majLecteur = () => { lecteur.textContent = auto ? "Pause" : "Lecture"; lecteur.setAttribute("aria-pressed", String(auto)); segs.classList.toggle("paused", !auto); };
  lecteur.addEventListener("click", () => { if (!auto && idx === items.length - 1) goTo(0); auto = !auto; majLecteur(); arme(); });
  slider.addEventListener("pointerenter", () => clearTimeout(timerAuto)); slider.addEventListener("pointerleave", arme);
  slider.addEventListener("focusin", () => clearTimeout(timerAuto)); slider.addEventListener("focusout", arme);
  const ioSlider = new IntersectionObserver((en) => { if (en[0].isIntersecting) { majLecteur(); arme(); } else clearTimeout(timerAuto); }, { threshold: 0.4 });
  ioSlider.observe(slider);
  if (reduce) { lecteur.hidden = true; }
  slider.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); goTo(idx + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); goTo(idx - 1); } if (e.key === "Home") { e.preventDefault(); goTo(0); } if (e.key === "End") { e.preventDefault(); goTo(items.length - 1); } });

  /* Glisser à la souris : le doigt et les cartes bougent ensemble, l'élan est projeté pour choisir la carte d'arrivée,
     puis le ressort reprend à la vitesse du lâcher. Au doigt et au trackpad, c'est la physique native du défilement qui joue. */
  let drag = null;
  const rubber = (over, dim = 400, c = 0.55) => (over * dim * c) / (dim + c * over);
  slider.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const v0 = vitesse(); stopAnim();
    drag = { id: e.pointerId, x0: e.clientX, s0: slider.scrollLeft, v0, hist: [[performance.now(), e.clientX]], moved: false };
    clearTimeout(timerAuto);
  });
  slider.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (!drag.moved) { if (Math.abs(dx) < 6) return; drag.moved = true; slider.setPointerCapture(drag.id); slider.classList.add("libre"); }
    let s = drag.s0 - dx, over = 0, sens = 0; const mx = maxScroll();
    if (s < 0) { over = -s; sens = 1; s = 0; } else if (s > mx) { over = s - mx; sens = -1; s = mx; }
    slider.scrollLeft = s;
    slider.style.transform = over ? `translateX(${(sens * rubber(over)).toFixed(1)}px)` : "";
    drag.hist.push([performance.now(), e.clientX]); if (drag.hist.length > 6) drag.hist.shift();
  });
  const finDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.moved) { arme(); return; }
    const [t0, x0] = d.hist[0], [t1, x1] = d.hist[d.hist.length - 1];
    const v = t1 > t0 ? -(x1 - x0) / ((t1 - t0) / 1000) : 0;
    if (slider.style.transform) { const from = slider.style.transform; slider.style.transform = ""; if (!reduce) slider.animate([{ transform: from }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }); }
    const projection = slider.scrollLeft + ((v / 1000) * 0.998) / (1 - 0.998);
    idx = nearest(projection); paint();
    springTo(leftOf(idx), v, Math.abs(v) > 300 ? 0.85 : 1, 0.4, arme);
  };
  slider.addEventListener("pointerup", finDrag);
  slider.addEventListener("pointercancel", finDrag);
  slider.addEventListener("lostpointercapture", (e) => { if (drag && e.pointerId === drag.id) finDrag(e); });

  /* Export PNG : la carte est dessinée dans un SVG (foreignObject) avec les polices embarquées, puis rendue sur un canvas 1080 × 1920 */
  const W = 360, H = 640, SCALE = 3, XH = "http://www.w3.org/1999/xhtml";
  let exportCss = null;
  const etat = (m) => { $("#copie-etat").textContent = m; };
  const asData = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
  async function cssPourExport() {
    if (exportCss) return exportCss;
    const polices = [["Overused Grotesk", "fonts/overused-grotesk-vf.woff2", "300 900", "normal"], ["Apfel Grotezk", "fonts/apfel-grotezk-400.woff2", "400", "normal"], ["Apfel Grotezk", "fonts/apfel-grotezk-700.woff2", "700", "normal"], ["Geist Mono", "fonts/geist-mono.woff2", "100 900", "normal"]];
    const faces = await Promise.all(polices.map(async ([f, u, w, st]) => `@font-face{font-family:"${f}";src:url(${await asData(await (await fetch(u)).blob())}) format("woff2");font-weight:${w};font-style:${st}}`));
    const feuille = (await (await fetch(document.querySelector('link[rel="stylesheet"][href^="styles.css"]').getAttribute("href"))).text()).replace(/@font-face\s*\{[^}]*\}/g, "");
    exportCss = faces.join("") + feuille;
    return exportCss;
  }
  async function carteEnPng(card) {
    const racine = document.createElementNS(XH, "div");
    racine.setAttribute("xmlns", XH);
    racine.style.cssText = `width:${W}px;height:${H}px;margin:0;font-family:"Overused Grotesk",sans-serif`;
    const style = document.createElementNS(XH, "style");
    style.textContent = await cssPourExport();
    const clone = card.cloneNode(true);
    clone.style.cssText = `width:${W}px;height:${H}px;aspect-ratio:auto;box-shadow:none;margin:0;border:0;border-radius:0`;
    racine.append(style, clone);
    const xml = new XMLSerializer().serializeToString(racine);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject width="100%" height="100%">${xml}</foreignObject></svg>`;
    /* data: plutôt que blob:, parce que Chrome marque le canvas comme souillé avec un blob SVG qui contient un foreignObject */
    const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error("rendu SVG refusé")); img.src = url; });
    const c = document.createElement("canvas");
    c.width = W * SCALE; c.height = H * SCALE;
    const ctx = c.getContext("2d");
    ctx.scale(SCALE, SCALE); ctx.drawImage(img, 0, 0);
    return await new Promise((res, rej) => c.toBlob((b) => b ? res(b) : rej(new Error("toBlob")), "image/png"));
  }
  const telecharger = (blob, nom) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const nomCarte = (i) => `wrap-claude-2026-${String(i + 1).padStart(2, "0")}.png`;
  const echec = (e) => etat(`Export PNG impossible dans ce navigateur (${e.message}). Passe par « Enregistrer en PDF », ou ouvre la page dans Chrome.`);
  window.__carteEnPng = carteEnPng;
  $("#png-one").addEventListener("click", async () => {
    etat(`Préparation de la carte ${idx + 1}…`);
    try { telecharger(await carteEnPng(items[idx]), nomCarte(idx)); etat(`Carte ${idx + 1} enregistrée en PNG.`); } catch (e) { echec(e); }
  });
  $("#png-all").addEventListener("click", async () => {
    try {
      for (let i = 0; i < items.length; i++) { etat(`Carte ${i + 1} sur ${items.length}…`); telecharger(await carteEnPng(items[i]), nomCarte(i)); await new Promise((r) => setTimeout(r, 350)); }
      etat(`Les ${items.length} cartes sont enregistrées en PNG. Si le navigateur demande l'autorisation des téléchargements multiples, accepte-la puis relance.`);
    } catch (e) { echec(e); }
  });
  $("#pdf").addEventListener("click", () => { etat("Dans la boîte d'impression, choisis « Enregistrer au format PDF » et coche les graphismes d'arrière-plan."); window.print(); });

  /* export en un geste : les pastilles choisissent le format, le bouton plein fait l'action, « Partager » passe par le partage natif ou copie le lien */
  const formats = $(".formats"), exporter = $("#exporter");
  let fmt = "png-one";
  const choisirFmt = (b) => { fmt = b.dataset.fmt; exporter.textContent = b.dataset.label; formats.querySelectorAll("button").forEach((x) => { x.setAttribute("aria-checked", x === b); x.tabIndex = x === b ? 0 : -1; }); };
  formats.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { choisirFmt(b); b.focus(); } });
  formats.addEventListener("keydown", (e) => { const bs = [...formats.children], i = bs.indexOf(document.activeElement); if (i < 0) return; if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); choisirFmt(bs[(i + 1) % bs.length]); bs[(i + 1) % bs.length].focus(); } if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); const j = (i - 1 + bs.length) % bs.length; choisirFmt(bs[j]); bs[j].focus(); } });
  exporter.addEventListener("click", () => { compter("wrap-export", { format: fmt }); $("#" + fmt).click(); });

  /* téléchargement contre un e-mail (demande d'Opaline, 2026-12-03) : quand la page a un point d'entrée (meta lead-endpoint), l'export de son propre wrap passe d'abord par un e-mail, retenu ensuite dans ce navigateur, et le kit s'ouvre avec.
     Le wrap, lui, ne part jamais. Si le serveur ne répond pas ou n'est pas branché, le téléchargement se fait quand même : la personne a fait sa part. Sans point d'entrée (copie du dépôt), rien ne change. */
  const leadUrl = (document.querySelector('meta[name="lead-endpoint"]') || {}).content, dlForm = $("#dl-form"), qForm = $("#questions");
  let dernierEmail = "";
  if (!leadUrl) document.querySelectorAll(".si-lead").forEach((e) => e.remove());
  let libre = !leadUrl || !stock || !!localStorage.getItem("wrap-kit");
  const verrou = () => { dlForm.hidden = libre; exporter.hidden = !libre; };
  verrou();
  dlForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#dl-erreur"), email = dlForm.email.value.trim(), b = dlForm.querySelector("button[type=submit]");
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { err.textContent = "Cette adresse ne ressemble pas à un e-mail."; dlForm.email.focus(); return; }
    if (!dlForm.consentement.checked) { err.textContent = "Coche la case pour que je puisse garder ton adresse."; dlForm.consentement.focus(); return; }
    err.textContent = ""; b.disabled = true; b.textContent = "Envoi…";
    let r = null, d = {};
    try { r = await fetch(leadUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, consentement: true, site: dlForm.site.value, source: origine(), objet: "telechargement" }) }); d = await r.json().catch(() => ({})); } catch {}
    b.disabled = false; b.textContent = "Télécharger mon wrap";
    if (r && (r.status === 400 || r.status === 429)) { err.textContent = d.erreur || "L'envoi n'a pas abouti."; dlForm.email.focus(); return; }
    if (r && r.ok && d.ok) { localStorage.setItem("wrap-kit", new Date().toISOString()); const kf = $("#kit-form"), ko = $("#kit-ok"); if (kf && ko) { kf.hidden = true; ko.hidden = false; } dernierEmail = email; qForm.hidden = false; compter("wrap-email", { objet: "telechargement" }); }
    libre = true; verrou(); exporter.focus(); compter("wrap-export", { format: fmt }); $("#" + fmt).click();
  });
  document.querySelectorAll("[data-reseau]").forEach((l) => l.addEventListener("click", () => compter("wrap-suivre", { reseau: l.dataset.reseau })));
  /* cinq questions facultatives, montrées juste après un e-mail bien reçu ; elles partent avec cet e-mail et rien d'autre */
  qForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = new FormData(qForm), reponses = {}, etatQ = $("#questions-etat"), b = qForm.querySelector("button[type=submit]");
    for (const k of ["usage", "objectif", "frein", "preference", "libre"]) { const v = String(f.get(k) || "").trim(); if (v) reponses[k] = v.slice(0, 600); }
    if (!Object.keys(reponses).length) { etatQ.textContent = "Choisis au moins une réponse."; return; }
    b.disabled = true; etatQ.textContent = "Envoi…";
    try {
      const r = await fetch(leadUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: dernierEmail, consentement: true, site: "", source: origine(), objet: "questions", reponses }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) throw new Error(d.erreur || "L'envoi n'a pas abouti.");
      const merci = document.createElement("p"); merci.className = "h3"; merci.tabIndex = -1; merci.textContent = "Merci, c'est noté.";
      qForm.replaceChildren(merci); merci.focus(); compter("wrap-questions");
    } catch (x) { etatQ.textContent = x.message; b.disabled = false; }
  });
  $("#partager").addEventListener("click", async () => {
    compter("wrap-partage");
    const url = location.href.split("#")[0], titre = "Mon Wrap Claude 2026";
    try {
      if (navigator.share) {
        let data = { title: titre, text: "Mon année avec Claude, en cartes.", url };
        try { const blob = await carteEnPng(items[idx]); const file = new File([blob], nomCarte(idx), { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [file] })) data = { title: titre, files: [file] }; } catch {}
        await navigator.share(data); etat("Partagé.");
      } else { await navigator.clipboard.writeText(url); etat("Lien de la page copié : colle-le où tu veux."); }
    } catch (e) { if (e && e.name !== "AbortError") { try { await navigator.clipboard.writeText(url); etat("Lien de la page copié."); } catch { etat("Partage impossible ici : copie l'adresse de la page."); } } }
  });

  $("#copier").addEventListener("click", async () => {
    const resume = [`Wrap Claude 2026 (${lib})`, HH ? `${est ? "≈" : ""}${fr(HH, est || !(HH % 1) ? 0 : 1)} h avec Claude${h.tokens_milliards != null ? ` · ${fr(h.tokens_milliards, 1)} Md tokens` : ""}` : "", p.titre ? `${p.titre}, niveau ${p.niveau}/${p.sur || 5}` : "", top.nom ? `Projet n° 1 : ${top.nom}${M[0] ? ` · mois n° 1 : ${M[0].mois}` : ""}` : "", A ? `${A.categories[0].n} projets publiés sur ${A.total}` : "", T ? `« ${T.titre} »` : ""].filter(Boolean).join("\n");
    try { await navigator.clipboard.writeText(resume); $("#copie-etat").textContent = "Résumé copié."; }
    catch { $("#copie-etat").textContent = "Copie impossible dans ce navigateur : fais une capture de la carte."; }
  });

  /* hero : un éventail de trois mini-cartes réelles, comme un teaser */
  $("#fan").innerHTML = ["le temps passé", "ton profil", "le plus gros succès"].map((c) => cards.find((k) => k.cat === c)).filter(Boolean).map((k, j) => `<div class="mini-card ${k.cls.replace("final", "")}" style="--r:${[-9, 2, 11][j]}deg;--x:${[0, 34, 68][j]}%;--k:${j}">${k.body}</div>`).join("");
  /* hero : une story au format Spotify Wrapped à la place du badge rond qui tournait (jugé daté par Opaline le 2026-12-03) ; elle fait défiler de vraies cartes,
     avec la barre segmentée en haut, s'arrête au survol et reste fixe sous mouvement réduit ; les cartes clonées sont inertes, donc hors du clavier et des lecteurs d'écran */
  const story = $("#story");
  if (story) {
    const choix = cards.slice(1).filter((k) => !/<button|class="[^"]*\bterm\b/.test(k.body)).slice(0, 6), DUREE = 2600;
    story.innerHTML = `<span class="story-barres" aria-hidden="true">${choix.map(() => "<i></i>").join("")}</span><span class="story-pile" inert>${choix.map((k) => `<div class="card ${k.cls}">${k.body.replace(/\sid="[^"]*"/g, "")}</div>`).join("")}</span>`;
    story.style.setProperty("--duree", DUREE + "ms");
    const barres = [...story.querySelectorAll(".story-barres i")], pile = [...story.querySelectorAll(".story-pile .card")];
    let n = 0, t = 0;
    const montre = (i) => { n = i; pile.forEach((c, j) => c.classList.toggle("on", j === i)); barres.forEach((b, j) => { b.classList.toggle("vu", j < i); b.classList.remove("on"); }); void barres[i].offsetWidth; barres[i].classList.add("on"); };
    const suite = () => { clearTimeout(t); t = setTimeout(() => { montre((n + 1) % pile.length); suite(); }, DUREE); };
    if (pile.length) {
      montre(0);
      if (reduce) barres.forEach((b) => { b.classList.add("vu"); b.classList.remove("on"); });
      else { suite(); story.addEventListener("mouseenter", () => { clearTimeout(t); story.classList.add("pause"); }); story.addEventListener("mouseleave", () => { story.classList.remove("pause"); montre(n); suite(); }); }
      /* garde : la story se retire dès qu'elle toucherait le titre, les boutons ou la ligne du hero, quelle que soit la taille de l'écran */
      const garde = () => { story.classList.remove("gene"); if (getComputedStyle(story).display === "none") return; const r = story.getBoundingClientRect(); const touche = [...document.querySelectorAll(".hero h1, .hero .row, .hero .mode")].some((e) => { if (!e.getClientRects().length) return false; const q = e.getBoundingClientRect(); return !(q.right + 24 < r.left || q.left - 24 > r.right || q.bottom + 24 < r.top || q.top - 24 > r.bottom); }); story.classList.toggle("gene", touche); };
      garde(); addEventListener("resize", garde); document.fonts && document.fonts.ready.then(garde);
    }
  }
  /* les mots du titre se posent un à un ; les blocs « trois gestes » entrent décalés */
  document.querySelectorAll(".geste-bloc").forEach((b, k) => b.style.setProperty("--k", k));
  /* radar du hero, d'après climatecatastrophepack.com : huit anneaux concentriques, un plein, un pointillé, chacun porte deux ou trois glyphes de danger et tourne à sa propre vitesse, un sens sur deux ; le défilement ajoute sa rotation (variable --sc) et une parallaxe (data-speed). Immobile sous mouvement réduit. */
  const radar = $(".radar");
  if (radar) {
    const G = ["<path d='M14 6v16M6 14h16M8.3 8.3l11.4 11.4M19.7 8.3L8.3 19.7'/>", "<path d='M14 6l9 16H5z'/><path d='M14 12v5'/>", "<circle cx='14' cy='14' r='8'/><path d='M14 9v5l3 2'/>", "<path d='M14 5c-1 5-6 7-6 12a6 6 0 0 0 12 0c0-3-2-5-3-7-1 2-3 3-3-5z'/>", "<circle cx='14' cy='14' r='8'/><circle cx='14' cy='14' r='2.5'/><path d='M14 6v3M14 19v3M6 14h3M19 14h3'/>", "<path d='M8 8h12v12H8z'/><path d='M8 14h12M14 8v12'/>", "<path d='M14 5l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'/>"];
    let k = 0;
    radar.innerHTML = Array.from({ length: 8 }, (_, i) => {
      const r = 150 + i * 110, dash = i % 2 ? " stroke-dasharray='10 12'" : "", op = (0.95 - i * 0.1).toFixed(2), n = 2 + (i % 2), dur = 70 + i * 22;
      const gl = Array.from({ length: n }, (_, m) => { const a = (m / n) * Math.PI * 2 + i * 0.7, x = 1000 + Math.cos(a) * r - 14, y = 1000 + Math.sin(a) * r - 14; return `<g transform='translate(${x.toFixed(1)} ${y.toFixed(1)})'><rect width='28' height='28'/>${G[k++ % G.length]}</g>`; }).join("");
      return `<g class='ring' style='--dur:${dur}s;--dir:${i % 2 ? "reverse" : "normal"}'><circle cx='1000' cy='1000' r='${r}' stroke-width='2'${dash} opacity='${op}'/><g class='hzg' opacity='${Math.max(.35, op)}'>${gl}</g></g>`;
    }).join("");
    if (!reduce) { let t = 0; const sc = () => { if (t) return; t = requestAnimationFrame(() => { document.documentElement.style.setProperty("--sc", scrollY); t = 0; }); }; addEventListener("scroll", sc, { passive: true }); sc(); }
  }
  /* bandeau défilant : les promesses de la page en boucle, glyphes entre les mots, à l'arrêt au survol et sous mouvement réduit */
  const piste = $("#ticker");
  if (piste) {
    const mots = ["tes heures", "tes projets", "ton rythme", "ton année en cartes", "gratuit", "sans compte"];
    const item = mots.map((m, i) => `<span class="tk">${esc(m)}</span><span class="tk-hz"><svg viewBox="0 0 28 28">${["<path d='M14 6l9 16H5z'/>", "<circle cx='14' cy='14' r='8'/><circle cx='14' cy='14' r='2.5'/>", "<path d='M14 6v16M6 14h16'/>"][i % 3]}</svg></span>`).join("");
    piste.innerHTML = item + item;
  }

  /* titres à la manière de butter.video : chaque mot est posé dans un masque et glisse vers le haut à l'apparition, les mots se suivent de 60 ms ; le h1 part tout de suite, les titres de section quand ils entrent dans l'écran. Rien ne bouge sous mouvement réduit. */
  const masque = (h) => { let im = 0; if (h.querySelector(".m")) return; h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i).map((l) => l.trim().split(/\s+/).filter(Boolean).map((w) => `<span class="m"><span class="mi" style="--i:${im++}">${w}</span></span>`).join(" ")).join("<br>"); };
  if (!reduce) {
    document.querySelectorAll("h1.display, .h2").forEach((h) => { if (h.textContent.trim()) masque(h); });
    requestAnimationFrame(() => requestAnimationFrame(() => $("#h1").classList.add("in")));
  }
  /* inclinaison sous la souris, seulement au pointeur fin et sans mouvement réduit */
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    slider.addEventListener("pointermove", (e) => { const c = e.target.closest(".card"); if (!c || drag) return; const r = c.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; c.classList.add("tilt"); c.style.setProperty("--ry", `${(px * 8).toFixed(2)}deg`); c.style.setProperty("--rx", `${(-py * 8).toFixed(2)}deg`); });
    slider.addEventListener("pointerout", (e) => { const c = e.target.closest(".card"); if (!c || c.contains(e.relatedTarget)) return; c.classList.remove("tilt"); c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); });
  }
  $("#pied").textContent = stock ? "Ton wrap est gardé dans ce navigateur seulement (stockage local) et n'est envoyé nulle part." : vitrine ? "Les chiffres affichés ici sont un exemple fictif. Ton wrap, lui, reste dans ton navigateur et n'est envoyé nulle part." : "Les chiffres de cet exemple viennent des transcripts Claude Code et du registre de projets d'Opaline, lus en local. Rien n'est envoyé ni collecté.";
  /* boîte « Créer mon wrap » : prompt d'interview à copier, collage du JSON, mémoire locale uniquement */
  const dlg = $("#creer");
  document.querySelectorAll("[data-ouvrir-creer]").forEach((b) => b.addEventListener("click", () => { compter("wrap-cta"); dlg.showModal(); }));
  $("#json").addEventListener("input", () => compter("wrap-debut", { chemin: "collage" }), { once: true });
  $("#creer-fermer").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  /* boîte « Crée ton wrap » : deux onglets (prompt ou export), des ⓘ qui déplient le détail, une zone qui accepte le fichier glissé */
  const onglets = [...dlg.querySelectorAll('[role="tab"]')];
  const choisirOnglet = (o) => onglets.forEach((x) => { const on = x === o; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; });
  onglets.forEach((o, i) => { o.addEventListener("click", () => choisirOnglet(o)); o.addEventListener("keydown", (e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); const n = onglets[(i + d + onglets.length) % onglets.length]; choisirOnglet(n); n.focus(); }); });
  dlg.querySelectorAll(".wd-info").forEach((b) => b.addEventListener("click", () => { const t = $("#" + b.getAttribute("aria-controls")), ouvert = b.getAttribute("aria-expanded") === "true"; b.setAttribute("aria-expanded", !ouvert); t.hidden = ouvert; }));
  const depot = $("#depot");
  ["dragenter", "dragover"].forEach((t) => depot.addEventListener(t, (e) => { e.preventDefault(); depot.classList.add("survol"); }));
  ["dragleave", "drop"].forEach((t) => depot.addEventListener(t, () => depot.classList.remove("survol")));
  depot.addEventListener("drop", (e) => { e.preventDefault(); const f = e.dataTransfer && e.dataTransfer.files[0]; if (!f) return; const dt = new DataTransfer(); dt.items.add(f); const inp = $("#fichier-export"); inp.files = dt.files; inp.dispatchEvent(new Event("change")); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  /* recommencer : une action destructrice demande confirmation (« Supprimer les données ? »), le focus revient au bouton d'origine si on garde */
  const confirme = $("#confirme");
  const demanderSuppression = () => { confirme.returnValue = "non"; confirme.showModal(); confirme.querySelector(".btn.outline").focus(); };
  confirme.addEventListener("close", () => { if (confirme.returnValue === "oui") { localStorage.removeItem(CLE); location.hash = "#debut"; location.reload(); } });
  confirme.addEventListener("click", (e) => { if (e.target === confirme) confirme.close("non"); });
  ["#effacer", "#recommencer"].forEach((s) => { const b = $(s); if (b) b.addEventListener("click", demanderSuppression); });
  let promptTexte = null;
  const chargerPrompt = async () => promptTexte || (promptTexte = await (await fetch("prompt-wrap.md")).text());
  $("#copier-interview").addEventListener("click", async () => {
    compter("wrap-debut", { chemin: "prompt" });
    const b = $("#copier-interview"), e = $("#etat-interview");
    try { await navigator.clipboard.writeText(await chargerPrompt()); e.textContent = "Copié. À toi de le coller dans Claude."; b.classList.add("fait"); }
    catch { e.textContent = "La copie a été refusée : ouvre prompt-wrap.md dans un nouvel onglet et copie son contenu."; }
  });
  /* Import d'un export claude.ai (Réglages → Confidentialité → Exporter les données) : conversations.json, seul ou dans le zip reçu par e-mail, lu et mesuré dans le navigateur. C'est le chemin mesuré de celles et ceux qui n'ont pas Claude Code : app, site, mobile, Claude dans Chrome. Rien ne part : le fichier est lu en mémoire, le bloc produit va dans le stockage local. */
  const extraireDuZip = async (file, nom) => {
    const buf = new Uint8Array(await file.arrayBuffer()), dv = new DataView(buf.buffer), td = new TextDecoder();
    let e = buf.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error("ce zip est illisible");
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
    for (let i = 0; i < n; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error("ce zip est illisible");
      const methode = dv.getUint16(p + 10, true), taille = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const fn = td.decode(buf.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + xl + cl;
      if (!fn.endsWith(nom)) continue;
      const debut = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true), data = buf.subarray(debut, debut + taille);
      if (methode === 0) return td.decode(data);
      if (methode !== 8 || typeof DecompressionStream === "undefined") throw new Error("ce navigateur ne sait pas décompresser le zip : dézippe-le et importe conversations.json");
      return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
    }
    throw new Error(`${nom} est absent de ce zip`);
  };
  const mesurerExport = (conv) => {
    const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"], JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
    const msgs = [];
    conv.forEach((c, ci) => (c.chat_messages || c.messages || []).forEach((m) => { const t = new Date(m.created_at || m.timestamp || 0); if (!isNaN(t)) msgs.push({ t, ci, humain: (m.sender || m.role) === "human" || (m.sender || m.role) === "user", texte: m.text || (Array.isArray(m.content) ? m.content.map((x) => x.text || "").join(" ") : "") }); }));
    if (!msgs.length) throw new Error("aucun message daté dans ce fichier");
    const annees = {}; msgs.forEach((m) => { annees[m.t.getFullYear()] = (annees[m.t.getFullYear()] || 0) + 1; });
    const annee = +Object.keys(annees).sort((a, b) => annees[b] - annees[a] || b - a)[0];
    const M = msgs.filter((m) => m.t.getFullYear() === annee).sort((a, b) => a.t - b.t);
    /* segments actifs : la pause de plus de 10 minutes coupe, toutes conversations confondues */
    const PAUSE = 600e3, seg = []; let a = M[0].t, prev = M[0].t;
    for (const m of M.slice(1)) { if (m.t - prev > PAUSE) { seg.push([a, prev]); a = m.t; } prev = m.t; }
    seg.push([a, prev]);
    const parJour = {}, parHeure = Array(24).fill(0), parDow = Array(7).fill(0), parMois = {}, parConv = {}, cle = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    let total = 0;
    for (const [d0, d1] of seg) {
      const h = Math.max(5 / 60, (d1 - d0) / 36e5); total += h;
      parJour[cle(d0)] = (parJour[cle(d0)] || 0) + h; parHeure[d0.getHours()] += h; parDow[d0.getDay()] += h; parMois[cle(d0).slice(0, 7)] = (parMois[cle(d0).slice(0, 7)] || 0) + h;
    }
    M.forEach((m) => { if (m.humain) { parJour[cle(m.t)] = parJour[cle(m.t)] || 0; } });
    /* par conversation : le temps de ses segments, attribué à la conversation du premier message du segment */
    M.forEach((m) => { parConv[m.ci] = parConv[m.ci] || { n: 0, jours: new Set() }; parConv[m.ci].n++; parConv[m.ci].jours.add(cle(m.t)); });
    const jours = Object.keys(parJour).sort(), joursMois = {}; jours.forEach((j) => { joursMois[j.slice(0, 7)] = (joursMois[j.slice(0, 7)] || 0) + 1; });
    let best = 1, cur = 1; for (let i = 1; i < jours.length; i++) { cur = (new Date(jours[i]) - new Date(jours[i - 1])) / 864e5 === 1 ? cur + 1 : 1; best = Math.max(best, cur); }
    const fmt = (iso) => `${+iso.slice(8, 10)} ${MOIS[+iso.slice(5, 7) - 1]}`, r1 = (x) => Math.round(x * 10) / 10;
    const jourPic = jours.reduce((m, j) => parJour[j] > (parJour[m] || 0) ? j : m, jours[0]), heurePic = parHeure.indexOf(Math.max(...parHeure)), dow = parDow.indexOf(Math.max(...parDow));
    const longue = seg.reduce((m, s) => s[1] - s[0] > m[1] - m[0] ? s : m, seg[0]), duree = (longue[1] - longue[0]) / 36e5;
    const premier = M.find((m) => m.humain && m.texte.trim());
    const top = Object.entries(parConv).sort((x, y) => y[1].n - x[1].n).slice(0, 5).map(([ci, v]) => ({ nom: (conv[ci].name || "(sans titre)").slice(0, 60), role: "ta conversation", heures: r1(v.n * total / M.length), jours: v.jours.size }));
    const h = Math.round(total);
    return {
      source: "export claude.ai",
      periode: { du: jours[0], au: jours[jours.length - 1], libelle: `${fmt(jours[0])} → ${fmt(jours[jours.length - 1])} ${annee}` },
      limite_generale: "Mesuré dans ton navigateur sur ton export claude.ai : les dates de tes messages, rien d'autre. Les heures comptent le temps entre deux messages d'une même séance, les pauses de plus de dix minutes retirées, donc elles ne voient pas ce que tu lis sans écrire.",
      heures: { total: r1(total), jours_actifs: jours.length, conversations: conv.length, messages: M.filter((m) => m.humain).length, methode: "Temps entre tes messages, séances coupées par les pauses de plus de dix minutes, toutes conversations confondues.", limite: "Une séance d'un seul message compte cinq minutes." },
      projets: { top5: top, limite: "Classement par conversation, d'après le nombre de messages ; les heures sont réparties au prorata." },
      mois: { classement: Object.entries(parMois).sort((x, y) => y[1] - x[1]).map(([m, v], i) => ({ rang: i + 1, mois: `${MOIS[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`, heures: r1(v), jours: joursMois[m] })), limite: "Heures mesurées par mois d'après les dates des messages." },
      rythme: { jour_semaine: JOURS[dow], heure_pic: { heure: `${heurePic} h`, note: `avec ${fr(parHeure[heurePic], 1)} h cumulées` }, jour_pic: { date: fmt(jourPic), heures: r1(parJour[jourPic]) }, plus_longue: { duree: duree >= 1 ? `${r1(duree)} h` : `${Math.round(duree * 60)} min`, quand: `le ${fmt(cle(longue[0]))}` }, serie: { jours: best, sur_jours_actifs: jours.length }, limite: "Heures locales de ton appareil." },
      calendrier: { n: jours.length, serie_max: best, jours_actifs: jours },
      premier_prompt: premier ? { date: `${fmt(cle(premier.t))} ${annee}`, texte: premier.texte.trim().split("\n")[0].slice(0, 160) } : undefined,
      quiz: { choix: [Math.round(h / 2), h, h * 2], bonne: h, bravo: "Dans le mille.", rate: `Raté : ${h} h.` }
    };
  };
  const fichier = $("#fichier-export"), etatExport = $("#etat-export");
  if (fichier) {
    $("#btn-export").addEventListener("click", () => fichier.click());
    fichier.addEventListener("change", async () => {
      const f = fichier.files && fichier.files[0]; if (!f) return;
      compter("wrap-debut", { chemin: "import" });
      etatExport.textContent = "Lecture en cours, dans ton navigateur…";
      try {
        const texte = /\.zip$/i.test(f.name) || f.type === "application/zip" ? await extraireDuZip(f, "conversations.json") : await f.text();
        const conv = JSON.parse(texte); if (!Array.isArray(conv)) throw new Error("ce fichier n'est pas une liste de conversations");
        const d = mesurerExport(conv); Object.keys(d).forEach((k) => d[k] === undefined && delete d[k]);
        localStorage.setItem(CLE, JSON.stringify(d)); sessionStorage.setItem("wrap-neuf", "import"); location.hash = "#debut"; location.reload();
      } catch (x) { etatExport.textContent = `Import impossible : ${x.message}.`; fichier.value = ""; }
    });
  }

  /* lead magnet : le kit contre un e-mail, avec consentement explicite ; la page parle à une fonction serveur (meta lead-endpoint) qui l'envoie à Brevo, la clé ne descend jamais dans le navigateur. Sans point d'entrée configuré, le kit se télécharge directement. */
  const kitForm = $("#kit-form"), kitOk = $("#kit-ok"), endpoint = leadUrl;
  if (kitForm) {
    if (!endpoint) { kitForm.hidden = true; kitOk.hidden = false; }
    if (localStorage.getItem("wrap-kit")) { kitForm.hidden = true; kitOk.hidden = false; }
    kitForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const err = $("#kit-erreur"), email = kitForm.email.value.trim(), ok = kitForm.consentement.checked, b = kitForm.querySelector("button[type=submit]");
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { err.textContent = "Cette adresse ne ressemble pas à un e-mail."; kitForm.email.focus(); return; }
      if (!ok) { err.textContent = "Coche la case pour que je puisse garder ton adresse."; kitForm.consentement.focus(); return; }
      err.textContent = ""; b.disabled = true; b.textContent = "Envoi…";
      try {
        const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, nom: kitForm.nom.value.trim(), consentement: true, site: kitForm.site.value, source: origine(), objet: "kit" }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.ok) throw new Error(d.erreur || "L'envoi n'a pas abouti.");
        localStorage.setItem("wrap-kit", new Date().toISOString()); compter("wrap-email", { objet: "kit" });
        kitForm.hidden = true; kitOk.hidden = false; kitOk.focus();
      } catch (x) { err.textContent = `${x.message} Tu peux aussi prendre le kit directement : `; const a = document.createElement("a"); a.href = "https://github.com/antidoteforai-netizen/claude-wrapped2026/archive/refs/heads/main.zip"; a.textContent = "télécharger le zip"; err.appendChild(a); b.disabled = false; b.textContent = "Recevoir le kit"; }
    });
  }
  $("#coller").addEventListener("submit", (e) => {
    e.preventDefault();
    const zone = $("#json"), err = $("#erreur-json");
    let d; const brut = zone.value.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    if (!brut) { if (!$("#panneau-prompt").hidden) { err.textContent = "Colle d'abord la réponse de Claude."; zone.focus(); } else { $("#etat-export").textContent = "Choisis ton fichier : ton wrap s'affiche tout seul."; $("#btn-export").focus(); } return; }
    try { d = JSON.parse(brut); } catch (x) { err.textContent = `Ce n'est pas encore du JSON valide (${x.message}). Copie tout le bloc rendu par Claude, accolades comprises.`; zone.focus(); return; }
    if (!d || typeof d !== "object" || !d.periode) { err.textContent = "Il manque au moins la période (periode.libelle). Redemande à Claude de rendre le bloc complet."; zone.focus(); return; }
    localStorage.setItem(CLE, JSON.stringify(d)); sessionStorage.setItem("wrap-neuf", "collage");
    location.hash = "#debut"; location.reload();
  });
  /* sources et limites repliées : la page montre le chiffre, le détail reste à portée */
  document.querySelectorAll("p.note[id^=note-]").forEach((n) => { const d = document.createElement("details"); d.className = "note reveal"; d.innerHTML = `<summary>Source et limite</summary><div>${n.innerHTML}</div>`; n.replaceWith(d); });
  /* sections masquées faute de données : un prompt à copier par section, pour la compléter dans Claude et recoller le bloc */
  const ids = manques.filter((id) => MANQUES[id]);
  if (ids.length && !vitrine) {
    $("#manques-liste").innerHTML = ids.map((id) => `<li><span>${esc(MANQUES[id][0])}</span>${copyBtn(promptManque(id), MANQUES[id][0], "Copier le prompt qui complète", "sm")}</li>`).join("");
    /* après un import d'export claude.ai : un seul prompt, qui emporte le bloc mesuré et demande à Claude de compléter le reste, pour recoller un bloc entier */
    if (D.source === "export claude.ai") {
      const tout = `Voici mon « Wrap Claude 2026 » mesuré dans mon navigateur à partir de mon export claude.ai (bloc JSON ci-dessous). Les sections ${ids.map((id) => `« ${MANQUES[id][0]} »`).join(", ")} manquent. Complète-les à partir de ce que tu sais de moi et de nos échanges, sans inventer de chiffre : ce que tu estimes, écris-le comme une estimation dans un champ « limite », et ce que tu ne sais pas, omets-le. Garde intactes les sections déjà mesurées. Rends-moi UN SEUL bloc JSON complet, au même schéma (clés manquantes : ${ids.map((id) => MANQUES[id][1]).join(" ; ")}).\n\n${JSON.stringify(D, null, 1)}`;
      $("#manques-liste").insertAdjacentHTML("beforebegin", `<div class="complet">${copyBtn(tout, "Tout compléter", "Copier mon bloc mesuré avec la demande de complément")}</div>`);
      $("#manques .note").textContent = "Ton export a donné les heures, les mois, le rythme et la première demande. Pour le reste, copie le prompt ci-dessous, colle-le dans Claude, puis colle le bloc complet qu'il te rend dans « Créer mon wrap ». Ou, section par section, avec les prompts de la liste.";
    }
    $("#manques").hidden = false;
  }

  /* l'univers change au défilement (chandebootcamp.com) : la couleur de toute la page suit la section qui occupe le centre de l'écran, pastels jaune, bleu et vert, nuit pour l'écran des cartes ; la transition est portée par le CSS, coupée sous mouvement réduit */
  const fonds = { apropos: "#F4F3EB", debut: "#F4F3EB", manifeste: "#F4F3EB", comment: "#DCD2FF", engagement: "#68F12B", heures: "#F4F3EB", profil: "#E9E2C8", projets: "#DCD2FF", mois: "#245535", aboutis: "#FCDC6B", outils: "#FFC2DC", connexions: "#8088F8", rythme: "#68F12B", titre: "#245535", conclusion: "#F4F3EB", cartes: "#151D2B", manques: "#E9E2C8", "creer-mon-wrap": "#8088F8", kit: "#FCDC6B", faq: "#FFC2DC" };
  const ioFond = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) document.documentElement.style.setProperty("--fond", fonds[e.target.id] || "#FFFFFF"); }), { rootMargin: "-45% 0px -45% 0px" });
  document.querySelectorAll("main > section[id]").forEach((s) => ioFond.observe(s));

  /* surprises de défilement (chandebootcamp.com) : une bande de cercles qui défile sous le bandeau, et un sticker qui flotte dans le profil avec sa parallaxe */
  const tick = document.querySelector(".ticker");
  if (tick) { const r = document.createElement("div"); r.className = "ronds"; r.setAttribute("aria-hidden", "true"); r.innerHTML = `<div class="ronds-piste">${"<i></i>".repeat(28)}</div>`; tick.insertAdjacentElement("afterend", r); }
  const prof = $("#profil");
  if (prof && !reduce) { const f = document.createElement("img"); f.className = "flotte"; f.src = "img/geste-1.jpg"; f.alt = ""; f.width = 180; f.height = 180; f.loading = "lazy"; f.dataset.speed = "-.18"; prof.appendChild(f); }
  /* pastille qui suit le curseur sur le slider (helloakriti.com) : elle dit le geste possible, « glisser », et rattrape la souris avec un léger retard ; seulement au pointeur fin et sans mouvement réduit, le curseur natif revient partout ailleurs */
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const cur = document.createElement("div"); cur.className = "curseur"; cur.setAttribute("aria-hidden", "true"); cur.textContent = "glisser ↔"; document.body.appendChild(cur);
    let x = 0, y = 0, tx = 0, ty = 0, rafC = 0;
    const suit = () => { x += (tx - x) * 0.2; y += (ty - y) * 0.2; cur.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`; rafC = Math.abs(tx - x) + Math.abs(ty - y) > 0.4 ? requestAnimationFrame(suit) : 0; };
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; const dedans = !!(e.target.closest && e.target.closest("#slider")); if (dedans && !cur.classList.contains("on")) { x = tx; y = ty; } cur.classList.toggle("on", dedans); document.body.classList.toggle("curseur-on", dedans); if (!rafC) rafC = requestAnimationFrame(suit); }, { passive: true });
  }
  /* le texte se remplit mot à mot au défilement (butter.video) : chaque mot part pâle et prend sa couleur quand le paragraphe traverse l'écran ; rien sous mouvement réduit */
  if (!reduce) {
    const aRemplir = [...document.querySelectorAll(".manifeste-txt")];
    aRemplir.forEach((el) => {
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), noeuds = []; while (tw.nextNode()) noeuds.push(tw.currentNode);
      noeuds.forEach((n) => { const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach((m) => { if (!m) return; if (/^\s+$/.test(m)) f.appendChild(document.createTextNode(m)); else { const w = document.createElement("span"); w.className = "wf"; w.textContent = m; f.appendChild(w); } }); n.replaceWith(f); });
      el.classList.add("remplit");
    });
    let rafR = 0;
    const remplir = () => { rafR = 0; const vh = innerHeight; aRemplir.forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; const p = Math.min(1, Math.max(0, (vh * 0.88 - r.top) / (vh * 0.5 + r.height * 0.5))); const mots = el.querySelectorAll(".wf"); const k = Math.round(p * mots.length); mots.forEach((w, i) => w.classList.toggle("on", i < k)); }); };
    addEventListener("scroll", () => { if (!rafR) rafR = requestAnimationFrame(remplir); }, { passive: true }); remplir();
  }
  /* superposition des sections (localstudio.fr) : chaque section colle quand son bas touche le bas de l'écran (top négatif pour les sections plus hautes que l'écran), la suivante passe dessus ; celle qui se fait recouvrir recule et s'assombrit, sauf sous mouvement réduit */
  const piles = [...document.querySelectorAll("main > section")];
  const cale = () => piles.forEach((s, i) => { s.style.zIndex = String(2 + i); if (i) s.style.top = `${Math.min(0, innerHeight - s.offsetHeight)}px`; });
  cale(); addEventListener("resize", cale); addEventListener("load", cale); setTimeout(cale, 1200);
  /* liens internes (logo, « Revoir depuis le début », « Voir un exemple », la story) : une section collante déjà collée en haut de l'écran passe pour visible,
     si bien que le navigateur ne défile pas ; on lit sa vraie place en coupant l'empilement le temps d'une mesure, puis on y va et on y pose le focus */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = decodeURIComponent(a.getAttribute("href").slice(1)), cible = id && document.getElementById(id); if (!cible) return;
    e.preventDefault();
    const main = document.querySelector("main"); main.classList.add("sans-pile");
    const y = id === "debut" ? 0 : Math.max(0, cible.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(cible).scrollMarginTop) || 0));
    main.classList.remove("sans-pile");
    scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    history.pushState(null, "", "#" + id);
    if (!cible.hasAttribute("tabindex")) cible.setAttribute("tabindex", "-1");
    cible.focus({ preventScroll: true });
  });
  /* une section qui grandit après coup (formulaire de téléchargement, cinq questions, carte qui s'ouvre) doit recaler son top, sinon son bas reste caché sous la suivante */
  if ("ResizeObserver" in window) { let rafC = 0; const ro = new ResizeObserver(() => { if (!rafC) rafC = requestAnimationFrame(() => { rafC = 0; cale(); }); }); piles.forEach((s) => ro.observe(s)); }
  if (!reduce) {
    let rafP = 0;
    const recule = () => { rafP = 0; const vh = innerHeight, vis = piles.filter((s) => s.offsetParent); vis.forEach((s, i) => { if (s.classList.contains("hero")) return; const n = vis[i + 1]; const p = n ? Math.min(1, Math.max(0, 1 - n.getBoundingClientRect().top / vh)) : 0; s.style.transform = ""; s.style.filter = p > 0.001 ? `brightness(${(1 - 0.3 * p).toFixed(3)})` : ""; }); };
    addEventListener("scroll", () => { if (!rafP) rafP = requestAnimationFrame(recule); }, { passive: true }); recule();
  }
  /* le bandeau prend la couleur de la section qu'il recouvre (open.spotify.com/wrapped, air.inc) : il lit la section collée sous lui, reprend son fond, assombri du même
     voile quand elle recule, si bien qu'aucune bande crème ne coupe l'écran ; l'encre passe en crème sur les fonds sombres (luminance sous 0,18) */
  const nav = document.querySelector(".nav");
  const lum = (r, g, b) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
  let rafN = 0, derniere = "";
  const teinte = () => {
    rafN = 0; const y = nav.offsetHeight / 2;
    const s = piles.filter((p) => p.offsetParent).reverse().find((p) => { const r = p.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    const hex = (s && fonds[s.id]) || "#F4F3EB"; nav.classList.toggle("vif", hex === "#68F12B");
    const c = parseInt(hex.slice(1), 16), k =s ? parseFloat((s.style.filter.match(/brightness\(([\d.]+)\)/) || [0, 1])[1]) : 1;
    const teint = (f) => [c >> 16, (c >> 8) & 255, c & 255].map((v) => Math.round(v * f)), lisible = (l) => Math.max(0.95 / (l + 0.05), (l + 0.05) / 0.0575) >= 4.5;
    let rgb = teint(k); if (!lisible(lum(...rgb))) rgb = teint(1); /* un fond moyen assombri (pervenche, lilas) ne laisse 4,5:1 à aucune encre : on garde alors sa couleur pleine */
    const val = `rgb(${rgb.join(" ")})`;
    if (val === derniere) return; derniere = val;
    nav.style.setProperty("--nav-bg", val); nav.classList.toggle("sombre", lum(...rgb) < 0.184);
  };
  addEventListener("scroll", () => { if (!rafN) rafN = requestAnimationFrame(teinte); }, { passive: true }); addEventListener("resize", teinte); teinte();
  /* un seul bouton plein par écran : celui du bandeau attend que celui du hero soit passé sous lui ; on compare au défilement, parce que le hero reste collé
     sous les sections qui le recouvrent et qu'un IntersectionObserver le croirait toujours visible */
  const ctaHero = document.querySelector(".hero .row .btn.vitrine-only");
  if (ctaHero && ctaHero.offsetParent) {
    let seuil = 0; const mesure = () => { const m = document.querySelector("main"); m.classList.add("sans-pile"); seuil = ctaHero.getBoundingClientRect().bottom + scrollY - nav.offsetHeight; m.classList.remove("sans-pile"); bascule(); };
    /* il s'efface aussi quand un autre bouton plein est vraiment visible (pas seulement présent sous une section qui le recouvre) */
    const pleins = [...document.querySelectorAll("main .btn:not(.outline)")];
    const autrePlein = () => pleins.some((b) => { if (!b.offsetParent) return false; const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (y < nav.offsetHeight || y > innerHeight) return false; const t = document.elementFromPoint(x, y); return !!t && (t === b || b.contains(t)); });
    let rafB = 0; const bascule = () => { rafB = 0; nav.classList.toggle("cta-cache", scrollY < seuil || autrePlein()); };
    addEventListener("scroll", () => { if (!rafB) rafB = requestAnimationFrame(bascule); }, { passive: true }); addEventListener("resize", mesure); mesure();
  }
  /* les carrés du hero sont placés en pourcentages : sur un écran étroit, certains tombaient sur le titre, un bouton ou la ligne du bas ; on cache ceux qui touchent un texte, page en haut */
  const carres = [...document.querySelectorAll(".hero .pixels i")];
  const degage = () => {
    if (scrollY > 40) return;
    const zones = [...document.querySelectorAll(".hero h1, .hero .row > :not([hidden]), .hero .mode, .story")].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
    carres.forEach((c) => { c.style.visibility = ""; const r = c.getBoundingClientRect(); if (zones.some((z) => r.right > z.left - 10 && r.left < z.right + 10 && r.bottom > z.top - 10 && r.top < z.bottom + 10)) c.style.visibility = "hidden"; });
  };
  if (carres.length) { degage(); addEventListener("resize", degage); document.fonts && document.fonts.ready.then(degage); }
  /* « Recommencer l'expérience » (demande d'Opaline, 2026-12-03) : tout ce qui s'est révélé au défilement repart de zéro (titres, pastilles, chiffres qui comptent,
     mots du manifeste), la page revient en haut d'un coup et le titre du hero rejoue son entrée ; rien n'est effacé, le wrap gardé reste là */
  const rejouer = $("#rejouer");
  if (rejouer) rejouer.addEventListener("click", () => {
    document.querySelectorAll(".reveal.in").forEach((el) => el.classList.remove("in"));
    document.querySelectorAll(".remplit .wf.on").forEach((w) => w.classList.remove("on"));
    const h1 = $("#h1"); if (h1 && !reduce) h1.classList.remove("in");
    history.replaceState(null, "", location.pathname + location.search);
    scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (h1) { h1.classList.add("in"); if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
      observe();
    }));
  });
  observe(); parallax(); paint();
}).catch((err) => {
  console.error(err);
  const manque = location.protocol === "file:" ? "data.json ne se charge pas en ouvrant le fichier directement : lance la page avec le serveur local." : `Une erreur empêche l'affichage des données : ${err.message}`;
  $("main").insertAdjacentHTML("afterbegin", `<p class="wrap note" style="padding-top:8rem">${esc(manque)}</p>`);
});
