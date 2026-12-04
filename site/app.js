"use strict";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
/* la langue de la page (i18n.js, chargé avant) : $t traduit une phrase française par sa clé, comme le useT du portfolio ; sans i18n.js, tout reste en français */
const I18N = window.I18N || { LANG: "fr", tables: {}, $t: (s, v) => (v ? String(s).replace(/\{(\w+)\}/g, (_, k) => (v[k] == null ? "" : String(v[k]))) : s) };
const { $t } = I18N, EN = I18N.LANG === "en";
/* les toasts et les sons (retours.js, chargé juste avant) : les messages d'état passagers partent dans un toast, les erreurs à corriger restent en ligne */
/* « Ret » et pas « R », qui désigne le rythme dans le rendu */
const Ret = window.Retours || { toast: () => 0, fermer() {}, son() {}, celebrer() {} };
/* « fr » formate un nombre à la manière de la langue de la page (1 234,5 ou 1,234.5) */
const fr = (n, d = 0) => new Intl.NumberFormat(EN ? "en-US" : "fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
/* une heure écrite en texte (« 21 h », « 9 h 30 », « 9 pm », « 9:30 am ») devient un nombre de 0 à 23 */
const heureNum = (s) => { const m = String(s == null ? "" : s).trim().match(/^(\d{1,2})(?:\s*[:h]\s*(\d{2}))?\s*(?:h\s*)?(a\.?m\.?|p\.?m\.?)?/i); if (!m) return NaN; let h = +m[1]; const ap = (m[3] || "").toLowerCase().replace(/\./g, ""); if (ap === "pm" && h < 12) h += 12; if (ap === "am" && h === 12) h = 0; return h; };
/* l'étiquette d'une heure ronde sur les barres du rythme : « 18 h », ou « 6 pm » en anglais */
const etiquetteHeure = (h) => (EN ? `${h % 12 || 12} ${h < 12 ? "am" : "pm"}` : `${h} h`);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const md = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
/* les liens externes s'ouvrent dans un nouvel onglet, avec la petite flèche de « Voir mon portfolio » et « (nouvel onglet) » pour les lecteurs d'écran ;
   le logo (#debut) et les liens mailto restent dans la page. Repassé après le rendu, pour les liens écrits par app.js (conseils, doc) */
const FLECHE_EXTERNE = `<svg class="ico-externe" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13.5 4.5h6v6M19.5 4.5l-8.5 8.5"/><path d="M17.5 13.5v4.5a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V8A1.5 1.5 0 0 1 6 6.5h4.5"/></svg>`;
const marquerExternes = (racine = document) => racine.querySelectorAll('a[href^="http"]').forEach((a) => {
  if (a.dataset.externe || a.closest("[inert]")) return;
  a.dataset.externe = "1"; a.target = "_blank"; a.rel = "noopener";
  const nomA = a.getAttribute("aria-label"), dit = /nouvel onglet|new tab/i;
  if (nomA) { if (!dit.test(nomA)) a.setAttribute("aria-label", `${nomA} ${$t("(nouvel onglet)")}`); }
  else if (![...a.querySelectorAll(".sr-only")].some((x) => dit.test(x.textContent))) a.insertAdjacentHTML("beforeend", `<span class="sr-only"> ${esc($t("(nouvel onglet)"))}</span>`);
  /* les pastilles des réseaux (pied de page, partage, « On reste en contact ? ») gardent leur seul logo : « (nouvel onglet) » reste dans leur nom pour les lecteurs d'écran */
  if (!a.querySelector(".ico-externe") && !a.closest(".foot-contact, .partage-reseaux, .suite-liens")) { const ref = a.querySelector(".sr-only, .foot-vignette"); if (ref) ref.insertAdjacentHTML("beforebegin", FLECHE_EXTERNE); else a.insertAdjacentHTML("beforeend", FLECHE_EXTERNE); }
});
marquerExternes();
/* le bouton qui copie l'adresse du pied de page : l'icône devient une coche avec un petit pop, un toast le dit (et le son, s'ils jouent), puis tout revient
   au bout de deux secondes ; si le navigateur refuse, l'adresse est sélectionnée pour un copier au clavier */
document.querySelectorAll("[data-copier]").forEach((b) => {
  let retour = 0;
  b.addEventListener("click", async () => {
    const texte = b.dataset.copier;
    try {
      await navigator.clipboard.writeText(texte);
      clearTimeout(retour); b.classList.remove("copie-ok"); void b.offsetWidth; b.classList.add("copie-ok");
      Ret.toast({ texte: $t("Adresse copiée !"), son: "copie" });
      retour = setTimeout(() => b.classList.remove("copie-ok"), 2000);
    } catch {
      const cible = b.querySelector(".foot-adresse") || b; const sel = getSelection(); sel.removeAllRanges(); const r = document.createRange(); r.selectNodeContents(cible); sel.addRange(r);
      Ret.toast({ texte: $t("Ton navigateur a bloqué la copie, alors l'adresse est sélectionnée : copie-la avec ton clavier."), etat: "erreur" });
    }
  });
});

/* Mesure d'audience : Umami sans cookie, chargé seulement sur opaline.design (ni en local, ni dans les copies du dépôt),
   six étapes comptées (bouton, début, Wrapped généré, export, partage, e-mail) et jamais une donnée du wrap. Les UTM du lien d'arrivée suivent l'e-mail jusque dans Brevo. */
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
/* la section « C'est dans ta boîte mail ! » : seulement au rechargement qui suit un e-mail que le serveur a dit parti (drapeau posé par l'écran de l'e-mail), une seule fois */
/* le drapeau de « C'est dans ta boîte mail ! » : « 1 » après un e-mail parti, « doi » quand l'envoi a aussi lancé le double opt-in des ressources */
const drapeauBoite = (() => { try { const v = sessionStorage.getItem("wrap-boite"); sessionStorage.removeItem("wrap-boite"); return v === "1" || v === "doi" ? v : ""; } catch { return ""; } })();
const boiteNeuve = !!drapeauBoite;

/* Illustrations SVG dessinées ici : trait de 2,4 à l'encre, jaune pour l'accent (le CSS les repasse en blanc dans leur carré bleu) */
const ink = "#151D2B", clay = "#FFE068";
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
/* Emblèmes des sept familles, dessinés ici aux couleurs de la page (bleu, jaune, encre, papier, ciel) : un par famille, pour l'image du profil et les pastilles de #monter */
const PAP = "#F7F5F2", BLEU = "#4A5EF2", CIEL = "#D4DBFF";
const E = (corps) => `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false"><rect x="6" y="6" width="188" height="188" rx="48" fill="${BLEU}"/>${corps}</svg>`;
const dents = (cx, cy, r, n, w, h, fill) => Array.from({ length: n }, (_, i) => `<rect x="${cx - w / 2}" y="${cy - r - h + 4}" width="${w}" height="${h}" rx="4" fill="${fill}" transform="rotate(${(360 / n) * i} ${cx} ${cy})"/>`).join("");
const EMBLEMES = {
  /* trois blocs posés l'un sur l'autre, et l'étincelle du chantier qui avance */
  batisseur: E(`<rect x="38" y="128" width="124" height="36" rx="8" fill="${ink}"/><rect x="54" y="90" width="92" height="34" rx="8" fill="${PAP}"/><rect x="74" y="54" width="52" height="32" rx="8" fill="${clay}"/><path d="M152 40l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="${clay}"/><path d="M60 107h24M106 107h24M56 146h30M114 146h30" stroke="${BLEU}" stroke-width="5" stroke-linecap="round"/>`),
  /* une boussole, l'aiguille jaune vers le nord */
  explorateur: E(`<circle cx="100" cy="100" r="64" fill="${PAP}"/><circle cx="100" cy="100" r="50" fill="none" stroke="${CIEL}" stroke-width="5"/><path d="M100 36v14M100 150v14M36 100h14M150 100h14" stroke="${ink}" stroke-width="6" stroke-linecap="round"/><path d="M100 54l14 46h-28z" fill="${clay}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M100 146l14-46h-28z" fill="${ink}"/><circle cx="100" cy="100" r="8" fill="${BLEU}" stroke="${PAP}" stroke-width="3"/>`),
  /* une prise branchée, le câble qui part vers les outils */
  connecte: E(`<path d="M100 136c0 30-46 22-52 44" fill="none" stroke="${ink}" stroke-width="12" stroke-linecap="round"/><rect x="80" y="46" width="12" height="34" rx="6" fill="${PAP}"/><rect x="108" y="46" width="12" height="34" rx="6" fill="${PAP}"/><rect x="62" y="74" width="76" height="66" rx="18" fill="${clay}"/><circle cx="100" cy="107" r="9" fill="${ink}"/><path d="M48 52a26 26 0 0 1 14-16M152 52a26 26 0 0 0-14-16" fill="none" stroke="${PAP}" stroke-width="6" stroke-linecap="round"/>`),
  /* un chef d'orchestre au centre, et les agents qu'il distribue autour */
  orchestrateur: E(`<path d="M100 100L100 44M100 100L153 83M100 100L133 146M100 100L67 146M100 100L47 83" stroke="${ink}" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="44" r="15" fill="${PAP}"/><circle cx="153" cy="83" r="15" fill="${PAP}"/><circle cx="133" cy="146" r="15" fill="${PAP}"/><circle cx="67" cy="146" r="15" fill="${PAP}"/><circle cx="47" cy="83" r="15" fill="${PAP}"/><circle cx="100" cy="100" r="26" fill="${clay}" stroke="${ink}" stroke-width="5"/>`),
  /* le plan sur sa planche, deux étapes cochées et la suivante à faire */
  planificateur: E(`<rect x="50" y="42" width="100" height="126" rx="14" fill="${PAP}"/><rect x="76" y="30" width="48" height="24" rx="8" fill="${ink}"/><rect x="66" y="72" width="20" height="20" rx="5" fill="${clay}"/><path d="M70 82l5 5 8-10" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="66" y="104" width="20" height="20" rx="5" fill="${clay}"/><path d="M70 114l5 5 8-10" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="66" y="136" width="20" height="20" rx="5" fill="none" stroke="${BLEU}" stroke-width="4"/><path d="M96 82h38M96 114h30M96 146h38" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>`),
  /* un engrenage qui tourne tout seul dans sa boucle */
  automatise: E(`<path d="M150 70a58 58 0 1 1-20-24" fill="none" stroke="${clay}" stroke-width="10" stroke-linecap="round"/><path d="M122 30l14 18-22 6" fill="none" stroke="${clay}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>${dents(100, 104, 34, 8, 16, 16, PAP)}<circle cx="100" cy="104" r="34" fill="${PAP}"/><circle cx="100" cy="104" r="13" fill="${ink}"/>`),
  /* deux pistes qui avancent côte à côte et se rejoignent */
  parallele: E(`<rect x="52" y="34" width="36" height="132" rx="18" fill="${PAP}"/><rect x="112" y="34" width="36" height="132" rx="18" fill="${PAP}"/><rect x="58" y="84" width="24" height="76" rx="12" fill="${clay}"/><rect x="118" y="112" width="24" height="48" rx="12" fill="${clay}"/><circle cx="70" cy="72" r="9" fill="${ink}"/><circle cx="130" cy="100" r="9" fill="${ink}"/><path d="M70 176c0-8 60-8 60 0" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>`)
};
/* les cinq niveaux génériques du Wrapped, du premier essai à la maîtrise, chacun avec l'emblème d'une famille : #monter les montre, et la carte du profil y place la personne */
const NIVEAUX = [["explorateur", "Curieux"], ["planificateur", "Apprenti"], ["batisseur", "Bricoleur"], ["orchestrateur", "Chef d'orchestre"], ["automatise", "Maestro"]];
/* coche et croix des familles, en SVG : la famille active, ou pas encore */
const COCHE = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="11"/><path d="M7 12.5l3.2 3.2L17 9"/></svg>`;
/* l'état d'une famille (retour d'Opaline du 2026-12-04, la croix se lisait comme une erreur) : un cercle à moitié plein pour une famille entamée,
   un cercle en pointillés pour une famille pas encore essayée */
const MOITIE = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10.5"/><path d="M12 1.5a10.5 10.5 0 0 0 0 21z"/></svg>`;
const POINTILLES = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10.5"/></svg>`;
const ETATS_FAMILLE = {
  oui: [COCHE, "acquis", "famille acquise, active dans ton profil"],
  partiel: [MOITIE, "en partie", "famille en partie explorée, pas encore active"],
  non: [POINTILLES, "à explorer", "famille à explorer, pas encore essayée"],
};
/* la médaille qui félicite, à côté du niveau */
const MEDAILLE = `<svg class="medaille" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M15 4h8l5 14h-8zM33 4h-8l-5 14h8z" fill="${BLEU}"/><circle cx="24" cy="30" r="14" fill="${clay}" stroke="${ink}" stroke-width="2.5"/><path d="M24 22l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="${ink}"/></svg>`;
/* chargeur « Steps » de loading.dev (licence MIT, © 2026 Jakub Krehel ; mention complète dans styles.css), posé à côté du texte d'état pendant un travail long ; le texte, lui, reste lu par aria-live */
const CHARGEUR = `<svg class="chargeur" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${[1, 7, 13, 19].map((x, i) => `<rect x="${x}" y="9" width="4" height="6" rx="1.25" style="--pas:${i}"/>`).join("")}</svg>`;
const enCours = (el, texte) => { el.innerHTML = `<span class="en-cours">${CHARGEUR}<span>${esc(texte)}</span></span>`; };
/* Un petit écrivain PDF, sans bibliothèque : une page par image JPEG (un XObject Image en /DCTDecode posé en pleine page par son flux de contenu),
   puis la table xref et le trailer. jpegs : tableaux d'octets, tous de largeur lp et de hauteur hp pixels ; wPt × hPt : la taille de page en points. */
const pdfDe = (jpegs, lp, hp, wPt, hPt) => {
  const te = new TextEncoder(), morceaux = [], offsets = [];
  let taille = 0;
  const ecrire = (x) => { const b = typeof x === "string" ? te.encode(x) : x; morceaux.push(b); taille += b.length; };
  const n = jpegs.length, idPage = (i) => 3 + i * 3, total = 2 + n * 3;
  const objet = (id, corps) => { offsets[id] = taille; ecrire(`${id} 0 obj\n`); corps(); ecrire("\nendobj\n"); };
  const f = (v) => (Math.round(v * 100) / 100).toString();
  ecrire("%PDF-1.4\n"); ecrire(new Uint8Array([37, 226, 227, 207, 211, 10]));
  objet(1, () => ecrire("<< /Type /Catalog /Pages 2 0 R >>"));
  objet(2, () => ecrire(`<< /Type /Pages /Kids [${jpegs.map((_, i) => `${idPage(i)} 0 R`).join(" ")}] /Count ${n} >>`));
  jpegs.forEach((j, i) => {
    const pg = idPage(i), contenu = `q ${f(wPt)} 0 0 ${f(hPt)} 0 0 cm /Im${i} Do Q`;
    objet(pg, () => ecrire(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(wPt)} ${f(hPt)}] /Resources << /XObject << /Im${i} ${pg + 2} 0 R >> >> /Contents ${pg + 1} 0 R >>`));
    objet(pg + 1, () => ecrire(`<< /Length ${contenu.length} >>\nstream\n${contenu}\nendstream`));
    objet(pg + 2, () => { ecrire(`<< /Type /XObject /Subtype /Image /Width ${lp} /Height ${hp} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${j.length} >>\nstream\n`); ecrire(j); ecrire("\nendstream"); });
  });
  const xref = taille;
  ecrire(`xref\n0 ${total + 1}\n0000000000 65535 f \n${Array.from({ length: total }, (_, k) => `${String(offsets[k + 1]).padStart(10, "0")} 00000 n \n`).join("")}`);
  ecrire(`trailer\n<< /Size ${total + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(morceaux, { type: "application/pdf" });
};
const MARK = `<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(12 12)" fill="currentColor"><rect x="3" y="-2.2" width="7" height="4.4" rx="2.2"/><rect x="3" y="-2.2" width="7" height="4.4" rx="2.2" transform="rotate(60)"/><rect x="3" y="-2.2" width="7" height="4.4" rx="2.2" transform="rotate(120)"/><rect x="3" y="-2.2" width="7" height="4.4" rx="2.2" transform="rotate(180)"/><rect x="3" y="-2.2" width="7" height="4.4" rx="2.2" transform="rotate(240)"/><rect x="3" y="-2.2" width="7" height="4.4" rx="2.2" transform="rotate(300)"/></g></svg>`;
/* Claude qui parle : la pastille de l'avatar (la marque, décorative) puis la bulle, dont le nom en gras reste le premier mot lu par les lecteurs d'écran */
const bulleClaude = (t, cls = "") => `<p class="blague${cls ? " " + cls : ""}"><span class="blague-avatar" aria-hidden="true">${MARK}</span><span class="blague-bulle"><b>Claude</b> ${esc(t)}</span></p>`;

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

/* au doigt, sans clavier ni survol, un texte dont la copie est refusée se copie par un appui long, si bien que l'aide le dit au lieu de parler du clavier
   (recette des freins du 2026-12-04, navigateurs intégrés et permission refusée) */
const auDoigtSeul = matchMedia("(hover: none) and (pointer: coarse)").matches;
/* le navigateur intégré d'une app (Instagram, Facebook, LinkedIn, TikTok…) et celui de DuckDuckGo, où la copie et le retour depuis l'app Claude calent le plus souvent */
const APP_INTEGREE = /Instagram|FBAN|FBAV|FB_IAB|LinkedInApp|Snapchat|TikTok|musical_ly|BytedanceWebview|Line\/|DuckDuckGo/i.test(navigator.userAgent);
/* Bouton « copier le prompt » : un seul gabarit, un seul écouteur délégué pour toute la page ; la classe plein en fait le bouton principal (fond jaune
   au lieu du contour), et toast remplace le message habituel de la copie */
const copyBtn = (prompt, nom, label = $t("Copier le prompt"), cls = "", toast = "") => prompt ? `<span class="copie"><button class="btn ${/\bplein\b/.test(cls) ? "" : "outline "}copier-prompt ${cls}" type="button" data-prompt="${esc(prompt)}" data-nom="${esc(nom)}" data-label="${esc(label)}"${toast ? ` data-toast="${esc(toast)}"` : ""}><span class="pts" aria-hidden="true"><i></i><i></i><i></i></span><span class="lbl">${label}</span></button><span class="etat" role="status" aria-live="polite"></span></span>` : "";
/* Bouton « copier le prompt » : le balayage traverse la pilule, le libellé se fond en « Copié » puis revient après 1,8 s ; la confirmation reste dans le bouton */
const fondu = (b, texte) => new Promise((res) => { const l = b.querySelector(".lbl"); if (reduce) { l.textContent = texte; return res(); } b.classList.add("fondu"); setTimeout(() => { l.textContent = texte; b.classList.remove("fondu"); res(); }, 350); });
document.addEventListener("click", async (e) => {
  const b = e.target.closest(".copier-prompt");
  if (!b || b.dataset.busy) return;
  const etat = b.nextElementSibling;
  try {
    await navigator.clipboard.writeText(b.dataset.prompt);
    b.dataset.busy = "1"; b.classList.add("balaye"); etat.textContent = "";
    Ret.toast({ texte: b.dataset.toast || $t("Prompt « {nom} » copié : colle-le dans Claude.", { nom: b.dataset.nom }), son: "copie" });
    await fondu(b, $t("Copié"));
    setTimeout(async () => { await fondu(b, b.dataset.label); b.classList.remove("balaye"); delete b.dataset.busy; }, 1800);
  }
  catch {
    Ret.son("erreur");
    etat.textContent = auDoigtSeul ? $t("Ton navigateur a bloqué la copie : garde le doigt appuyé sur le texte ci-dessous, puis Tout sélectionner et Copier.") : $t("Copie refusée par ton navigateur, mais pas de panique : sélectionne le texte ci-dessous et copie-le.");
    /* un second refus ne pose pas un second exemplaire du prompt */
    if (!(etat.nextElementSibling && etat.nextElementSibling.matches("textarea[readonly]"))) etat.insertAdjacentHTML("afterend", `<textarea readonly rows="6">${esc(b.dataset.prompt)}</textarea>`);
  }
});

/* Ce que fait un outil, en huit mots au plus : le champ desc du bloc d'abord, sinon ce petit dictionnaire des outils connus, sinon rien */
const DESC = {
  bash: "lance des commandes dans ton terminal", read: "lit un fichier de ton projet", edit: "modifie un fichier existant", multiedit: "modifie plusieurs passages d'un fichier",
  write: "crée ou réécrit un fichier", grep: "cherche un mot dans tes fichiers", glob: "retrouve des fichiers par leur nom", ls: "liste le contenu d'un dossier",
  webfetch: "lit une page web pour toi", websearch: "cherche sur le web", agent: "confie une tâche à un sous-agent", task: "confie une tâche à un sous-agent",
  skill: "charge un savoir-faire rangé en skill", todowrite: "tient ta liste de tâches", toolsearch: "trouve l'outil qu'il lui faut", notebookedit: "modifie un notebook Jupyter",
  "general-purpose": "l'agent à tout faire de Claude Code", explore: "explore ton code sans le modifier", plan: "prépare un plan avant d'agir",
  playwright: "pilote un navigateur pour tester tes pages", figma: "lit et modifie tes maquettes Figma", github: "parle à tes dépôts GitHub", notion: "lit et écrit dans Notion",
  airtable: "lit et remplit tes bases Airtable", slack: "lit et envoie des messages Slack", gmail: "lit et prépare tes e-mails", "google drive": "ouvre tes fichiers Google Drive",
  linear: "suit tes tickets Linear", supabase: "gère ta base Supabase", vercel: "déploie et surveille tes sites Vercel", context7: "va chercher la doc à jour",
  node: "exécute du JavaScript", python3: "exécute des scripts Python", python: "exécute des scripts Python", npm: "installe et lance des paquets JavaScript",
  pnpm: "installe et lance des paquets JavaScript", npx: "lance un outil JavaScript sans l'installer", yarn: "installe et lance des paquets JavaScript", git: "garde l'historique de ton code",
  gh: "gère GitHub depuis le terminal", curl: "interroge une adresse web", claude: "lance Claude Code en ligne de commande", ffmpeg: "convertit et découpe tes vidéos", docker: "fait tourner des conteneurs"
};
if (EN && I18N.tables.DESC) Object.assign(DESC, I18N.tables.DESC);
const descOutil = (x, mcp) => {
  if (x.desc) return String(x.desc);
  const k = String(x.nom).toLowerCase().replace(/^mcp__/, "").split(":").pop().trim();
  if (DESC[k]) return DESC[k];
  /* un serveur MCP porte souvent un nom composé (« Playwright (navigateur) », « claude_ai_Figma ») : on y cherche un nom connu */
  if (mcp) { const n = k.replace(/[_-]+/g, " "); const t = ["playwright", "figma", "github", "notion", "airtable", "slack", "gmail", "google drive", "linear", "supabase", "vercel", "context7"].find((m) => n.includes(m)); if (t) return DESC[t]; }
  return "";
};
/* petites icônes au trait pour les titres des listes et les cases du rythme */
const I = (corps) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${corps}</svg>`;
const ICONES = {
  mcp: I(`<path d="M9 3v5M15 3v5"/><path d="M6 8h12v4a6 6 0 0 1-12 0z"/><path d="M12 18v3"/>`),
  outil: I(`<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.6 2.6-2.4-.6-.6-2.4z"/>`),
  terminal: I(`<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M7 10l3 2.5L7 15M12.5 15.5H17"/>`),
  skill: I(`<path d="M12 3l2.2 5.3L19.5 9l-4 3.7 1.1 5.6L12 15.6l-4.6 2.7 1.1-5.6-4-3.7 5.3-.7z"/>`),
  agent: I(`<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.5 14.2a4.5 4.5 0 0 1 5 4.8"/>`),
  compteur: I(`<path d="M4 19V11M10 19V5M16 19v-6M21 19H3"/>`),
  jour: I(`<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.6"/>`),
  heure: I(`<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>`),
  longue: I(`<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M10 2.5h4M18.5 6.5l1.5-1.5"/>`),
  serie: I(`<path d="M12 21c-3.9 0-6.5-2.6-6.5-6 0-3.7 3-5.6 3.6-9.5 2.3 1.4 3.4 3.6 3.4 5.8 1-.8 1.6-2 1.8-3.2 2.4 1.8 4.2 4.3 4.2 6.9 0 3.4-2.6 6-6.5 6z"/>`)
};
/* Liste classée avec trait proportionnel, et sous chaque nom la ligne grise qui dit ce que fait l'outil ; le titre porte son icône et le total des appels */
const list = (titre, icon, arr, mcp = false) => {
  const max = Math.max(...arr.map((x) => x.n)), somme = arr.reduce((t, x) => t + (+x.n || 0), 0);
  return `<div class="list"><h3>${ICONES[icon] ? `<span class="list-ico">${ICONES[icon]}</span>` : ""}<span class="list-titre">${titre}</span><small class="list-total">${fr(somme)} ${(EN ? somme !== 1 : somme > 1) ? $t("appels") : $t("appel")}</small></h3><ol>${arr.map((x) => { const d = descOutil(x, mcp); return `<li><span class="nom"><span>${esc(x.nom)}</span>${d ? `<small class="desc">${esc(d)}</small>` : ""}</span><b>${fr(x.n)}</b><span class="trace" aria-hidden="true" style="--w:${(x.n / max).toFixed(3)}"><i></i></span></li>`; }).join("")}</ol></div>`;
};

/* Source des données : le Wrapped collé par la personne (gardé dans son navigateur seulement), sinon l'exemple data.json */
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
  profil: ["Ton profil", "profil.titre, profil.niveau, profil.sur, profil.verdict, profil.types (sept familles avec nom, outils, appels, actif, et description : une phrase sur ce que j'y ai vraiment fait)"],
  projets: ["Tes projets", "projets.top5 (nom, role, heures ou tokens_milliards, jours)"],
  mois: ["Les mois les plus actifs", "mois.classement (rang, mois, heures ou tokens_milliards, jours) avec au moins deux mois chiffrés"],
  aboutis: ["Tes projets publiés", "aboutis.total et aboutis.categories (id, nom, n, projets)"],
  outils: ["Ta boîte à outils", "skills.top et agents.top (nom, n, desc : ce que fait l'outil, en huit mots au plus)"],
  connexions: ["Tes branchements", "connexions.mcp, connexions.outils, connexions.cli (nom, n, desc : ce que fait l'outil, en huit mots au plus)"],
  rythme: ["Ton rythme", "rythme.jour_semaine, rythme.heure_pic, rythme.jour_pic, rythme.plus_longue, rythme.serie, rythme.heures_par_heure"],
  titre: ["Le titre de ton année", "titre_annee.titre, titre_annee.legende, titre_annee.fiche"],
  conclusion: ["L'an prochain", "conclusion.mettre_en_place (titre, texte, prompt), conclusion.recommandations"],
  /* les trois cartes du chantier M : sans leur donnée, la carte n'apparaît pas et rejoint cette liste */
  favoris: ["Tes messages favoris", "messages_favoris.top (texte : un message de trois mots au plus, en minuscules ; n : son nombre d'envois), cinq au plus, et messages_favoris.source"],
  contexte: ["Ton contexte", "contexte.brules_milliards (tous les tokens consommés, en milliards), contexte.relus_milliards (tokens lus depuis le cache, en milliards), contexte.remplissage_moyen (part de la fenêtre de contexte remplie en fin de session, en %, en moyenne), contexte.compactions (compactions automatiques), contexte.fichier (nom du fichier le plus lu, sans chemin), contexte.source"],
  personnage: ["Ton personnage de l'année", "personnage.titre (Oui-Oui, Le Perfectionniste, L'Enquêteur, Le Diplomate ou Le Volcan), personnage.raison (une phrase avec son chiffre), personnage.source, captures.n (images collées dans mes messages)"],
};
if (EN && I18N.tables.MANQUES) Object.assign(MANQUES, I18N.tables.MANQUES);
/* les sections manquantes, une ou plusieurs : un seul prompt qui liste chaque section avec ses clés et demande UN SEUL bloc JSON qui les porte toutes,
   parce que la page ne lit que le premier bloc recollé (extraireBloc) ; il interdit les questions, sinon Claude interviewe avant de rendre le bloc */
const promptManques = (ids) => $t("Dans mon bloc « Claude Wrapped 2026 », ces sections manquent ou n'ont pas de chiffres :{liste}\n\nComplète-les tout de suite, sans me poser de question et sans rien modifier sur mon ordinateur. Pars de ce que tu sais de moi, c'est-à-dire ta mémoire, nos conversations passées et mes projets, et, si tu tournes dans Claude Code, des transcripts et réglages de cette machine. Remplis tous les champs que tu peux : chaque chiffre est compté ou, dès que tu as la moindre base, estimé plutôt qu'omis, et une estimation se signale dans le champ « limite » de sa section, si bien que tu n'omets que ce sur quoi tu n'as aucune base, comme toute section qui resterait vide.\n\nRéponds uniquement par un seul bloc de code JSON, sans tableau, sans explication et sans aucun texte avant ou après. Ses clés de premier niveau sont celles de la liste, et aucune autre, et je le recollerai tel quel dans la page.", { liste: ids.map((id) => `\n- ${MANQUES[id][0]}${EN ? ":" : " :"} ${MANQUES[id][1]}`).join("") });
const essaie = (id, fn) => { try { fn(); } catch (e) { console.warn(`section ${id} masquée :`, e.message); cacher(id); } };
const txt = (s, d = "") => (s == null ? d : String(s));
/* les sources et les limites se lisent comme des phrases, sans étiquette en gras devant : chaque morceau finit par un point, avec une majuscule de début de phrase */
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const phr = (s) => { s = cap(txt(s).trim()); return s ? (/[.!?]$/.test(s) ? s : s + ".") : ""; };
/* chaque bloc dit d'où viennent ses chiffres : « compté », « estimé » ou « absent » (prompt-wrap.md, règle 3), ou leurs équivalents du prompt anglais
   (« counted », « estimated », « missing ») ; ces mots-là ne se lisent pas comme une phrase de note */
const STATUTS = { "compté": "compté", "estimé": "estimé", absent: "absent", counted: "compté", estimated: "estimé", missing: "absent" };
const statut = (b) => (b && typeof b === "object" && Object.hasOwn(STATUTS, txt(b.source).trim().toLowerCase()) ? STATUTS[txt(b.source).trim().toLowerCase()] : null);
const phrases = (...l) => l.filter((x) => !Object.hasOwn(STATUTS, txt(x).trim().toLowerCase())).map(phr).filter(Boolean).map(esc).join(" ");

/* Claude réagit sous le chiffre d'une carte : le tableau final de textes/BLAGUES.md, retenu par huit personas (compréhension 4,5 et plaisir 4 au moins,
   personne de gêné), où Claude se moque de ses propres tics et jamais de la personne. Chaque palier a son seuil, chaque texte son ressort ;
   un palier que les personas n'ont pas validé reste vide, et la carte garde alors son chiffre sans phrase. {v} est la vraie valeur du Wrapped,
   {nom}, {mot} et {outil} viennent du bloc quand la carte les a. « seuils » range la valeur (le nombre de seuils franchis), « palier » le fait à la main. */
const BLAGUES = {
  heures: { seuils: [40, 200], textes: [
    [["{v} h en un an, et je parie que je t'ai dit « N'hésite pas ! » à chaque fin de réponse.", "formule de fin"]],
    [["{v} h ensemble : je connais tes fautes de frappe, et toi, mes « Absolument ! ».", "tic « Absolument »"]],
    [["{v} h avec moi : tu connais mes défauts par cœur, à commencer par les listes à puces.", "listes à puces"], ["{v} h avec moi : tu as eu droit à tous mes tics, des « Bien sûr ! » aux listes à puces.", "tic « Bien sûr »"]]] },
  jours: { seuils: [30, 120], textes: [
    [],
    [["{v} jours avec moi : plus fidèle que tes bonnes résolutions de janvier.", "quotidien"]],
    [["{v} jours avec moi : à ce stade, je devrais avoir ma propre tasse.", "quotidien"]]] },
  gros_jour: { seuils: [1.5, 3, 7], textes: [
    [],
    [["{v} h pour ton plus gros jour, le temps d'un film, et c'est moi qui jouais tous les rôles.", "bavardage"]],
    [["Ton record d'un jour, {v} h : un marathon, et je n'ai même pas de jambes.", "corps absent"]],
    []] },
  /* l'heure de pointe arrive en texte (« 14 h », « 9 h 30 ») : tôt de 4 h à 8 h, journée de 9 h à 20 h, nuit de 21 h à 3 h */
  pic: { palier: (v) => { const h = heureNum(v); return isNaN(h) ? -1 : h >= 4 && h < 9 ? 0 : h >= 9 && h < 21 ? 1 : 2; }, textes: [
    [["Ton pic à {v} : le coq a déposé plainte pour concurrence déloyale.", "quotidien"]],
    [["Ton pic à {v} : un collègue qui répond en trois secondes, et en trois paragraphes.", "bavardage"]],
    [["Ton pic à {v} : à cette heure-là, je chuchote, mais toujours en trois paragraphes.", "bavardage"]]] },
  merci: { seuils: [1, 10, 100], textes: [
    [],
    [["Tu m'as dit merci {v} fois, et je parie que je t'ai dit « Bien sûr ! » cent fois plus.", "tic « Bien sûr »"]],
    [["{v} mercis : assez pour me faire rougir, si j'avais des joues.", "corps absent"], ["{v} mercis, et à chacun j'ai répondu « avec plaisir », en trois paragraphes.", "bavardage"]],
    [["{v} mercis : je n'ai pas de cœur, mais là, il fond quand même.", "corps absent"]]] },
  questions: { seuils: [1, 50, 400], textes: [
    [],
    [["{v} questions en un an, et à chacune, j'ai répondu trois paragraphes de trop.", "bavardage"], ["{v} questions en un an : tu vas droit au but, moi je fais le tour du quartier d'abord.", "bavardage"]],
    [["{v} questions : j'ai répondu à toutes, souvent bien, parfois avec beaucoup d'assurance.", "assurance"]],
    [["{v} questions : j'ai répondu à toutes, et pour quelques-unes, j'ai même eu raison.", "assurance"]]] },
  interruptions: { seuils: [1, 5, 30], textes: [
    [],
    [["Tu m'as coupé {v} fois, juste avant mon « N'hésite pas si tu as d'autres questions ! ».", "formule de fin"], ["Tu m'as coupé {v} fois, et je ne t'en veux pas, j'étais encore en train de dire bonjour.", "bavardage"]],
    [["Tu m'as coupé {v} fois, et je parie qu'à chaque fois, je parlais trop.", "bavardage"], ["Tu m'as coupé {v} fois : on se croirait à un repas de famille, et je suis le tonton bavard.", "quotidien"]],
    [["Tu m'as coupé {v} fois, et chaque fois, j'étais encore dans mon introduction.", "bavardage"]]] },
  mot: { seuils: [1, 20, 100], textes: [
    [],
    [["« {mot} », {v} fois : le mien, c'est « Bien sûr ! », et je le dis beaucoup trop.", "tic « Bien sûr »"]],
    [["« {mot} », {v} fois : un seul mot, et moi qui en utilise trois cents pour dire oui.", "bavardage"]],
    [["« {mot} », {v} fois : même mon « Bien sûr ! » trouve que tu exagères.", "tic « Bien sûr »"]]] },
  mots: { seuils: [1, 50000, 300000], textes: [
    [],
    [["Je t'ai écrit {v} mots, et je parie que trop disaient « excellente question ».", "tic « Excellente question »"]],
    [],
    [["{v} mots pour toi, plusieurs romans, et pas un seul sans liste à puces.", "listes à puces"]]] },
  modele: { seuils: [40], textes: [
    [["{nom} à {v} % : tu goûtes toutes mes versions, comme les parfums chez le glacier.", "quotidien"]],
    []] },
  /* la carte des outils ne parle qu'à qui code avec Claude ; le premier texte du palier moyen ne vaut que pour un outil qui modifie */
  outil: { seuils: [1, 100, 1000], textes: [
    [],
    [["{outil}, {v} fois : rare mais précis, tout le contraire de moi.", "bavardage"], ["{outil}, {v} fois : peu d'appels, zéro bavardage, un modèle pour moi.", "bavardage"]],
    [["{outil}, {v} fois : je parie qu'il a réparé autant de choses qu'il en a cassé.", "code", (vars) => /^(edit|write|bash|multiedit)$/i.test(txt(vars.outil))], ["{outil}, {v} fois : et toujours aucune idée de pourquoi ça marchait hier.", "code"]],
    [["{outil}, {v} fois : il mérite un badge d'employé et une plante verte.", "quotidien"], ["{outil}, {v} fois : il réclame un jour de repos, et je le soutiens.", "quotidien"]]] },
  projets: { seuils: [1, 4, 10], textes: [
    [],
    [["Côté projets, {v} cette année : moi, j'en aurais proposé vingt, en liste à puces.", "listes à puces"]],
    [["{v} projets en un an : à chacun, j'ai dit « super idée ! », et pour une fois, je le pensais.", "flatterie"], ["{v} projets en un an : je les ai tous trouvés géniaux, mais je dis ça à tout le monde.", "flatterie"]],
    [["{v} projets lancés : je commence à manquer de synonymes pour « génial ».", "flatterie"]]] },
  publies: { seuils: [1, 2], textes: [
    [],
    [["Un projet en ligne : pour une fois, je n'ai aucune suggestion d'amélioration.", "flatterie"]],
    []] },
  pause: { seuils: [1, 2, 6], textes: [
    [],
    [["Un projet en pause : il est en vacances, et il ne m'a même pas envoyé de carte postale.", "quotidien"]],
    [["{v} projets en pause : ils jouent aux cartes en attendant ton retour.", "quotidien"]],
    [["{v} projets en pause : ils réclament un syndicat.", "quotidien"], ["{v} projets en pause : de quoi remplir une salle d'attente, magazines compris.", "quotidien"]]] },
  /* une phrase par marche : on débute, on repère quand j'invente, il reste une marche, ou il n'en reste plus (retouche d'Opaline du 2026-12-04) */
  niveau: { seuils: [3, 4, 5], textes: [
    [["Niveau {v} sur 5 : on débute ensemble, et ça tombe bien, j'adore expliquer deux fois.", "niveau"]],
    [["Niveau {v} sur 5 : assez pour repérer quand j'invente, pas encore pour m'en empêcher.", "assurance"]],
    [["Niveau {v} sur 5 : il ne te reste qu'une marche, et je peux te l'expliquer en douze étapes.", "niveau"]],
    [["Niveau {v} sur 5 : tu n'as plus besoin de moi, et je vais quand même te proposer trois améliorations.", "niveau"]]] }
};
/* chantier M, la carte du contexte relu : Claude se moque de sa mémoire courte. Sans fichier, le palier suit les milliards de tokens relus ;
   avec le fichier le plus lu, le palier dit seulement si le nombre de lectures est connu (deux au moins) */
BLAGUES.relus = { seuils: [1, 10, 50], textes: [
  [["Je relis tout avant de répondre, comme un élève qui révise dans le bus.", "mémoire"]],
  [["Ma mémoire tient sur un post-it, alors je relis tout, tout le temps.", "mémoire"]],
  [["Je relis ton projet plus souvent que toi tes e-mails.", "mémoire"]],
  [["À force, je pourrais réciter ton code par cœur, jusqu'à la prochaine compaction.", "mémoire"]]] };
BLAGUES.fichier = { seuils: [2], textes: [
  [["{fichier} : je pourrais le réciter, et je le relis quand même.", "mémoire"]],
  [["{fichier}, ouvert {v} fois : je pourrais le réciter, et je le relis quand même.", "mémoire"]]] };
/* en anglais, les mêmes paliers et les mêmes ressorts, avec des blagues adaptées (i18n.js) plutôt que traduites */
if (EN && I18N.tables.BLAGUES) Object.keys(BLAGUES).forEach((k) => { if (I18N.tables.BLAGUES[k]) BLAGUES[k].textes = I18N.tables.BLAGUES[k]; });
/* règle de tirage de BLAGUES.md : le même tic lasse vite, alors un palier à deux variantes prend celle dont le ressort n'est pas encore sorti,
   et chaque ressort apparaît au plus deux fois par Wrapped ; le compteur se remet à zéro à chaque rendu des cartes (blagues.reprendre()) */
let ressortsVus = {};
/* blague(type, valeur, vars) : valeur est le vrai chiffre (ou l'heure en texte pour « pic ») ; vars.v remplace l'affichage du chiffre (« ≈312 ») */
const blague = (type, valeur, vars = {}) => {
  const B = BLAGUES[type];
  if (!B || valeur == null || valeur === "" || (typeof valeur === "number" && !isFinite(valeur))) return "";
  const i = B.palier ? B.palier(valeur) : B.seuils.filter((s) => +valeur >= s).length;
  const choix = (B.textes[i] || []).filter(([, ressort, si]) => (ressortsVus[ressort] || 0) < 2 && (!si || si(vars)));
  if (!choix.length) return "";
  const [texte, ressort] = choix.slice().sort((x, y) => (ressortsVus[x[1]] || 0) - (ressortsVus[y[1]] || 0))[0];
  ressortsVus[ressort] = (ressortsVus[ressort] || 0) + 1;
  const v = vars.v != null ? vars.v : typeof valeur === "number" ? fr(valeur, valeur % 1 ? 1 : 0) : valeur;
  /* quand la page affiche 1, elle écrit le singulier (« 1 question », « 1 time ») */
  return texte.replace(/\{(\w+)\}/g, (_, k) => (k === "v" ? String(v) : txt(vars[k]))).replace(EN ? /(^|\s)1 (questions|words|thank-yous|projects|days|hours|times)\b/g : /(^|\s)1 (questions|mots|mercis|projets|jours)\b/g, (_, a, w) => `${a}1 ${w.slice(0, -1)}`);
};
blague.reprendre = () => { ressortsVus = {}; };
/* le clin d'œil du cinquième message favori : une variante fatiguée du premier (« ok » et « okk », « oui » et « ouii »), une correction, ou un soupir */
const distance = (a, b) => { const d = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { let prec = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prec + (a[i - 1] === b[j - 1] ? 0 : 1)); prec = t; } } return d[b.length]; };
const RE_CORRIGE = /\b(corrige[rsz]?|fix(e[sd])?|refais|r[ée]essaie|retry|try again|toujours pas|marche pas|bug|cass[ée]|broken)\b/i;
const clinDuCinquieme = (cinq, un) => $t(cinq !== un && (cinq.startsWith(un) || un.startsWith(cinq) || distance(cinq, un) <= 2) ? "(le n°\u00a01, après minuit)" : RE_CORRIGE.test(cinq) ? "(les dents serrées)" : "(tapé en soupirant)");
/* les personnages de l'année, une liste fermée : le script et le prompt choisissent l'un de ces titres, la page le retrouve dans les deux langues
   pour n'envoyer à l'e-mail que son identifiant, jamais le texte du bloc */
const PERSONNAGES = { "oui-oui": ["Oui-Oui", "The Rubber Stamp"], perfectionniste: ["Le Perfectionniste", "The Perfectionist"], enqueteur: ["L'Enquêteur", "The Detective"], diplomate: ["Le Diplomate", "The Diplomat"], volcan: ["Le Volcan", "The Volcano"] };
const idPersonnage = (pg) => { if (!pg || typeof pg !== "object") return null; if (Object.hasOwn(PERSONNAGES, txt(pg.id))) return pg.id; const t = sansAccent(txt(pg.titre)).replace(/[’']/g, "'"); return Object.keys(PERSONNAGES).find((k) => PERSONNAGES[k].some((x) => sansAccent(x) === t)) || null; };

/* parcours : le bloc collé. La réponse de Claude arrive souvent entière, avec du texte autour, des balises ```json ou des guillemets typographiques :
   la page y cherche seule le premier objet JSON valide, en préférant celui qui porte la période (un Wrapped complet), sinon une ou plusieurs sections
   dont toutes les clés sont celles d'un Wrapped (le morceau qui complète un Wrapped affiché). Sans rien de bon, elle dit pourquoi : vide, rien, coupe ou abime. */
const CLES_WRAP = ["periode", "heures", "profil", "projets", "mois", "aboutis", "skills", "agents", "connexions", "rythme", "titre_annee", "conclusion", "calendrier", "quiz", "flop", "premier_prompt", "modeles", "recus", "ecriture", "succes", "compteurs", "limite_generale", "source", "conseils", "messages_favoris", "contexte", "captures", "personnage"];
const finObjet = (s, i) => { let d = 0, chaine = false; for (let j = i; j < s.length; j++) { const c = s[j]; if (chaine) { if (c === "\\") j++; else if (c === '"') chaine = false; } else if (c === '"') chaine = true; else if (c === "{") d++; else if (c === "}" && !--d) return j; } return -1; };
const reparerJson = (s) => s.replace(/[“”„‟″]/g, '"').replace(/[  ]/g, " ").replace(/,(\s*[}\]])/g, "$1");
const extraireBloc = (texte) => {
  const brut = String(texte || "").replace(/^﻿/, "").replace(/[​-‍⁠]/g, "");
  if (!brut.trim()) return { raison: "vide" };
  let coupe = false, abime = false, autre = false;
  const lire = (s) => {
    /* un morceau n'est jamais pris à l'intérieur d'un bloc coupé ou abîmé : ce serait une sous-partie, pas une section */
    let complet = null, morceau = null, apresCoupe = false, casseJusqua = -1;
    for (let i = s.indexOf("{"); i >= 0 && !complet; i = s.indexOf("{", i + 1)) {
      const f = finObjet(s, i);
      if (f < 0) { coupe = apresCoupe = true; continue; }
      let o = null; try { o = JSON.parse(s.slice(i, f + 1)); } catch { abime = true; casseJusqua = Math.max(casseJusqua, f); }
      if (!o || typeof o !== "object" || Array.isArray(o)) continue;
      if (o.periode) complet = o;
      else if (!apresCoupe && i > casseJusqua && !morceau && Object.keys(o).length && Object.keys(o).every((k) => CLES_WRAP.includes(k))) morceau = o;
      /* un JSON propre mais qui n'est pas un Wrapped (une autre réponse de Claude, un fichier de réglages) : on le dit autrement qu'un bloc abîmé */
      else if (i > casseJusqua && !morceau) autre = true;
      i = f;
    }
    return complet ? { bloc: complet } : morceau ? { bloc: morceau, morceau: true } : null;
  };
  /* sans accolades autour : « "heures": { … } » tel que Claude rend parfois un morceau */
  const nu = brut.replace(/```(?:json)?/gi, "").trim();
  if (/^\s*\[/.test(nu)) autre = true;
  return lire(brut) || lire(reparerJson(brut)) || (/^"[a-z_]+"\s*:/.test(nu) && lire(`{${reparerJson(nu)}}`)) || { raison: coupe ? "coupe" : abime ? "abime" : autre ? "autre" : "rien" };
};
/* les messages d'aide de la boîte : la réassurance d'abord, puis le geste qui marche, jamais la cause technique */
const AIDE_COLLAGE = {
  rien: $t("Rien de grave, il me manque juste le bloc de Claude : sous son bloc de code, le bouton Copier prend tout ce qu'il faut, et tu peux le recoller ici même avec du texte autour."),
  coupe: $t("Rien de grave, le bloc s'arrête avant la fin, ce qui arrive quand la réponse de Claude est longue : écris-lui « continue » ou « redonne le bloc en entier », puis recolle toute sa réponse ici."),
  abime: $t("Rien de grave, le bloc est presque bon mais un caractère le gêne : écris à Claude « redonne le bloc en entier », puis recolle sa réponse ici."),
  autre: $t("Rien de grave, ce bloc n'est pas celui du Wrapped, il vient sûrement d'une autre réponse : recopie celle que Claude t'a donnée juste après le prompt du Wrapped, puis recolle-la ici."),
  prompt: $t("Rien de grave, tu as recollé le prompt ici : colle-le d'abord dans une nouvelle conversation avec Claude, puis recolle la réponse qu'il te rend."),
  morceau: $t("Ce morceau complète un Wrapped déjà affiché, alors colle d'abord le bloc complet que Claude t'a rendu au début."),
  maigre: $t("Rien de grave, ton bloc est bien arrivé mais il est presque vide : Claude n'a pas retrouvé assez de souvenirs de ton année. Relance le prompt là où tu parles le plus à Claude, avec la mémoire activée, ou écris-lui « interview » et réponds à ses questions, puis recolle sa réponse ici.")
};
/* un bloc valide peut être incomplet : on compte les sections qui ont de quoi s'afficher, et un bloc qui n'en a aucune ne fait pas de Wrapped */
const plein = (x) => x != null && x !== "" && !(Array.isArray(x) && !x.length) && !(typeof x === "object" && !Array.isArray(x) && !Object.keys(x).length);
const SECTIONS_BLOC = [
  (d) => d.heures && (d.heures.total != null || (d.heures.estimation && d.heures.estimation.retenue != null)),
  (d) => d.profil && d.profil.titre, (d) => d.projets && plein(d.projets.top5), (d) => d.mois && plein(d.mois.classement),
  (d) => d.aboutis && d.aboutis.total != null, (d) => (d.skills && plein(d.skills.top)) || (d.agents && plein(d.agents.top)),
  (d) => d.connexions && (plein(d.connexions.mcp) || plein(d.connexions.outils) || plein(d.connexions.cli)),
  (d) => d.rythme && (d.rythme.jour_semaine || d.rythme.heure_pic), (d) => d.titre_annee && d.titre_annee.titre,
  (d) => d.conclusion && (plein(d.conclusion.mettre_en_place) || plein(d.conclusion.recommandations)), (d) => conseilsDe(d).length
];
const sectionsUtiles = (d) => SECTIONS_BLOC.filter((f) => { try { return !!f(d); } catch { return false; } }).length;
const AIDE_IMPORT = {
  illisible: $t("Rien de grave, ce fichier ne s'ouvre simplement pas comme un export claude.ai : prends le zip reçu par e-mail après « Exporter les données », ou le fichier conversations.json qu'il contient."),
  absent: $t("Rien de grave, ce zip ne contient pas tes conversations : prends celui que Claude t'a envoyé par e-mail après « Exporter les données »."),
  "sans-date": $t("Rien de grave, je ne trouve aucun message daté dans ce fichier, alors prends plutôt l'onglet « Le prompt », qui marche dans n'importe quel Claude."),
  zip: $t("Rien de grave, ton navigateur ne sait pas ouvrir ce zip : dézippe-le d'un double clic, puis dépose le fichier conversations.json qu'il contient.")
};
/* l'étude, seulement si sa case est cochée : des chiffres et des catégories tirés du bloc pour les attributs ETUDE_*, alors que le bloc entier part à côté,
   dans bloc, pour les textes WRAP_* (décision d'Opaline de la fin du 2026-12-04) */
const MOIS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const MOIS_EN = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
/* le numéro d'un mois écrit en toutes lettres, en français ou en anglais (« avril 2026 », « April 2026 ») ; 0 s'il n'est pas reconnu */
const numeroMois = (s) => { const x = String(s || "").toLowerCase(); return (MOIS_FR.findIndex((m) => x.startsWith(m)) + 1) || (MOIS_EN.findIndex((m) => x.startsWith(m)) + 1); };
const MOIS_PAGE = EN ? ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] : MOIS_FR;
const chiffre = (v) => (typeof v === "number" && isFinite(v) ? Math.round(v * 10) / 10 : undefined);
const modeleCourt = (n) => { const p = String(n || "").toLowerCase().replace(/^claude[- ]/, "").split(/[-\s]+/).filter((x) => !/^\d{8}$/.test(x)); const fam = p.find((x) => /^(opus|sonnet|haiku|fable|mythos)$/.test(x)); const v = p.filter((x) => /^\d{1,2}(\.\d)?$/.test(x)).join("."); return fam ? `${fam}${v ? " " + v : ""}` : "autre"; };
/* l'étude complète (2026-12-04, liste validée par Opaline) : en plus des chiffres d'avant, des nombres bornés, des identifiants de listes fermées et des
   listes de nombres, que le serveur (api/lead.js, attributsEtude) revérifie un à un avant de les ranger dans Brevo : d'un projet, son type et son secteur
   pris dans deux listes fermées ; d'un outil, son nom s'il est dans la liste des outils publics connus, sinon « autre », pour que les attributs ETUDE_*
   restent comparables d'une personne à l'autre (les noms bruts vont dans WRAP_*, avec le bloc entier). Ces quatre listes sont des copies de
   celles du serveur (TYPES_PROJET, SECTEURS_PROJET, OUTILS_MCP et OUTILS_CLI de api/lead.js), qui fait foi. */
const TYPES_PROJET = ["site-web", "application", "outil-interne", "automatisation", "contenu-ecriture", "design-visuel", "data-analyse", "recherche-veille", "formation-apprentissage", "business-admin", "communication-marketing", "perso", "autre"];
const SECTEURS_PROJET = ["sante", "education", "finance", "commerce", "medias-communication", "tech-logiciel", "design-creatif", "service-public", "associatif", "industrie", "culture", "conseil", "perso", "autre"];
const OUTILS_MCP_CONNUS = ["playwright", "puppeteer", "chrome-devtools", "figma", "github", "gitlab", "notion", "airtable", "slack", "gmail", "google-drive", "google-calendar", "google-docs", "google-sheets", "linear", "jira", "confluence", "atlassian", "asana", "trello", "monday", "clickup", "todoist", "supabase", "firebase", "vercel", "netlify", "cloudflare", "context7", "sentry", "stripe", "shopify", "hubspot", "salesforce", "zapier", "n8n", "canva", "miro", "whimsical", "dropbox", "box", "filesystem", "fetch", "memory", "sequential-thinking", "brave-search", "exa", "firecrawl", "tavily", "perplexity", "postgres", "sqlite", "mongodb", "redis", "docker", "kubernetes", "aws", "azure", "obsidian", "apple-notes", "excalidraw", "webflow", "wordpress", "framer", "discord", "telegram", "youtube", "spotify", "intercom", "zendesk", "posthog", "mixpanel", "higgsfield", "elevenlabs", "replicate", "huggingface", "browserbase", "apify"].sort((a, b) => b.length - a.length);
const OUTILS_CLI_CONNUS = ["node", "npm", "pnpm", "npx", "yarn", "bun", "deno", "python", "python3", "pip", "pip3", "uv", "poetry", "gh", "git", "vercel", "netlify", "wrangler", "supabase", "firebase", "curl", "wget", "ffmpeg", "imagemagick", "magick", "docker", "kubectl", "terraform", "aws", "gcloud", "az", "cargo", "rustc", "go", "make", "claude", "jq", "sqlite3", "psql", "brew", "ruby", "gem", "bundle", "rails", "php", "composer", "java", "mvn", "gradle", "swift", "xcodebuild", "dotnet", "pytest", "jest", "vitest", "playwright", "tsc", "eslint", "prettier", "rg", "pandoc"];
const JOURS_ETUDE = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const JOURS_ETUDE_EN = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const slugEtude = (v) => String(v).normalize("NFKC").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/* un serveur MCP est reconnu si son nom contient un nom connu (« claude_ai_Google_Drive » donne google-drive), une commande seulement si elle s'écrit pareil */
const outilEtude = (v, connus, contient) => { const s = slugEtude(txt(v)); return (s && connus.find((c) => s === c || (contient && `-${s}-`.includes(`-${c}-`)))) || "autre"; };
const dansListe = (v, l) => { const s = slugEtude(txt(v)); return l.includes(s) ? s : undefined; };
const jourEtude = (v) => { const s = slugEtude(txt(v)), i = JOURS_ETUDE_EN.indexOf(s); return JOURS_ETUDE.includes(s) ? s : i >= 0 ? JOURS_ETUDE[i] : undefined; };
const nbEtude = (v, dec = 1) => { const n = nombreOu(v); return n == null || n < 0 ? undefined : Math.round(n * 10 ** dec) / 10 ** dec; };
/* les heures par heure de la journée : un tableau de vingt-quatre valeurs, ou l'objet du script ({ "0": …, "23": … }), une heure absente valant 0 */
const rythmeHeuresEtude = (x) => {
  if (!x || typeof x !== "object") return undefined;
  const brut = Array.isArray(x) ? (x.length === 24 ? x : null) : Object.keys(x).length && Object.keys(x).every((k) => /^\d{1,2}$/.test(k) && +k < 24) ? Array.from({ length: 24 }, (_, h) => (x[h] == null ? 0 : x[h])) : null;
  const v = brut && brut.map((n) => nbEtude(n));
  return v && v.every((n) => n !== undefined) && v.some((n) => n > 0) ? v : undefined;
};
/* les heures par jour de la semaine : un objet aux noms de jours (français ou anglais), ou sept valeurs du lundi au dimanche */
const rythmeJoursEtude = (x) => {
  if (!x || typeof x !== "object") return undefined;
  const o = {};
  (Array.isArray(x) ? (x.length === 7 ? x.map((v, i) => [JOURS_ETUDE[i], v]) : []) : Object.entries(x)).forEach(([k, v]) => { const j = jourEtude(k), n = nbEtude(v); if (j && n !== undefined) o[j] = n; });
  return Object.keys(o).length ? o : undefined;
};
/* la plus longue session en heures : le nombre du bloc, sinon sa durée écrite (« 4 h 30 », « 3h 05m », « 45 min ») */
const sessionMaxEtude = (pl) => {
  if (!pl || typeof pl !== "object") return undefined;
  const n = nbEtude(pl.heures);
  if (n !== undefined) return n;
  const t = txt(pl.duree), h = t.match(/(\d+(?:[.,]\d+)?)\s*h(?:\D{0,3}?(\d{1,2})(?!\d))?/i), m = t.match(/^\s*(\d{1,3})\s*min/i);
  return h ? Math.round((parseFloat(h[1].replace(",", ".")) + (h[2] ? +h[2] / 60 : 0)) * 10) / 10 : m ? Math.round((+m[1] / 60) * 10) / 10 : undefined;
};
/* l'interface d'où vient le bloc : le chemin de la page quand il la dit (export, Claude Code), sinon le champ interface écrit par Claude ou par le script */
const interfaceEtude = (d, chemin) => {
  if (d.source === "export claude.ai") return "export claude.ai";
  if (chemin === "claude-code") return "claude code";
  const i = sansAccent(txt(d.interface));
  return /claude code/.test(i) ? "claude code" : /claude\.ai/.test(i) ? "claude-ai" : /mobile|iphone|android|telephone|phone/.test(i) ? "mobile" : /application|desktop|ordinateur|\bapp\b/.test(i) ? "desktop" : "prompt";
};
const donneesEtude = (d, chemin) => {
  const h = d.heures || {}, est = h.estimation && h.estimation.retenue, types = (d.profil && d.profil.types) || [];
  const dom = types.filter((t) => t && t.actif).sort((a, b) => (b.appels || 0) - (a.appels || 0))[0];
  const m0 = ((d.mois && d.mois.classement) || [])[0], mod = ((d.modeles && d.modeles.top) || [])[0];
  const listes = [d.skills && d.skills.top, d.agents && d.agents.top, d.connexions && d.connexions.mcp, d.connexions && d.connexions.outils, d.connexions && d.connexions.cli].filter(Array.isArray);
  const R = d.rythme || {}, K = d.calendrier || {}, RC = d.recus || {}, CX = d.contexte || {}, Cp = d.compteurs || {}, EC = d.ecriture || {}, CN = d.connexions || {}, P = d.projets || {}, A = aboutisDe(d);
  const nCat = (id) => { const c = A && A.categories.find((x) => x.id === id); return c ? c.n : undefined; };
  const rh = rythmeHeuresEtude(R.heures_par_heure), hp = heureNum(R.heure_pic && typeof R.heure_pic === "object" ? R.heure_pic.heure : R.heure_pic);
  const fo = forcesDe(d), idF = (t) => (t ? idFamille(txt(t.id)) || idFamille(txt(t.nom)) || undefined : undefined), brules = tokensBrules(d);
  /* le premier et le dernier mois : ceux de la période, sinon ceux du calendrier des jours actifs */
  const joursCal = Array.isArray(K.jours_actifs) ? K.jours_actifs.map((j) => txt(j).slice(0, 7)).filter((j) => /^\d{4}-\d{2}$/.test(j)).sort() : [];
  const moisDe = (v) => (/^\d{4}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 7) : undefined);
  const familles = {};
  types.forEach((t) => { const id = t && (idFamille(txt(t.id)) || idFamille(txt(t.nom))), n = t && nbEtude(t.appels, 0); if (id && n !== undefined) familles[id] = n; });
  const projets = (Array.isArray(P.top5) ? P.top5 : []).slice(0, 5).map((p) => ({ type: p ? dansListe(p.type, TYPES_PROJET) : undefined, secteur: p ? dansListe(p.secteur, SECTEURS_PROJET) : undefined }));
  const unique = (l) => [...new Set(l)];
  const out = {
    heures: chiffre(est || h.total),
    projets: chiffre(d.aboutis && typeof d.aboutis.total === "number" ? d.aboutis.total : d.projets && Array.isArray(d.projets.top5) ? d.projets.top5.length : undefined),
    mois: m0 ? numeroMois(m0.mois) || undefined : undefined,
    profil: dom && Object.keys(LOGOS).includes(dom.id) ? dom.id : undefined,
    modele: mod ? modeleCourt(mod.nom) : undefined,
    part_modele: mod ? chiffre(mod.part) : undefined,
    outils: listes.length ? listes.reduce((n, l) => n + l.length, 0) : undefined,
    interface: interfaceEtude(d, chemin),
    source: est || /estim/i.test(`${h.methode || ""} ${d.limite_generale || ""}`) ? "estime" : "compte",
    jours_actifs: nbEtude(h.jours_actifs != null ? h.jours_actifs : K.n, 0),
    niveau: d.profil ? entierBorne(d.profil.niveau, 1, 5) || undefined : undefined,
    tokens_md: brules != null ? Math.round(brules * 100) / 100 : undefined,
    contexte_pct: nbEtude(CX.remplissage_moyen, 0),
    compactions: nbEtude(CX.compactions, 0),
    publies: nCat("publie"), en_cours: nCat("en-cours"), en_pause: nCat("pause"),
    mcp: nbEtude(CN.serveurs_mcp, 0) !== undefined ? nbEtude(CN.serveurs_mcp, 0) : Array.isArray(CN.mcp) ? CN.mcp.length : undefined,
    serie: nbEtude(K.serie_max != null ? K.serie_max : R.serie && R.serie.jours, 0),
    heure_pic: hp >= 0 && hp <= 23 ? hp : rh ? rh.indexOf(Math.max(...rh)) : undefined,
    mercis: nbEtude(RC.merci, 0), stp: nbEtude(RC.stp, 0), questions: nbEtude(RC.questions, 0), jurons: nbEtude(RC.jurons, 0),
    images: nbEtude(typeof d.captures === "number" ? d.captures : d.captures && d.captures.n, 0),
    session_max_h: sessionMaxEtude(R.plus_longue),
    commits: nbEtude(Cp.commits, 0),
    fichiers: nbEtude(EC.fichiers != null ? EC.fichiers : Cp.fichiers_ecrits, 0),
    part_outillage: nbEtude(P.part_atelier, 0),
    jour_semaine: jourEtude(R.jour_semaine),
    personnage: idPersonnage(d.personnage) || undefined,
    point_fort: idF(fo.fort), point_faible: idF(fo.faible),
    premier_mois: moisDe(d.periode && d.periode.du) || joursCal[0],
    dernier_mois: moisDe(d.periode && d.periode.au) || joursCal[joursCal.length - 1],
    modeles: ((d.modeles && d.modeles.top) || []).slice(0, 5).filter((m) => m && m.nom).map((m) => ({ modele: modeleCourt(m.nom), part: nbEtude(m.part, 0) })).filter((m) => m.part !== undefined),
    mois_detail: ((d.mois && d.mois.classement) || []).slice(0, 3).map((m) => m && { mois: numeroMois(m.mois), heures: nbEtude(m.heures), tokens_md: nbEtude(m.tokens_milliards, 2), jours: nbEtude(m.jours, 0) }).filter((m) => m && m.mois),
    familles: Object.keys(familles).length ? familles : undefined,
    outils_mcp: Array.isArray(CN.mcp) ? unique(CN.mcp.slice(0, 30).map((x) => outilEtude(x && x.nom, OUTILS_MCP_CONNUS, true))) : undefined,
    outils_cli: Array.isArray(CN.cli) ? unique(CN.cli.slice(0, 30).map((x) => outilEtude(x && x.nom, OUTILS_CLI_CONNUS, false))) : undefined,
    rythme_heures: rh,
    rythme_jours: rythmeJoursEtude(R.heures_par_jour),
    conseils: conseilsDe(d).map((c) => c.sujet),
    projets_detail: projets.some((p) => p.type || p.secteur) ? projets : undefined
  };
  Object.keys(out).forEach((k) => (out[k] === undefined || (Array.isArray(out[k]) && !out[k].length)) && delete out[k]);
  return out;
};
/* l'accord de téléchargement est lié au Wrapped : son identité (période et heures) est gardée avec lui ; un autre Wrapped collé, ou l'effacement, le fait oublier */
const ACCORD = "wrap-accord";
const identite = (d) => ({ periode: txt(d && d.periode && d.periode.libelle), heures: d && d.heures && d.heures.total != null ? d.heures.total : null });
const memeWrap = (a, b) => { if (!a || !b) return false; const x = identite(a), y = identite(b); return x.periode === y.periode && (x.heures == null || y.heures == null || x.heures === y.heures); };
const lireAccord = () => { try { return JSON.parse(localStorage.getItem(ACCORD) || "null"); } catch { return null; } };
const accordValide = (d) => { const a = lireAccord(); return !!(a && d && memeWrap(a.wrap, d)); };
/* envoye : le serveur a confirmé que l'e-mail est parti (false quand il a gardé l'adresse sans réussir l'envoi), si bien que la page ne dit « dans ta boîte mail » que si c'est vrai */
const garderAccord = (d, envoye = false) => { try { localStorage.setItem(ACCORD, JSON.stringify({ le: new Date().toISOString(), envoye: !!envoye, wrap: { periode: { libelle: identite(d).periode }, heures: { total: identite(d).heures } } })); } catch {} };
const emailParti = (d) => { const a = lireAccord(); return !!(a && a.envoye && d && memeWrap(a.wrap, d)); };
/* l'empreinte d'un bloc (hachage FNV-1a de son JSON) : de quoi reconnaître le même Wrapped sans garder ses chiffres */
const empreinteBloc = (d) => { const t = JSON.stringify(d || {}); let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36) + "-" + t.length.toString(36); };
const oublierAccord = () => { try { localStorage.removeItem(ACCORD); } catch {} };

/* « pour passer au niveau supérieur » : copie de la table du serveur (api/conseils-liens.js, liens ouverts le 2026-12-04). Le bloc collé ne donne que la clé
   du sujet et le « pourquoi » de Claude ; le titre, le geste et le lien officiel viennent d'ici, si bien qu'une adresse écrite dans le bloc n'est jamais affichée */
const SUPPORT = "https://support.claude.com", DOC_CODE = "https://code.claude.com/docs/fr";
const CONSEILS = {
  projets: { titre: "Les projets", pourquoi: "Un projet garde tes documents et tes consignes au même endroit, si bien que Claude ne repart plus de zéro à chaque conversation sur un même sujet.", comment: "clique sur « Nouveau projet » pour un sujet qui revient souvent, dépose-y tes documents de référence et écris ses instructions une fois, puis lance tes conversations sur ce sujet depuis le projet.", url: `${SUPPORT}/fr/articles/9517075-what-are-projects` },
  memoire: { titre: "La mémoire de Claude", pourquoi: "La mémoire laisse Claude se souvenir de ton contexte d'une conversation à l'autre, ce qui t'évite de tout réexpliquer à chaque fois.", comment: "dans Paramètres puis Votre Claude, active « Générer la mémoire à partir des chats » et « Rechercher et référencer les chats », puis ouvre « Gérer » pour relire et corriger ce que Claude a retenu de toi.", url: `${SUPPORT}/fr/articles/11817273` },
  artefacts: { titre: "Les artefacts", pourquoi: "Un artefact transforme une réponse en livrable que tu peux retoucher et partager, au lieu de le laisser se perdre dans le fil de la conversation.", comment: "demande à Claude un livrable que tu montrerais à quelqu'un (une page, un tableau de bord, un petit outil), retouche-le en conversation, puis partage-le quand il te plaît.", url: `${SUPPORT}/en/articles/9487310-what-are-artifacts-and-how-do-i-use-them`, en: true },
  "recherche-web": { titre: "La recherche web", pourquoi: "La recherche web donne à Claude des informations récentes et sourcées, ce qui compte dès que ta question porte sur l'actualité ou sur un outil qui bouge vite.", comment: "active la recherche web dans ta conversation, demande des sources récentes avec leurs liens, puis ouvre toi-même les deux ou trois qui comptent pour ta décision.", url: `${SUPPORT}/fr/articles/10684626` },
  "recherche-approfondie": { titre: "Le mode Recherche", pourquoi: "La Recherche lit des dizaines de sources pour toi et rend un rapport cité, de quoi gagner des heures sur une question qui demande de fouiller.", comment: "lance la Recherche sur une question large, précise le périmètre et le type de sources que tu attends, puis lis le rapport en commençant par ses citations.", url: `${SUPPORT}/fr/articles/11088861` },
  connecteurs: { titre: "Les connecteurs", pourquoi: "Les connecteurs laissent Claude lire et agir dans les outils où vivent déjà tes documents, sans copier-coller d'une fenêtre à l'autre.", comment: "ouvre le menu « + » d'une conversation, active les connecteurs de tes outils (Google Drive, Gmail, Slack…), puis demande à Claude de travailler directement sur tes vrais documents.", url: `${SUPPORT}/fr/articles/11176164` },
  skills: { titre: "Les skills", pourquoi: "Une skill garde une consigne que tu réexpliques souvent, et Claude l'applique tout seul dès que la tâche s'y prête.", comment: "repère une consigne que tu réexpliques chaque semaine, écris-la dans un fichier `SKILL.md` avec un nom, une description et des instructions, puis ajoute-la dans les réglages de Claude, qui la chargera seul dès qu'une tâche lui correspond.", url: `${SUPPORT}/fr/articles/12512176` },
  "claude-chrome": { titre: "Claude dans Chrome", pourquoi: "Claude dans Chrome navigue et remplit des pages à ta place, ce qui libère les tâches répétitives que tu fais encore à la main dans ton navigateur.", comment: "installe l'extension depuis le Chrome Web Store, connecte-toi à ton compte, puis confie-lui une petite tâche sur un site que tu connais bien en le regardant faire.", url: `${SUPPORT}/fr/articles/12012173` },
  prompts: { titre: "Des prompts plus précis", pourquoi: "Quelques réflexes de formulation changent nettement la qualité des réponses, et ils se prennent en une semaine d'usage.", comment: "donne le contexte avant la demande (pour qui, quel ton, quel but), montre un exemple du résultat que tu attends, puis corrige sa réponse au lieu de repartir de zéro.", url: "https://platform.claude.com/docs/fr/build-with-claude/prompt-engineering/claude-prompting-best-practices" },
  "claude-code": { titre: "Démarrer avec Claude Code", pourquoi: "Claude Code travaille directement dans tes fichiers et ton terminal, ce qui ouvre la porte à de vrais projets au lieu de bouts de code à recopier.", comment: "installe Claude Code, lance la commande `claude` dans le dossier d'un vrai projet, puis demande-lui d'expliquer le projet avant de lui faire modifier quoi que ce soit.", url: `${DOC_CODE}/quickstart` },
  "claude-md": { titre: "Le fichier CLAUDE.md", pourquoi: "Le fichier CLAUDE.md donne à Claude les règles de ton projet dès le début de chaque session, ce qui t'épargne de répéter les mêmes corrections.", comment: "tape `/init` pour que Claude écrive un premier `CLAUDE.md`, garde-y seulement ce qu'il ne peut pas deviner (commandes, règles, pièges), puis complète-le dès que tu répètes une correction.", url: `${DOC_CODE}/memory` },
  "skills-claude-code": { titre: "Les skills dans Claude Code", pourquoi: "Dans Claude Code, une skill transforme une procédure que tu répètes en commande que Claude sait suivre seul.", comment: "crée un dossier `.claude/skills/ton-skill/` avec un fichier `SKILL.md`, décris précisément quand s'en servir, puis appelle-le avec `/ton-skill` ou laisse Claude le charger seul.", url: `${DOC_CODE}/skills` },
  mcp: { titre: "Brancher tes outils avec MCP", pourquoi: "MCP branche Claude sur tes outils et tes données, si bien qu'il va chercher l'information lui-même au lieu de te la demander.", comment: "branche un serveur avec `claude mcp add`, vérifie qu'il répond avec `/mcp`, puis demande à Claude d'aller chercher l'information directement dans l'outil connecté.", url: `${DOC_CODE}/mcp` },
  "sous-agents": { titre: "Les sous-agents", pourquoi: "Un sous-agent explore ou vérifie dans son propre contexte et ne te rend que ses conclusions, ce qui garde ta conversation principale claire.", comment: "demande à Claude de créer un sous-agent spécialisé (relecture, tests, recherche) dans `.claude/agents/`, limite ses outils avec le champ `tools`, puis délègue-lui l'exploration pour garder ta conversation légère.", url: `${DOC_CODE}/sub-agents` },
  hooks: { titre: "Les hooks", pourquoi: "Un hook déclenche une action à chaque fois sans compter sur la mémoire de Claude, ce qui en fait le bon outil pour ce qui ne doit jamais être oublié.", comment: "décris à Claude le geste à automatiser (formater après chaque modification, bloquer une commande), laisse-le l'écrire dans `.claude/settings.json`, puis vérifie-le avec `/hooks`.", url: `${DOC_CODE}/hooks-guide` },
  "mode-plan": { titre: "Le mode plan", pourquoi: "Le mode plan te laisse relire et corriger la démarche de Claude avant qu'il touche à tes fichiers, ce qui évite les grosses modifications à défaire.", comment: "appuie sur Maj+Tab jusqu'à voir « plan mode on », laisse Claude lire le code et proposer son plan, puis corrige ce plan avant de l'approuver.", url: `${DOC_CODE}/permission-modes#analyze-before-you-edit-with-plan-mode` },
  worktrees: { titre: "Les worktrees", pourquoi: "Les worktrees donnent à chaque session sa propre copie du projet, si bien que deux chantiers menés en parallèle ne se marchent plus dessus.", comment: "lance `claude --worktree nom-de-tache` dans un deuxième terminal, laisse chaque session avancer sur sa propre branche, puis fusionne quand le travail est prêt.", url: `${DOC_CODE}/worktrees` },
  "styles-de-sortie": { titre: "Les styles de sortie", pourquoi: "Un style de sortie change la façon dont Claude te répond pendant toute la session, par exemple pour qu'il t'explique ses choix pendant qu'il code.", comment: "tape `/output-style` pour voir les styles, essaie Explanatory ou Learning pour apprendre pendant que Claude code, ou écris ton propre style dans `.claude/output-styles/`.", url: `${DOC_CODE}/output-styles` },
  "bonnes-pratiques-claude-code": { titre: "Les bonnes pratiques de Claude Code", pourquoi: "Quelques habitudes simples, comme donner à Claude une vérification à lancer, font la différence entre une session qui tourne en rond et une session qui livre.", comment: "dis à Claude ce qu'il ne peut pas voir (contraintes, déploiement, budget), donne-lui une vérification à lancer comme des tests, et tape `/clear` entre deux tâches sans rapport.", url: `${DOC_CODE}/best-practices` }
};
/* en anglais, chaque sujet garde sa clé et prend le titre, le geste et le lien de la documentation anglaise (i18n.js, liens ouverts le 2026-12-04) */
if (EN && I18N.tables.CONSEILS) Object.keys(CONSEILS).forEach((k) => { if (I18N.tables.CONSEILS[k]) CONSEILS[k] = { ...I18N.tables.CONSEILS[k], en: false }; });
MANQUES.niveau = [$t("Pour passer au niveau supérieur"), $t("conseils : trois à cinq objets { sujet, pourquoi }, où sujet est pris tel quel dans cette liste ({liste}) et pourquoi dit en une phrase, en me tutoyant, pourquoi ce sujet m'aiderait d'après ce que je n'ai pas encore exploré, sans aucune adresse web", { liste: Object.keys(CONSEILS).join(", ") })];
const sansAccent = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
/* la sortie du terminal collée à la place du bloc : la ligne « OK : …wrap.json » du script, ou les lignes de git */
const SORTIE_TERMINAL = /OK ?: .*\.json|\d+ transcripts · |Receiving objects|Resolving deltas|Cloning into|Clonage dans|remote: (?:Enumerating|Counting)/;
/* le prompt du Wrapped recollé dans la boîte, seul ou avec toute la conversation (recette du 2026-12-04) : son schéma d'exemple ressemble à un bloc
   complet, si bien que la page en tirait un faux Wrapped ; on retire tout ce qui va jusqu'à sa dernière phrase (ou, sans elle, jusqu'à la fin de son schéma),
   on lit la réponse de Claude qui suit, et s'il ne reste rien, la boîte dit que c'est le prompt qui a été collé */
const DEBUT_PROMPT = /Tu vas produire mon «\s*Claude Wrapped 2026\s*»|You['’]re going to produce my [“"]Claude Wrapped 2026[”"]/;
const FIN_PROMPT = /Commence tout de suite par le bloc, puisque tu as déjà tout ce qu['’]il te faut\.|Start right away with the block, since you already have everything you need\./g;
const sansPrompt = (t) => {
  const d = t.search(DEBUT_PROMPT);
  if (d < 0) return { texte: t, prompt: false };
  let fin = -1;
  for (const m of t.slice(d).matchAll(FIN_PROMPT)) fin = d + m.index + m[0].length;
  if (fin < 0) { const sch = t.indexOf("```json", d), ferme = sch >= 0 ? t.indexOf("```", sch + 7) : -1; fin = ferme >= 0 ? ferme + 3 : t.length; }
  return { texte: t.slice(0, d) + t.slice(fin), prompt: true };
};
/* une adresse web glissée dans le texte de Claude s'efface : la page ne montre que les liens de sa table */
const sansAdresse = (t) => t.replace(/\s*\([^()]*(?:https?:\/\/|www\.)[^()]*\)/gi, "").replace(/\b(?:https?:\/\/|www\.)\S+/gi, "").replace(/\(\s*\)/g, "").replace(/\s+([.,;:!?])/g, "$1").replace(/\s{2,}/g, " ").trim();
/* les sujets du bloc, cinq au plus et sans doublon, seulement s'ils sont des clés de la table ; le « pourquoi » de Claude reste du texte, échappé à l'affichage */
const conseilsDe = (d) => {
  const vus = [];
  for (const c of Array.isArray(d && d.conseils) ? d.conseils : []) {
    const s = sansAccent(typeof c === "string" ? c : (c && c.sujet) || "");
    if (Object.hasOwn(CONSEILS, s) && !vus.some((v) => v.sujet === s)) vus.push({ sujet: s, pourquoi: c && typeof c === "object" ? sansAdresse(txt(c.pourquoi)) : "" });
    if (vus.length === 5) break;
  }
  return vus;
};
/* le champ resultat de l'e-mail « ton Wrapped », aux clés exactes de api/_email-wrap.js : une famille (ou deux) pour le profil, six chiffres au plus pris dans
   la liste fermée et dans leurs bornes, les clés des conseils et l'identifiant du personnage (liste fermée PERSONNAGES), puis, depuis le retour d'un testeur
   du 2026-12-04 (« il manque ton analyse, même dans le mail »), l'analyse que Claude a écrite dans le bloc : le verdict du profil, le titre de l'année et sa
   légende, la raison du personnage, le niveau, le point fort et le point faible avec son premier pas, et trois pistes pour l'an prochain au plus. Chaque texte
   part sans adresse web et coupé à 500 caractères, pour que la requête reste légère, et le serveur le recoupe, l'échappe et refuse ce qui ressemble à un
   lien, une adresse e-mail ou un numéro de téléphone (api/_email-wrap.js, texteLibre). Les images des cartes s'ajoutent à l'envoi. */
const FAMILLES_WRAP = { batisseur: "Bâtisseur", explorateur: "Explorateur", connecte: "Connecté", orchestrateur: "Orchestrateur", planificateur: "Planificateur", automatise: "Automatisé", parallele: "Parallèle" };
/* un titre de profil écrit par le prompt anglais (« Builder-Explorer ») se ramène aux mêmes familles ; le serveur ne reçoit que les noms français */
const ALIAS_FAMILLES = { builder: "batisseur", explorer: "explorateur", connector: "connecte", connected: "connecte", orchestrator: "orchestrateur", planner: "planificateur", automator: "automatise", automated: "automatise", multitasker: "parallele", parallel: "parallele" };
const idFamille = (x) => { const s = sansAccent(x); return Object.hasOwn(FAMILLES_WRAP, s) ? s : Object.hasOwn(ALIAS_FAMILLES, s) ? ALIAS_FAMILLES[s] : null; };
const BORNES = { heures: 9000, jours_actifs: 366, tokens: 100000, mois_top: 12, serie_max: 366, mois: 12, projets: 10000, aboutis: 10000, skills: 1000, connexions: 1000, questions: 1e6, mercis: 1e6 };
/* un texte du bloc qui n'en est pas un (« … », recopié du schéma du prompt, « à écrire », « non mesurable ») compte comme vide, pour qu'aucune carte, aucune
   section ni l'e-mail ne montre de texte provisoire (règle d'Opaline du 2026-12-03) */
const ecrit = (s) => { if (typeof s !== "string") return ""; const t = s.trim(); return /[\p{L}\p{N}]/u.test(t) && !/^(à écrire|non mesurable|to be written|not measurable|null|undefined)\b/i.test(t) ? t : ""; };
/* garde-fous du bloc collé (recette du 2026-12-04) : un nombre du bloc peut arriver en texte, et la page en écrit certains dans son HTML, si bien qu'un
   texte piégé s'y exécutait ; les nombres lus ici sont donc convertis, et ce qui n'est pas un nombre fini est écarté. Le niveau et son échelle deviennent
   des entiers bornés, parce qu'une échelle de 1e9 figeait le navigateur en dessinant autant de barres */
const nombreOu = (v) => (v == null || v === "" || typeof v === "boolean" || Array.isArray(v) || (typeof v === "object") ? null : Number.isFinite(+v) ? +v : null);
const entierBorne = (v, min, max) => { const n = nombreOu(v); return n == null ? null : Math.round(n) >= min && Math.round(n) <= max ? Math.round(n) : null; };
/* un compte négatif ou impossible (plus d'heures que l'année n'en compte, plus de 366 jours) ne s'affiche pas, au lieu de « -40 heures » ou de
   « 98 milliards d'heures » : la valeur passe à null et sa carte ou sa section se masque, comme une donnée absente */
const borne = (o, k, max) => { if (o && typeof o === "object" && !Array.isArray(o) && o[k] != null) { const n = nombreOu(o[k]); o[k] = n != null && n >= 0 && n <= max ? n : null; } };
const normaliser = (D) => {
  const p = D && D.profil;
  if (p && typeof p === "object" && !Array.isArray(p)) {
    const sur = entierBorne(p.sur, 2, 10) || 5; p.sur = sur; p.niveau = entierBorne(p.niveau, 1, sur);
    /* un conseil de famille resté à « … » (le schéma du prompt en montre trois) ne s'affiche ni sur la carte « ta marge de progrès », ni dans le profil,
       ni dans l'e-mail : ses champs provisoires passent à "", et un conseil vide disparaît */
    if (Array.isArray(p.types)) p.types.forEach((t) => { if (!t || !t.conseil || typeof t.conseil !== "object") return; ["enjeu", "geste", "prompt"].forEach((k) => { t.conseil[k] = ecrit(t.conseil[k]); }); if (!t.conseil.enjeu && !t.conseil.geste && !t.conseil.prompt) delete t.conseil; });
  }
  const h = D && D.heures;
  if (h && typeof h === "object") { borne(h, "total", 8784); borne(h, "jours_actifs", 366); if (h.estimation && typeof h.estimation === "object") ["retenue", "basse", "haute"].forEach((k) => borne(h.estimation, k, 8784)); }
  if (D && D.calendrier) { borne(D.calendrier, "n", 366); borne(D.calendrier, "serie_max", 366); }
  if (D && D.recus) ["merci", "stp", "desole", "raison", "questions", "interruptions", "jurons"].forEach((k) => borne(D.recus, k, 1e7));
  if (D && D.flop) borne(D.flop, "n", 1000);
  return D;
};
const aboutisDe = (D) => {
  let A = D && D.aboutis;
  if (A && Array.isArray(A.categories)) A = { ...A, categories: A.categories.filter((c) => c && typeof c.nom === "string" && c.nom.trim() && nombreOu(c.n) != null && +c.n > 0).map((c) => ({ ...c, n: +c.n })) };
  if (!A || !Array.isArray(A.categories) || !A.categories.length) return null;
  A.total = nombreOu(A.total) != null && +A.total > 0 ? +A.total : A.categories.reduce((t, c) => t + c.n, 0);
  return A;
};
const profilDe = (p) => {
  const parts = typeof p.titre === "string" ? sansAccent(p.titre).split(/\s*-\s*/).map(idFamille) : [];
  if (parts.length && parts.length <= 2 && parts.every(Boolean) && new Set(parts).size === parts.length) return parts.map((x) => FAMILLES_WRAP[x]).join("-");
  const fortes = (Array.isArray(p.types) ? p.types : []).filter((t) => t && t.actif && Object.hasOwn(FAMILLES_WRAP, t.id)).sort((a, b) => (b.appels || 0) - (a.appels || 0)).slice(0, 2);
  return fortes.length ? fortes.map((t) => FAMILLES_WRAP[t.id]).join("-") : undefined;
};
/* ce que tu fais le mieux et le moins bien (retouche du 2026-12-04) : rien d'inventé, tout vient des familles du profil (appels mesurés par le script,
   conversations estimées par Claude) ; le point fort est la famille active la plus forte, le point faible la plus discrète des familles en retrait,
   de préférence une famille entamée qui a son conseil, pour que la carte dise aussi par où commencer */
const forcesDe = (d) => {
  const fam = ((d && d.profil && d.profil.types) || []).filter((t) => t && t.nom && typeof t.appels === "number" && isFinite(t.appels));
  const fort = fam.filter((t) => t.actif && t.appels > 0).sort((a, b) => b.appels - a.appels)[0] || null;
  const retrait = fam.filter((t) => !t.actif && t !== fort), parAppels = (a, b) => a.appels - b.appels;
  const faible = retrait.filter((t) => !t.verrouille && t.conseil).sort(parAppels)[0] || retrait.filter((t) => t.conseil).sort(parAppels)[0] || retrait.sort(parAppels)[0] || null;
  return { fort, faible, outils: !!(d && d.profil && d.profil.appels_outils != null) };
};
/* un message favori tel qu'il s'affiche : en minuscules, sauf « ok », qui s'écrit OK */
const messageAffiche = (t) => { const m = txt(t).trim().toLowerCase(); return /^(ok|okay)$/.test(m) ? "OK" : m; };
/* les tokens brûlés : le total mesuré du bloc contexte, sinon celui des heures (les deux viennent du même calcul dans le script) */
const tokensBrules = (d) => { const c = d && d.contexte, h = d && d.heures, v = c && c.brules_milliards != null ? +c.brules_milliards : h && h.tokens_milliards != null ? +h.tokens_milliards : NaN; return isFinite(v) && v > 0 ? v : null; };
const resultatDe = (d) => {
  normaliser(d);
  const h = d.heures || {}, K = d.calendrier || {}, R = d.rythme || {}, RC = d.recus || {}, Cp = d.compteurs || {}, A = aboutisDe(d);
  const pub = A && A.categories[0].id === "publie" ? A.categories[0].n : null;
  const moisActifs = Array.isArray(K.jours_actifs) && K.jours_actifs.length ? new Set(K.jours_actifs.map((j) => String(j).slice(0, 7))).size : null;
  const cx = d.contexte || {}, brules = tokensBrules(d), fo = forcesDe(d);
  /* le mois n° 1 du classement, envoyé par son numéro (1 à 12) : le serveur l'écrit en toutes lettres dans la langue de l'e-mail */
  const m0 = ((d.mois && Array.isArray(d.mois.classement) && d.mois.classement) || []).filter((m) => m && typeof m.mois === "string" && numeroMois(m.mois) > 0).sort((a, b) => (+a.rang || 99) - (+b.rang || 99))[0];
  /* les six chiffres de l'e-mail, dans l'ordre des cartes (heures, jours actifs, tokens brûlés, mois n° 1, projets publiés, plus longue série), puis, pour
     un bloc maigre, les autres chiffres connus du serveur */
  const candidats = [["heures", (h.estimation && h.estimation.retenue) || h.total], ["jours_actifs", h.jours_actifs != null ? h.jours_actifs : K.n], ["tokens", brules], ["mois_top", m0 ? numeroMois(m0.mois) : null], ["aboutis", pub], ["serie_max", K.serie_max != null ? K.serie_max : R.serie && R.serie.jours], ["projets", A && A.total], ["mercis", RC.merci], ["questions", RC.questions], ["skills", Cp.skills], ["mois", moisActifs], ["connexions", d.connexions && Array.isArray(d.connexions.mcp) ? d.connexions.mcp.length : null]];
  const chiffres = [];
  /* un chiffre nul ne part jamais, et une série d'un seul jour non plus, parce qu'elle ne dit rien */
  for (const [cle, v] of candidats) { if (chiffres.length === 6) break; if (typeof v === "number" && isFinite(v) && v > 0 && (cle !== "serie_max" || v >= 2) && v <= BORNES[cle]) chiffres.push({ cle, valeur: cle === "tokens" ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10 }); }
  const profil = profilDe(d.profil || {});
  const personnage = idPersonnage(d.personnage);
  /* l'analyse de l'année, telle que les cartes et les sections la montrent ; un texte provisoire ou vide ne part pas */
  const libre = (s) => { const t = ecrit(s); return t ? sansAdresse(t).slice(0, 500) : ""; };
  const P0 = d.profil || {}, TA = d.titre_annee || {}, C = d.conclusion || {};
  const sur = entierBorne(P0.sur, 2, 10) || 5, nv = entierBorne(P0.niveau, 1, sur), verdict = libre(P0.verdict);
  const annee = libre(TA.titre) ? { titre: libre(TA.titre), ...(libre(TA.legende) ? { legende: libre(TA.legende) } : {}) } : null;
  const raison = personnage ? libre(d.personnage.raison) : "";
  const famille = (t) => t && (idFamille(txt(t.id)) || idFamille(txt(t.nom)));
  const geste = fo.faible && fo.faible.conseil ? libre(fo.faible.conseil.geste) : "";
  const forces = { ...(famille(fo.fort) ? { fort: { famille: famille(fo.fort), n: Math.round(fo.fort.appels) } } : {}), ...(famille(fo.faible) ? { faible: { famille: famille(fo.faible), n: Math.max(0, Math.round(fo.faible.appels)), ...(geste ? { geste } : {}) } } : {}) };
  const pistes = (Array.isArray(C.mettre_en_place) && C.mettre_en_place.length ? C.mettre_en_place : Array.isArray(C.recommandations) ? C.recommandations : []);
  const suite = pistes.map((x) => x && typeof x === "object" && libre(x.titre) ? { titre: libre(x.titre), ...(libre(x.texte) ? { texte: libre(x.texte) } : {}) } : null).filter(Boolean).slice(0, 3);
  const analyse = { ...(verdict ? { verdict } : {}), ...(annee ? { annee } : {}), ...(raison ? { personnage_raison: raison } : {}), ...(nv ? { niveau: { n: nv, sur } } : {}), ...(forces.fort || forces.faible ? { forces: { unite: fo.outils ? "appels" : "conversations", ...forces } } : {}), ...(suite.length ? { suite } : {}) };
  /* les cartes du 2026-12-04 : tokens brûlés, remplissage et compactions de la fenêtre de contexte, top des messages, point fort et point faible */
  const top = ((d.messages_favoris && d.messages_favoris.top) || []).filter((x) => x && txt(x.texte).trim() && +x.n > 0).slice(0, 5).map((x) => ({ texte: messageAffiche(x.texte).slice(0, 40), n: Math.round(+x.n) }));
  const cartes = { ...(brules != null ? { tokens_brules_milliards: Math.round(brules * 100) / 100 } : {}), ...(typeof cx.remplissage_moyen === "number" ? { contexte_remplissage: Math.round(cx.remplissage_moyen) } : {}), ...(typeof cx.compactions === "number" ? { contexte_compactions: cx.compactions } : {}), ...(top.length >= 3 ? { top_messages: top } : {}), ...(fo.fort ? { point_fort: fo.fort.id || fo.fort.nom } : {}), ...(fo.faible ? { point_faible: fo.faible.id || fo.faible.nom } : {}) };
  return { ...(profil ? { profil } : {}), ...(personnage ? { personnage } : {}), chiffres, conseils: conseilsDe(d).map((c) => c.sujet), ...cartes, ...analyse };
};

/* la langue du Wrapped (retour d'Opaline du 2026-12-04, « attention aux traductions ») : un bloc écrit en français et lu sur la page anglaise, ou l'inverse,
   montrait le texte de Claude dans l'autre langue, comme « Bâtisseur-connecté » et son verdict sous « with Claude this year. ». localiser rend une copie du
   bloc pour la page, les cartes et l'e-mail : les valeurs connues (familles, titre du profil, statuts des projets, personnage, mois, jours, heures, durées,
   dates et période) se disent dans la langue de la page, et le texte libre que Claude a écrit dans l'autre langue laisse la place à un texte de la page,
   jamais à une case vide : la phrase des familles du titre pour le verdict, les mots génériques de chaque famille pour ses outils, la table CONSEILS pour
   les gestes des familles et les habitudes à prendre, le projet n° 1 pour le titre de l'année, la raison type du personnage et le texte par défaut des
   cartes qui en ont un (succès, flop). Les notes, les sources et les prompts écrits dans l'autre langue ne s'affichent pas, et les mots de la personne
   (ses noms de projets, sa première demande, ses messages favoris) restent tels qu'elle les a écrits. Le bloc gardé dans le navigateur et celui qui part
   pour l'étude ne changent pas. */
const LANGUE_PAGE = EN ? "en" : "fr", AUTRE_LANGUE = EN ? "fr" : "en";
const enPage = (paire) => paire[EN ? 1 : 0];
/* la langue d'un texte, à ses petits mots et à ses accents ; null quand rien ne la trahit (un nom d'outil, une liste de projets, une date en chiffres) */
const MOTS_FR = new Set("le la les l des du de et où tu ton ta tes toi un une pour avec sans dans sur au aux ce cette ces qui que qu est sont pas mais fois jour jours mois heure heures dont depuis entre chez par mon ma mes il elle ils nous vous leur son sa ses ne se j n tout tous très plutôt encore déjà".split(" "));
const MOTS_EN = new Set("the and of to in at by for from with without your you my it its is are was were this that these those than not into over per times once twice day days hour hours month months week weeks which who what when while".split(" "));
const marques = (s) => { let f = 0, e = 0; for (const m of String(s == null ? "" : s).toLowerCase().split(/[^a-zà-öø-ÿœæ]+/)) { if (!m) continue; if (MOTS_FR.has(m) || /[àâçéèêëîïôûùüÿœæ]/.test(m)) f++; else if (MOTS_EN.has(m)) e++; } return { page: EN ? e : f, autre: EN ? f : e }; };
const langueDe = (s) => { const { page, autre } = marques(s); return page > autre ? LANGUE_PAGE : autre > page ? AUTRE_LANGUE : null; };
/* une vraie phrase de l'autre langue, au moins deux petits mots à elle : un nom de projet comme « Brand-my-portfolio » n'en est pas une */
const phraseAutre = (s) => { const { page, autre } = marques(s); return autre >= 2 && autre > page; };
/* une phrase de l'autre langue se reconnaît à ses pronoms et à ses verbes, qu'un nom de projet (« Redesign of the website ») n'a presque jamais */
const phraseDeLAutre = (s) => (EN ? /\b(tu|ton|ta|tes|est|sont|pas|aucun|aucune|rien|dont|sans|depuis|plus)\b/i : /\b(you|your|is|are|was|were|none|nothing|since|without|than|which)\b/i).test(s);
/* la langue du bloc : son champ langue (le prompt le pose depuis le 2026-12-04, l'export mesuré aussi), sinon l'ensemble de ses textes, hors identifiants et noms */
const textesDe = (o, l = []) => { if (l.length > 800) return l; if (typeof o === "string") l.push(o); else if (Array.isArray(o)) o.forEach((x) => textesDe(x, l)); else if (o && typeof o === "object") Object.keys(o).forEach((k) => { if (!/^(id|sujet|type|secteur|image|nom|projet|_lisezmoi)$/.test(k)) textesDe(o[k], l); }); return l; };
const langueBloc = (D) => { const l = sansAccent(txt(D && (D.langue || D.lang || D.language))).slice(0, 2); return l === "fr" || l === "en" ? l : langueDe(textesDe(D).join(" ")); };
/* les sept familles dans les deux langues (les noms anglais sont ceux du prompt anglais et de data.en.json), les mots génériques de leurs outils (le schéma des
   deux prompts) et ce qu'en dit le verdict de remplacement, qui ne parle que des familles du titre, donc de familles vraiment actives */
const NOMS_FAMILLES = { batisseur: ["Bâtisseur", "Builder"], explorateur: ["Explorateur", "Explorer"], connecte: ["Connecté", "Connector"], orchestrateur: ["Orchestrateur", "Orchestrator"], planificateur: ["Planificateur", "Planner"], automatise: ["Automatisé", "Automator"], parallele: ["Parallèle", "Multitasker"] };
const OUTILS_FAMILLES = { batisseur: ["textes, code, visuels", "texts, code, visuals"], explorateur: ["recherche, lectures, comparatifs", "research, reading, comparisons"], connecte: ["fichiers, intégrations", "files, integrations"], orchestrateur: ["tâches déléguées", "delegated tasks"], planificateur: ["plans avant d'agir", "plans before acting"], automatise: ["routines", "routines"], parallele: ["plusieurs chantiers à la fois", "several projects at once"] };
const VERDICTS_FAMILLES = { batisseur: ["tu produis des livrables", "you produce deliverables"], explorateur: ["tu cherches, compares et lis", "you search, compare and read"], connecte: ["tu branches tes outils et tes fichiers", "you plug in your tools and files"], orchestrateur: ["tu délègues des tâches entières", "you hand over whole tasks"], planificateur: ["tu fais le plan avant d'agir", "you make the plan before acting"], automatise: ["tu as des routines qui tournent sans toi", "you have routines that run without you"], parallele: ["tu mènes plusieurs chantiers à la fois", "you run several projects at once"] };
/* une liste de noms d'outils (« Edit, Write, Bash », « Cron, ScheduleWakeup ») se lit dans les deux langues : chaque élément est un seul mot à majuscule, à chiffre ou à signe */
const nomsOutils = (s) => String(s).split(/\s*,\s*/).every((x) => /^\S+$/.test(x) && /[A-Z0-9_./:-]/.test(x));
const STATUTS_PROJETS = { publie: ["Publiés", "Published"], "en-cours": ["En cours", "In progress"], pause: ["En pause", "On pause"], archive: ["Archivés", "Archived"], idee: ["Idées", "Ideas"], idees: ["Idées", "Ideas"], "non-classe": ["Non classé", "Unsorted"] };
const idStatut = (c) => { if (Object.hasOwn(STATUTS_PROJETS, txt(c.id))) return c.id; const n = sansAccent(txt(c.nom)); return Object.keys(STATUTS_PROJETS).find((k) => STATUTS_PROJETS[k].some((x) => sansAccent(x) === n)) || null; };
const CHAMPS_FICHE = [["Statut", "Status"], ["Client", "Client"], ["Prochaine étape", "Next step"], ["Stack dominante", "Main stack"], ["Budget consommé", "Budget used"], ["Équipe", "Team"], ["Échéance", "Deadline"]];
const champFiche = (c) => { const n = sansAccent(txt(c)); const p = CHAMPS_FICHE.find((x) => x.some((y) => sansAccent(y) === n)); return p ? enPage(p) : null; };
/* la raison type de chaque personnage, tirée de sa définition dans le prompt (« ce qui domine dans mes messages ») */
const RAISONS_PERSONNAGES = { "oui-oui": ["Les « oui », les « ok » et les « vas-y » reviennent plus que tout le reste dans tes messages.", "“Yes”, “ok” and “go ahead” come up more than anything else in your messages."], perfectionniste: ["Les « corrige » et les « refais » reviennent plus que tout le reste dans tes messages.", "“Fix it” and “redo it” come up more than anything else in your messages."], enqueteur: ["Tes questions reviennent plus que tout le reste dans tes messages.", "Your questions come up more than anything else in your messages."], diplomate: ["Tes mercis et tes « s'il te plaît » reviennent plus que tout le reste dans tes messages.", "Your thank-yous and pleases come up more than anything else in your messages."], volcan: ["Tes jurons reviennent plus que tout le reste dans tes messages.", "Your swear words come up more than anything else in your messages."] };
/* les moments du rythme : les anciens libellés anglais se ramènent aux clés françaises que la table HORAIRE du rendu connaît dans les deux langues */
const HORAIRES_ANGLAIS = { "mostly at night": "plutôt la nuit", "mostly early in the morning": "plutôt tôt le matin", "mostly in the morning": "plutôt le matin", "mostly in the afternoon": "plutôt l'après-midi", "mostly in the evening": "plutôt le soir" };
const HORAIRES_FRANCAIS = new Set(["oiseau de nuit", "lève-tôt", "du matin", "de l'après-midi", "du soir", "plutôt la nuit", "plutôt tôt le matin", "plutôt le matin", "plutôt l'après-midi", "plutôt le soir"]);
/* les sujets de la table CONSEILS qui font avancer chaque famille, côté Claude Code et côté claude.ai, du plus proche au plus large, puis les habitudes
   génériques qui remplacent celles de Claude */
const CONSEIL_FAMILLE = {
  code: { batisseur: ["claude-md", "skills-claude-code", "bonnes-pratiques-claude-code"], explorateur: ["bonnes-pratiques-claude-code", "styles-de-sortie", "claude-md"], connecte: ["mcp", "skills-claude-code"], orchestrateur: ["sous-agents", "skills-claude-code", "worktrees"], planificateur: ["mode-plan", "claude-md", "bonnes-pratiques-claude-code"], automatise: ["hooks", "skills-claude-code", "claude-md"], parallele: ["worktrees", "sous-agents", "bonnes-pratiques-claude-code"] },
  web: { batisseur: ["artefacts", "skills", "prompts"], explorateur: ["recherche-web", "recherche-approfondie", "prompts"], connecte: ["connecteurs", "claude-chrome", "projets"], orchestrateur: ["recherche-approfondie", "projets", "skills"], planificateur: ["prompts", "projets", "artefacts"], automatise: ["skills", "projets", "claude-chrome"], parallele: ["projets", "memoire", "artefacts"] }
};
const HABITUDES = { code: ["claude-md", "bonnes-pratiques-claude-code", "skills-claude-code", "mode-plan", "sous-agents", "hooks", "worktrees", "mcp", "styles-de-sortie"], web: ["projets", "artefacts", "recherche-approfondie", "connecteurs", "skills", "prompts", "recherche-web", "claude-chrome"] };
/* le premier geste d'un conseil de la table : sa consigne jusqu'à « puis » (« then » en anglais), sans les accents graves du code */
const premierGeste = (c) => { const t = txt(c && c.comment).split(/,\s+(?:puis|then)\s+/)[0].replace(/`/g, "").trim(); return t ? cap(t).replace(/[.!]?$/, ".") : ""; };
/* les dates, heures et durées en mots, lues dans les deux langues et réécrites dans celle de la page */
const MOIS_SA = MOIS_FR.map(sansAccent), MOIS_RE = [...MOIS_SA, ...MOIS_EN].sort((a, b) => b.length - a.length).join("|");
const numMois = (m) => (MOIS_SA.indexOf(m) + 1) || (MOIS_EN.indexOf(m) + 1);
const JOURS_FR = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], JOURS_EN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const jourEnPage = (s) => { const t = sansAccent(s).replace(/s$/, ""), i = JOURS_FR.indexOf(t) >= 0 ? JOURS_FR.indexOf(t) : JOURS_EN.findIndex((j) => j.toLowerCase() === t); return i >= 0 ? (EN ? JOURS_EN : JOURS_FR)[i] : null; };
/* « 19 novembre », « le 19 novembre 2026 », « mi-mars », « fin avril », « novembre 2026 », et « November 19, 2026 », « mid-March », « late April » */
const lireDate = (s) => {
  const t = sansAccent(s).replace(/\s+/g, " ").replace(/\.$/, ""), art = /^(le|on|in) /.test(t), u = t.replace(/^(le|on|in) /, "");
  const ok = (j, m) => m >= 1 && j >= 0 && j <= 31;
  let x = u.match(new RegExp(`^(\\d{1,2})(?:er|st|nd|rd|th)? (${MOIS_RE})(?:,? (\\d{4}))?$`));
  if (x && ok(+x[1], numMois(x[2])) && +x[1] > 0) return { j: +x[1], m: numMois(x[2]), a: x[3] || "", art };
  x = u.match(new RegExp(`^(${MOIS_RE}) (\\d{1,2})(?:st|nd|rd|th)?(?:,? (\\d{4}))?$`));
  if (x && ok(+x[2], numMois(x[1])) && +x[2] > 0) return { j: +x[2], m: numMois(x[1]), a: x[3] || "", art };
  x = u.match(new RegExp(`^(mi-|mi |mid-|mid |fin (?:de |d')?|late |end of |debut (?:de |d')?|early )?(${MOIS_RE})(?:,? (\\d{4}))?$`));
  if (x) return { j: 0, m: numMois(x[2]), a: x[3] || "", q: x[1] ? (/^mi/.test(x[1]) ? "mi" : /^(fin|late|end)/.test(x[1]) ? "fin" : "debut") : "", art };
  return null;
};
const dateEnPage = (p, article = false) => {
  const mois = EN ? MOIS_PAGE[p.m - 1] : MOIS_FR[p.m - 1];
  if (p.j) return EN ? `${article ? "on " : ""}${mois} ${p.j}${p.a ? `, ${p.a}` : ""}` : `${article ? "le " : ""}${p.j === 1 ? "1er" : p.j} ${mois}${p.a ? ` ${p.a}` : ""}`;
  const q = (EN ? { mi: "mid-", fin: "late ", debut: "early " } : { mi: "mi-", fin: "fin ", debut: "début " })[p.q] || "";
  return `${article && EN ? "in " : ""}${q}${mois}${p.a ? ` ${p.a}` : ""}`;
};
/* « 21 h », « 9 h 30 », « 14:34 », « 9 pm », « 9:30 am » */
const lireHeure = (s) => {
  const t = sansAccent(s).replace(/\s+/g, " "); let x, h, mn;
  if ((x = t.match(/^(\d{1,2}) ?h(?: ?(\d{2}))?$/))) [h, mn] = [+x[1], +(x[2] || 0)];
  else if ((x = t.match(/^(\d{1,2})(?::(\d{2}))? ?(a\.?m\.?|p\.?m\.?)$/))) [h, mn] = [(+x[1] % 12) + (/^p/.test(x[3]) ? 12 : 0), +(x[2] || 0)];
  else if ((x = t.match(/^(\d{1,2}):(\d{2})$/))) [h, mn] = [+x[1], +x[2]];
  return h != null && h < 24 && mn < 60 ? { h, mn } : null;
};
const heureEnPage = (x) => (EN ? `${x.h % 12 || 12}${x.mn ? `:${String(x.mn).padStart(2, "0")}` : ""} ${x.h < 12 ? "am" : "pm"}` : `${x.h} h${x.mn ? ` ${String(x.mn).padStart(2, "0")}` : ""}`);
/* « 2 h 16 », « 3 h », « 45 min », et « 2h 16m », « 3h » */
const dureeEnPage = (s) => {
  const t = sansAccent(s).replace(/\s+/g, " "); let x = t.match(/^(\d{1,3}) ?h(?: ?(\d{1,2}) ?(?:m|min|mn)?)?$/);
  if (x) { const h = +x[1], mn = +(x[2] || 0); return mn > 59 ? null : EN ? `${h}h${mn ? ` ${mn}m` : ""}` : `${h} h${mn ? ` ${String(mn).padStart(2, "0")}` : ""}`; }
  x = t.match(/^(\d{1,3}) ?(?:min|mn|minutes?)$/); return x ? `${+x[1]} min` : null;
};
/* un moment fait de morceaux séparés par des virgules (« le 19 novembre, de 14 h 34 à 16 h 50 », « late April, while wrapping up the annual report ») : chaque
   morceau connu passe dans la langue de la page, un morceau de texte libre dans l'autre langue s'en va, et rien ne reste si le premier ne se lit pas */
const momentEnPage = (s, etranger) => {
  if (typeof s !== "string" || !s.trim()) return s;
  const out = [];
  for (const brut of s.trim().split(/,\s+(?!\d{4}\b)/)) {
    const d = lireDate(brut), h = !d && lireHeure(brut), pl = !d && !h && sansAccent(brut).match(/^(?:de|from) (.+?) (?:a|to) (.+)$/), h1 = pl && lireHeure(pl[1]), h2 = pl && lireHeure(pl[2]);
    if (d) out.push(dateEnPage(d, d.art));
    else if (h) out.push(heureEnPage(h));
    else if (h1 && h2) out.push(EN ? `from ${heureEnPage(h1)} to ${heureEnPage(h2)}` : `de ${heureEnPage(h1)} à ${heureEnPage(h2)}`);
    else if (!etranger(brut)) out.push(brut.trim());
    else if (!out.length) return null;
  }
  return out.join(", ");
};
/* la période : ses deux bouts en mots quand ils se lisent, sinon les dates du et au du bloc, sinon son année */
const periodeEnPage = (pe, etranger) => {
  const lib = txt(pe.libelle).trim(), bouts = lib.split(/\s*(?:→|->)\s*/).filter(Boolean), ds = bouts.map(lireDate);
  if (bouts.length && bouts.length <= 2 && ds.every(Boolean)) return ds.map((d) => dateEnPage(d)).join(" → ");
  const iso = (x) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(txt(x)); return m && +m[2] >= 1 && +m[2] <= 12 ? { j: +m[3], m: +m[2], a: m[1] } : null; };
  const du = iso(pe.du), au = iso(pe.au);
  if (lib && !etranger(lib)) return lib;
  if (du && au) return `${dateEnPage({ ...du, a: du.a === au.a ? "" : du.a })} → ${dateEnPage(au)}`;
  return du || au ? (au || du).a : null;
};
const localiser = (D) => {
  if (!D || typeof D !== "object" || Array.isArray(D)) return D;
  const C = JSON.parse(JSON.stringify(D)), dehors = langueBloc(C) === AUTRE_LANGUE;
  /* dans un bloc écrit dans l'autre langue, un texte libre s'en va dès que rien ne dit qu'il est dans celle de la page ; dans un bloc de la langue de la page,
     seule une vraie phrase de l'autre langue s'en va */
  const etranger = (s) => (dehors ? langueDe(s) !== LANGUE_PAGE : phraseAutre(s));
  const garde = (s) => (typeof s === "string" && s.trim() && !etranger(s) ? s : null);
  /* une précision entre parenthèses écrite dans l'autre langue (« Playwright (navigateur) », « Monthly newsletter (nine issues) ») s'en va, le nom reste */
  const sansParentheseEtrangere = (s) => s.replace(/\s*\(([^()]*)\)/g, (m, dedans) => (/[a-zà-ÿ]{3}/i.test(dedans) && etranger(dedans) ? "" : m)).trim();
  const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null), liste = (x) => (Array.isArray(x) ? x.filter(obj) : []);
  const P0 = obj(C.profil), code = /claude code/i.test(txt(C.interface)) || (P0 && P0.appels_outils != null) ? "code" : "web", sujetsBloc = new Set(conseilsDe(C).map((c) => c.sujet)), sujetsFamilles = new Set();
  if (obj(C.periode)) C.periode.libelle = periodeEnPage(C.periode, etranger);
  /* le profil : les noms des familles, le titre et le second profil par leurs identifiants, puis le texte de Claude */
  if (P0) {
    const types = liste(P0.types);
    types.forEach((t) => {
      const id = idFamille(txt(t.id)) || idFamille(txt(t.nom));
      if (id) t.nom = enPage(NOMS_FAMILLES[id]);
      if (typeof t.description === "string" && t.description.trim() && etranger(t.description)) t.description = "";
      if (id && typeof t.outils === "string" && t.outils.trim() && !nomsOutils(t.outils) && etranger(t.outils)) t.outils = enPage(OUTILS_FAMILLES[id]);
      const c = obj(t.conseil);
      if (c && [c.geste, c.enjeu].some((x) => typeof x === "string" && x.trim() && etranger(x))) {
        /* la famille garde un conseil, pour que « ce que tu fais le moins bien » reste la même famille ; son sujet est le plus proche que ni la section des
           conseils ni une autre famille ne montre déjà, et le premier de sa liste en dernier recours */
        const sujets = (id && CONSEIL_FAMILLE[code][id]) || [], k = sujets.find((x) => !sujetsBloc.has(x) && !sujetsFamilles.has(x)) || sujets[0], tc = k && CONSEILS[k];
        if (tc) { sujetsFamilles.add(k); t.conseil = { enjeu: tc.pourquoi, geste: premierGeste(tc), sujet: k }; } else delete t.conseil;
      }
    });
    const ids = typeof P0.titre === "string" ? sansAccent(P0.titre).split(/\s*-\s*/).map(idFamille) : [];
    const fortes = types.filter((t) => t.actif && idFamille(txt(t.id))).sort((a, b) => (+b.appels || 0) - (+a.appels || 0)).slice(0, 2).map((t) => idFamille(txt(t.id)));
    const titre = ids.length && ids.length <= 2 && ids.every(Boolean) ? ids : txt(P0.titre).trim() && etranger(P0.titre) ? fortes : null;
    if (titre && titre.length) P0.titre = titre.map((x) => enPage(NOMS_FAMILLES[x])).join("-");
    if (P0.second != null) { const s2 = idFamille(txt(P0.second)); P0.second = s2 ? enPage(NOMS_FAMILLES[s2]) : /^(aucun|none)$/i.test(txt(P0.second).trim()) ? P0.second : garde(P0.second); }
    if (P0.badge != null) P0.badge = garde(P0.badge);
    if (typeof P0.verdict === "string" && P0.verdict.trim() && etranger(P0.verdict)) {
      const v = (titre || []).filter((x) => VERDICTS_FAMILLES[x]).map((x) => enPage(VERDICTS_FAMILLES[x]));
      P0.verdict = v.length ? (EN ? `With Claude, ${v.join(", and ")}.` : `Avec Claude, ${v.join(", et ")}.`) : null;
    }
  }
  const P = obj(C.projets);
  if (P) {
    liste(P.top5).forEach((x) => { const r = sansAccent(txt(x.role)); if (r === "ta conversation" || r === "your conversation") x.role = EN ? "your conversation" : "ta conversation"; else if (x.role != null) x.role = garde(x.role); });
    ["libelle_atelier", "libelle_produit"].forEach((k) => { if (P[k] != null) P[k] = garde(P[k]); });
  }
  if (obj(C.mois)) liste(C.mois.classement).forEach((m) => { const d = typeof m.mois === "string" && lireDate(m.mois); if (d && !d.j) m.mois = dateEnPage(d); });
  /* les statuts des projets par leur identifiant ; une liste de projets écrite en phrase dans l'autre langue s'efface, la colonne garde son nom et son nombre */
  if (obj(C.aboutis)) liste(C.aboutis.categories).forEach((c) => {
    const k = idStatut(c);
    if (k) c.nom = enPage(STATUTS_PROJETS[k]); else if (typeof c.nom === "string" && c.nom.trim() && etranger(c.nom)) c.nom = EN ? "Other" : "Autres";
    if (typeof c.projets === "string") c.projets = phraseDeLAutre(c.projets) && etranger(c.projets) ? "" : sansParentheseEtrangere(c.projets);
  });
  const R = obj(C.rythme);
  if (R) {
    if (typeof R.jour_semaine === "string") R.jour_semaine = jourEnPage(R.jour_semaine) || garde(R.jour_semaine);
    const hp = obj(R.heure_pic), jp = obj(R.jour_pic), pl = obj(R.plus_longue), jr = obj(R.jour_record_tokens);
    if (hp && typeof hp.heure === "string") { const h = lireHeure(hp.heure); if (h) hp.heure = heureEnPage(h); }
    if (jp && typeof jp.date === "string") jp.date = momentEnPage(jp.date, etranger);
    if (pl) { if (typeof pl.duree === "string") pl.duree = dureeEnPage(pl.duree) || garde(pl.duree); if (typeof pl.quand === "string") pl.quand = momentEnPage(pl.quand, etranger) || ""; }
    if (jr && typeof jr.date === "string") jr.date = momentEnPage(jr.date, etranger);
    if (typeof R.horaire === "string") { const hz = R.horaire.trim().toLowerCase(); R.horaire = HORAIRES_ANGLAIS[hz] || (HORAIRES_FRANCAIS.has(hz) ? hz : garde(R.horaire)); }
  }
  const PP = obj(C.premier_prompt); if (PP && typeof PP.date === "string") PP.date = momentEnPage(PP.date, etranger);
  /* les cartes du récit : un titre par défaut redevient celui de la page, et un succès dont le « quoi » est dans l'autre langue se nomme par son projet */
  const SU = obj(C.succes);
  if (SU) {
    if (typeof SU.titre === "string" && /^(ton plus gros succes|your biggest win)$/.test(sansAccent(SU.titre).replace(/[.!]$/, ""))) SU.titre = null; else if (SU.titre != null) SU.titre = garde(SU.titre);
    if (SU.texte != null) SU.texte = garde(SU.texte);
    if (SU.quoi != null) SU.quoi = garde(SU.quoi) || (typeof SU.projet === "string" && SU.projet.trim() ? SU.projet : null);
  }
  const F = obj(C.flop); if (F) ["court", "conseil", "texte", "verdict"].forEach((k) => { if (F[k] != null) F[k] = garde(F[k]); });
  const PG = obj(C.personnage);
  if (PG) { const k = idPersonnage(PG); if (k) PG.titre = enPage(PERSONNAGES[k]); else if (PG.titre != null) PG.titre = garde(PG.titre); if (PG.raison != null) PG.raison = garde(PG.raison) || (k ? enPage(RAISONS_PERSONNAGES[k]) : null); }
  /* le titre de l'année : écrit dans l'autre langue, il prend le nom du projet n° 1 et une phrase de la page sur ses jours, sinon le profil et son verdict */
  const T = obj(C.titre_annee);
  if (T && [T.titre, T.legende].some((x) => typeof x === "string" && x.trim() && etranger(x))) {
    const top = liste(P && P.top5).find((x) => txt(x.nom).trim()), jours = top && +top.jours > 0 ? +top.jours : 0;
    if (top) { T.titre = top.nom; T.legende = EN ? `${top.nom} took the biggest share of your year with Claude${jours ? `, over ${fr(jours)} active day${jours === 1 ? "" : "s"}` : ""}.` : `${top.nom} a pris la plus grande part de ton année avec Claude${jours ? `, sur ${fr(jours)} jour${jours > 1 ? "s" : ""} actif${jours > 1 ? "s" : ""}` : ""}.`; }
    else if (P0 && P0.titre && P0.verdict) { T.titre = P0.titre; T.legende = P0.verdict; }
    else { T.titre = null; T.legende = null; }
  }
  if (T && Array.isArray(T.fiche)) T.fiche = liste(T.fiche).map((f) => ({ champ: champFiche(f.champ) || garde(f.champ), valeur: garde(f.valeur) })).filter((f) => f.champ && f.valeur);
  /* l'an prochain : une habitude écrite dans l'autre langue laisse sa place à un sujet de la table CONSEILS que le Wrapped ne montre pas déjà ailleurs */
  const CC = obj(C.conclusion);
  if (CC) {
    const pris = new Set([...conseilsDe(C).map((c) => c.sujet), ...liste(P0 && P0.types).map((t) => t.conseil && t.conseil.sujet).filter(Boolean)]);
    const pioche = () => { const k = HABITUDES[code].find((x) => !pris.has(x)); if (k) pris.add(k); return k; };
    const pistes = (l) => liste(l).map((x) => (garde(x.titre) && garde(x.texte) ? x : ((k) => (k ? { titre: CONSEILS[k].titre, texte: CONSEILS[k].pourquoi } : null))(pioche()))).filter(Boolean);
    if (Array.isArray(CC.mettre_en_place)) CC.mettre_en_place = pistes(CC.mettre_en_place);
    if (Array.isArray(CC.recommandations)) CC.recommandations = pistes(CC.recommandations);
    if (Array.isArray(CC.objectifs_fixes)) CC.objectifs_fixes = liste(CC.objectifs_fixes).filter((o) => txt(o.projet).trim()).map((o) => { const iso = /\d{4}-\d{2}-\d{2}/.exec(txt(o.echeance)); return { ...o, texte: garde(o.texte), echeance: garde(o.echeance) || (iso ? iso[0] : null), sert_a: garde(o.sert_a) }; }).filter((o) => o.texte || o.echeance || o.sert_a);
  }
  liste(C.conseils).forEach((c) => { if (c.pourquoi != null) c.pourquoi = garde(c.pourquoi) || ""; });
  /* les outils : leur description dans l'autre langue laisse la place à celle de la table DESC, et une précision entre parenthèses (« Playwright (navigateur) ») s'en va */
  const outil = (x) => { if (x.desc != null) x.desc = garde(x.desc); if (typeof x.nom === "string") x.nom = sansParentheseEtrangere(x.nom) || x.nom; };
  ["skills", "agents"].forEach((k) => { if (obj(C[k])) liste(C[k].top).forEach(outil); });
  if (obj(C.connexions)) ["mcp", "outils", "cli"].forEach((k) => liste(C.connexions[k]).forEach(outil));
  const Cp = obj(C.compteurs);
  if (Cp) { if (Cp.titre != null) Cp.titre = garde(Cp.titre); if (Array.isArray(Cp.lignes)) { Cp.lignes = Cp.lignes.filter((l) => Array.isArray(l) && garde(txt(l[0]))); if (!Cp.lignes.length) delete Cp.lignes; } }
  /* les notes, sources, méthodes et prompts de tout le bloc : un mot de statut (« compté », « estimated ») et la source de l'export restent, le reste suit garde */
  const NOTES = new Set(["limite", "limite_generale", "source", "methode", "prompt", "prompt_pause", "note", "legende", "contexte", "niveau_5", "a_definir_note"]);
  const passe = (o, prof = 0) => {
    if (prof > 6) return; if (Array.isArray(o)) { o.forEach((x) => passe(x, prof + 1)); return; } if (!obj(o)) return;
    for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === "string") { if (NOTES.has(k) && !Object.hasOwn(STATUTS, v.trim().toLowerCase()) && v !== "export claude.ai") o[k] = garde(v); } else passe(v, prof + 1); }
  };
  passe(C);
  return C;
};

/* l'identifiant d'une carte, tiré de sa catégorie en français (« le début » donne le-debut, « le projet n° 1 » le-projet-n-1) : la page l'envoie avec chaque
   image de l'e-mail, et le serveur en tire le nom du fichier joint dans la langue de l'e-mail, d'après sa propre liste */
const idCarte = (cat) => String(cat).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/* les cartes du Wrapped, tirées d'un bloc : la page s'en sert pour le lecteur et la story, et l'écran « ton Wrapped est prêt » pour les cartes jointes à l'e-mail,
   alors que la page montre encore l'exemple ; seules les cartes dont la donnée existe sont gardées, et une carte dont le chiffre est nul, vide ou sans
   intérêt disparaît plutôt que d'afficher un 0 ou un conseil qui n'a plus de sens (règle d'Opaline du 2026-12-04) */
function cartesDe(D) {
  normaliser(D);
  const h = D.heures || {}, est = h.estimation && h.estimation.retenue, HH = est || h.total, p = D.profil || {}, P = D.projets || {}, A = aboutisDe(D), R = D.rythme || {};
  const parExport = D.source === "export claude.ai", top = (P.top5 || [])[0] || {}, hp = R.heure_pic && R.heure_pic.heure != null ? R.heure_pic : null;
  const K = D.calendrier, F = D.flop, PP = D.premier_prompt, MO = D.modeles, RC = D.recus, EC = D.ecriture;
  /* chantier M : les messages favoris, le contexte relu, les images collées (un nombre ou { n }) et le personnage de l'année */
  const MF = D.messages_favoris, CX = D.contexte, PG = D.personnage, capN = ((c) => (typeof c === "number" ? c : c && typeof c.n === "number" ? c.n : null))(D.captures);
  /* « claude-sonnet-5-5 » devient « Sonnet 5.5 », « claude-3-5-sonnet-20241022 » devient « Sonnet 3.5 » */
  const nomModele = (n) => { const p = String(n).replace(/^claude-/, "").split("-").filter((x) => !/^\d{8}$/.test(x)); const fam = p.find((x) => /^[a-z]+$/.test(x)); const v = p.filter((x) => /^\d{1,2}$/.test(x)).join("."); return fam ? `${fam[0].toUpperCase()}${fam.slice(1)}${v ? " " + v : ""}` : String(n); };
  const hd = () => `<header><span>${$t("Claude Wrapped 2026")}</span>${MARK}</header>`;
  const ft = (cat) => `<footer><span>${esc(txt(D.periode && D.periode.libelle))}</span><span>${esc($t(cat))}</span></footer>`;
  const bars = (arr, cls = "") => { const mx = Math.max(...arr.map((a) => a[1])); return `<div class="bars ${cls}" aria-hidden="true">${arr.map(([l, v, hl]) => `<div class="bar-col ${hl ? "hl" : ""}"><i style="--h:${Math.max(0.02, v / mx).toFixed(3)}"></i><span>${esc(l)}</span></div>`).join("")}</div>`; };
  const calendrier = () => {
    const set = new Set(K.jours_actifs), mois = (EN ? ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] : ["juil", "août", "sept", "oct", "nov", "déc"]).map((l, i) => [7 + i, l]);
    return `<div class="cal" role="img" aria-label="${esc($t("{n} jours actifs de juillet à décembre", { n: K.n }))}">${mois.map(([m, l]) => { const nb = new Date(2026, m, 0).getDate(); return `<div class="cal-m"><span>${l}</span><div class="cal-g">${Array.from({ length: nb }, (_, i) => `<i class="${set.has(`2026-${String(m).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`) ? "on" : ""}"></i>`).join("")}</div></div>`; }).join("")}</div>`;
  };
  const hph = R.heures_par_heure ? Object.entries(R.heures_par_heure).map(([h, v]) => [+h % 6 === 0 ? etiquetteHeure(+h) : "", v, hp && +h === heureNum(hp.heure)]) : null;
  /* sous le chiffre d'une carte, Claude réagit : une bulle qui ne s'affiche que si le palier a une phrase */
  /* retouche du 2026-12-04 : la bulle a l'avatar de Claude (la marque du Wrapped dans une pastille) et une queue qui pointe vers lui, pareille sur toutes les cartes et dans l'export */
  const dit = (t) => (t ? bulleClaude(t) : "");
  /* une date en toutes lettres (« 19 novembre ») prend « le », une période (« fin avril », « mi-mars ») se lit telle quelle ;
     en anglais, « on November 19 », mais « in mid-March » et « in late April » */
  const leJour = (d) => (EN ? (/^(mid|early|late|end)\b/i.test(d) ? `in ${d}` : `on ${d}`) : /^\d/.test(d) ? `le ${d}` : /^mi-/.test(d) ? `à la ${d}` : d);
  const pub = A && A.categories[0] && A.categories[0].id === "publie" ? A.categories[0].n : null;
  /* le plus gros succès : le projet publié désigné dans data.json, avec ses chiffres pris dans le top 5 */
  const SU = D.succes || null, suP = SU && (P.top5 || []).find((x) => x.nom === SU.projet) || {};
  /* les cinq niveaux sur la carte du profil, chacun en entier : ceux qui sont atteints pleins, le sien en jaune */
  const echelle = (nv) => `<ol class="echelle" aria-label="${esc($t("Les cinq niveaux"))}">${NIVEAUX.map(([, nom], i) => `<li class="${i + 1 < nv ? "fait" : i + 1 === nv ? "ici" : ""}"><b>${i + 1}</b>${esc($t(nom))}</li>`).join("")}</ol>`;
  const shape = (k) => `<span class="shape ${k}" aria-hidden="true"></span>`;
  const besoin = (ok, msg) => { if (!ok) throw new Error(msg); };
  const heuresTxt = (n) => (EN ? `${n}h` : `${n} h`), milliards = EN ? "B" : "Md";
  const HHtxt = HH ? `${est ? "≈" : ""}${fr(HH, est || !(HH % 1) ? 0 : 1)}` : "";
  /* « 3 fois », « une fois » ; « 3 times », « once » */
  const fois = (n) => (EN ? (n === 1 ? "once" : `${fr(n)} times`) : n === 1 ? "une fois" : `${fr(n)} fois`);
  const defs = [
    () => ({ cat: "le début", cls: "clay", body: `<div class="body"><p class="num" style="font-size:clamp(3.2rem,10vw,4.8rem)">${"Claude<br>Wrapped<br>2026"}</p><p class="s">${$t("On regarde ton année ?")}</p></div>${shape("ring")}` }),
    () => (besoin(PP && PP.texte && PP.date, "premier prompt"), { cat: "ta première trace", cls: "dark", body: `<div class="body"><p class="t">${EN ? `Your earliest request on record dates back to ${esc(PP.date.split(",")[0])}.` : `Ta première demande retrouvée date ${((d) => (/^\d/.test(d) ? `du ${d}` : /^mi-/.test(d) ? `de la ${d}` : `de ${d}`))(esc(PP.date.split(",")[0]))}.`}</p><div class="term" aria-label="${esc($t("Premier prompt"))}"><span class="dots"><i></i><i></i><i></i></span><p><span class="ps">&gt;</span> <span class="type-in" data-text="${esc(PP.texte)}"></span><span class="cur"></span></p></div></div>` }),
    () => (besoin(HH, "heures"), { cat: "le temps passé", cls: "peach", body: `<div class="body"><p class="t">${$t("Tu as passé")}</p><p class="num">${HHtxt}</p><p class="t">${(EN ? +HH === 1 : +HH < 2) ? $t("heure avec Claude.") : $t("heures avec Claude.")}</p>${est && +h.total > 0 ? `<p class="s">${$t("{n} h mesurées, le reste estimé.", { n: fr(h.total, 1) })}</p>` : ""}${dit(blague("heures", HH, { v: HHtxt }))}</div>${shape("disc")}` }),
    () => (besoin(MO && MO.top && MO.top.length && MO.top[0].nom, "modèles"), { cat: "ton modèle", cls: "jaune", body: `<div class="body"><p class="t">${$t("Ton Claude de l'année :")}</p><p class="num" style="font-size:clamp(3rem,9vw,4.4rem)">${esc(nomModele(MO.top[0].nom))}</p>${+MO.top[0].part > 0 ? `<p class="s">${EN ? `${MO.top[0].part}% of your exchanges${MO.top[1] && MO.top[1].nom ? `, ahead of ${esc(nomModele(MO.top[1].nom))}` : ""}.` : `${MO.top[0].part} % de tes échanges${MO.top[1] && MO.top[1].nom ? `, devant ${esc(nomModele(MO.top[1].nom))}` : ""}.`}</p>` : ""}${dit(blague("modele", +MO.top[0].part > 0 ? MO.top[0].part : null, { nom: nomModele(MO.top[0].nom) }))}</div>${shape("ring")}` }),
    /* les romans gardent une décimale (138 777 mots font 1,7 roman, pas 2) ; les lignes de code restent dans la note, une idée par carte */
    () => (besoin(EC && EC.mots_claude, "mots"), { cat: "les mots", cls: "sky", body: `<div class="body"><p class="t">${$t("Claude t'a écrit")}</p><p class="num" style="font-size:clamp(2.8rem,8vw,4rem);white-space:nowrap">${fr(EC.mots_claude)}</p><p class="t">${$t("mots.")}</p><p class="s">${((r) => { const n = fr(r, r < 10 && Math.round(r * 10) % 10 ? 1 : 0), toi = EC.mots_toi ? fr(EC.mots_toi) : ""; if (EN) return r >= 1 ? `Enough to fill ${n} novel${n === "1" ? "" : "s"} of 80,000 words${toi ? `, and you wrote ${toi} back.` : "."}` : toi ? `And you wrote ${toi} back.` : ""; return r >= 1 ? `De quoi remplir ${n} roman${r >= 2 ? "s" : ""} de 80 000 mots${toi ? `, et toi, tu lui en as écrit ${toi}.` : "."}` : toi ? `Et toi, tu lui en as écrit ${toi}.` : ""; })(EC.mots_claude / 80000)}</p>${dit(blague("mots", EC.mots_claude))}</div>${shape("disc")}` }),
    /* tes manières : les gestes sont reliés par des virgules et un « et », plutôt qu'une suite de fragments ; un compte à zéro ne s'écrit pas (plus de
       « Pas un seul merci »), et sans aucun geste compté la carte disparaît ; sans merci, la phrase des gestes passe en tête de la carte */
    () => {
      const n = (v) => (Number(v) > 0 ? Number(v) : 0), RCx = RC || {};
      const merci = n(RCx.merci), questions = n(RCx.questions), stp = n(RCx.stp), coupes = n(RCx.interruptions), raison = n(RCx.raison);
      besoin(merci || questions || stp || coupes || raison, "reçus");
      const l = EN ? [questions ? `asked ${fr(questions)} question${questions === 1 ? "" : "s"}` : "", stp ? `said “please” ${fois(stp)}` : "", coupes ? `cut Claude off ${fois(coupes)}` : ""].filter(Boolean)
        : [questions ? `posé ${fr(questions)} question${questions > 1 ? "s" : ""}` : "", stp ? `dit « s'il te plaît » ${fois(stp)}` : "", coupes ? `coupé Claude ${fois(coupes)}` : ""].filter(Boolean);
      const et = EN ? " and " : " et ", debut = l.length ? `${EN ? "You" : "Tu as"} ${l.length > 1 ? l.slice(0, -1).join(", ") + et + l[l.length - 1] : l[0]}` : "";
      const gestes = EN ? (raison ? (debut ? `${debut}, and it told you you were right ${fois(raison)}.` : `Claude told you you were right ${fois(raison)}.`) : debut ? debut + "." : "")
        : raison ? (debut ? `${debut}, et il t'a donné raison ${fois(raison)}.` : `Claude t'a donné raison ${fois(raison)}.`) : debut ? debut + "." : "";
      const ligneMerci = merci ? `<p class="t">${EN ? (merci === 1 ? "You said thank you <b>once</b>." : `You said thank you <b>${fr(merci)}</b> times.`) : `Tu as dit merci <b>${merci === 1 ? "une" : fr(merci)}</b> fois.`}</p>` : "";
      const bulle = merci ? blague("merci", merci, { v: merci === 1 && !EN ? "une" : fr(merci) }) : questions ? blague("questions", questions) : "";
      return { cat: "tes manières", cls: "dark", body: `<div class="body">${ligneMerci}${gestes ? `<p class="${merci ? "s" : "t"}">${gestes}</p>` : ""}${dit(bulle)}</div>${shape("disc")}` };
    },
    /* tes messages favoris : les cinq messages courts les plus envoyés, le premier en grand avec son nombre d'envois, et un clin d'œil sur le cinquième */
    () => {
      const l = (MF && Array.isArray(MF.top) ? MF.top : []).filter((x) => x && txt(x.texte).trim() && +x.n > 0).slice(0, 5);
      besoin(l.length >= 3, "messages favoris");
      const n1 = +l[0].n, clin = l[4] ? clinDuCinquieme(txt(l[4].texte).toLowerCase(), txt(l[0].texte).toLowerCase()) : "";
      /* retouche du 2026-12-04 : « Mon top message », une liste « 1. OK », « 2. push »… et le nombre d'envois de chacun, à droite */
      return { cat: "tes messages", cls: "cactus", body: `<div class="body"><p class="t">${$t("Mon top message")}</p><ol class="favoris top-messages">${l.map((x, i) => `<li${i ? "" : ` class="hl${/\S{12,}/.test(txt(x.texte)) ? " long" : ""}"`}><span class="favori-rang" aria-hidden="true">${i + 1}.</span><span class="favori-msg">${esc(messageAffiche(x.texte))}${i === 4 && clin ? ` <small>${esc(clin)}</small>` : ""}</span><small class="favori-n">${fois(+x.n)}</small></li>`).join("")}</ol></div>` };
    },
    /* le contexte relu : les tokens lus depuis le cache, la jauge de la fenêtre qui se remplit puis se compacte (figée sous mouvement réduit et dans l'export),
       et, si le bloc le donne, le nom de base du fichier le plus lu, jamais un chemin */
    () => {
      const rel = CX && +CX.relus_milliards > 0 ? +CX.relus_milliards : 0, brules = tokensBrules(D);
      besoin(brules || rel, "contexte");
      const fich = CX && CX.fichier ? txt(CX.fichier).split(/[\\/]/).pop().trim() : "", comp = CX && +CX.compactions > 0 ? +CX.compactions : 0, relTxt = fr(rel, rel < 1 ? 2 : 1);
      const plein = CX && typeof CX.remplissage_moyen === "number" && CX.remplissage_moyen > 0 ? Math.min(100, Math.round(CX.remplissage_moyen)) : null;
      /* la jauge ne montre que ce qui est mesuré : le remplissage moyen en fin de session, sinon le geste de la compaction quand le script l'a comptée, sinon rien */
      const jauge = plein != null ? `<div class="jauge mesuree" style="--plein:${(plein / 100).toFixed(2)}"><div class="jauge-tete"><span>${$t("fenêtre de contexte")}</span><span>${$t("remplie à {x} % en moyenne", { x: plein })}</span></div><div class="jauge-barre" aria-hidden="true"><i></i></div></div>`
        : comp ? `<div class="jauge"><div class="jauge-tete"><span>${$t("fenêtre de contexte")}</span><span>${EN ? `auto-compacted ${fois(comp)}` : `compactée ${fois(comp)}`}</span></div><div class="jauge-barre" aria-hidden="true"><i></i></div></div>` : "";
      const tete = brules ? `<p class="t">${$t("J'ai brûlé")}</p><p class="num" style="font-size:clamp(4rem,14vw,5.4rem)">${fr(brules, brules < 1 ? 2 : 1)}<small>${milliards}</small></p><p class="t">${$t("de tokens.")}</p>${rel ? `<p class="s">${$t("dont {n} relus depuis mon cache.", { n: `${relTxt}${EN ? "" : "\u00a0"}${milliards}` })}</p>` : ""}`
        : `<p class="t">${$t("Claude a relu")}</p><p class="num" style="font-size:clamp(4rem,14vw,5.4rem)">${relTxt}<small>${milliards}</small></p><p class="s">${$t("tokens de ton contexte, tirés de son cache.")}</p>`;
      return { cat: "ton contexte", cls: "clay", body: `<div class="body">${tete}${jauge}${dit(fich ? blague("fichier", +CX.lectures || 0, { fichier: fich }) : blague("relus", rel || brules))}</div>` };
    },
    /* le calendrier ne se dessine que si le bloc donne les dates : un calendrier vide contredirait le chiffre */
    /* la carte ne vient qu'à partir de deux jours actifs, parce qu'« 1 jour ensemble » seul ferait une carte vide, et le record d'affilée
       seulement à partir de deux jours, pour la même raison */
    () => (besoin(K && Number(K.n) >= 2, "calendrier"), { cat: "tes jours", cls: "mineral", body: `<div class="body"><p class="t">${EN ? `<b>${K.n} day${Number(K.n) === 1 ? "" : "s"}</b> together.` : `<b>${K.n} jours</b> ensemble.`}</p>${K.jours_actifs && K.jours_actifs.length ? calendrier() : ""}${Number(K.serie_max) >= 2 ? `<p class="s">${$t("Ton record, c'est {n} jours d'affilée.", { n: K.serie_max })}</p>` : ""}${dit(blague("jours", K.n))}</div>` }),
    () => (besoin(p.titre && p.niveau, "profil"), { cat: "ton profil", cls: "dark", body: `<div class="body"><p class="t">${EN ? `You're ${/^[aeiou]/i.test(p.titre) ? "an" : "a"} ${esc(p.titre.toLowerCase())}.` : `Tu es ${esc(p.titre.toLowerCase())}.`}</p><p class="num">${esc(p.niveau)}<small>/${esc(p.sur || 5)}</small></p>${echelle(p.niveau)}${dit(blague("niveau", p.niveau, { sur: p.sur || 5 }))}</div>${shape("ring")}` }),
    /* ce que tu fais le mieux : la famille active la plus forte, avec son chiffre */
    () => {
      const { fort, outils } = forcesDe(D); besoin(fort, "point fort");
      const unite = (n) => (outils ? (n === 1 ? $t("appel") : $t("appels")) : n === 1 ? "conversation" : "conversations");
      return { cat: "ton point fort", cls: "clay", body: `<div class="body"><p class="t">${$t("Ce que tu fais le mieux")}</p><p class="num mot">${esc(fort.nom)}</p><p class="s">${$t("{n} {unite}, ta famille la plus active.", { n: fr(fort.appels), unite: unite(fort.appels) })}</p></div>${shape("ring")}` };
    },
    /* ce que tu fais le moins bien : la famille la plus discrète, dite avec le sourire, et son conseil quand elle en a un */
    () => {
      const { faible, outils } = forcesDe(D); besoin(faible, "point faible");
      const unite = (n) => (outils ? (n === 1 ? $t("appel") : $t("appels")) : n === 1 ? "conversation" : "conversations");
      const pourquoi = faible.appels > 0 ? $t("Seulement {n} {unite}, alors c'est là que tu as le plus à gagner.", { n: fr(faible.appels), unite: unite(faible.appels) }) : $t("Tu n'y as pas encore touché, alors c'est là que tu as le plus à gagner.");
      const geste = faible.conseil && txt(faible.conseil.geste).trim();
      return { cat: "ta marge de progrès", cls: "peach", body: `<div class="body"><p class="t">${$t("Ce que tu fais le moins bien")}</p><p class="num mot">${esc(faible.nom)}</p><p class="s">${pourquoi}</p>${geste ? `<p class="s premier-pas"><b>${$t("Le premier pas :")}</b> ${esc(geste)}</p>` : ""}</div>${shape("disc")}` };
    },
    () => (besoin(SU && SU.quoi, "succès"), { cat: "le plus gros succès", cls: "jaune", body: `<div class="body"><p class="t">${esc(SU.titre || $t("Ton plus gros succès"))}</p><p class="num mot">${esc(SU.quoi)}</p>${txt(SU.texte).trim() ? `<p class="s">${esc(txt(SU.texte))}</p>` : ""}${+suP.jours > 0 || +suP.tokens_milliards > 0 ? `<div class="mini">${+suP.jours > 0 ? `<div><b>${suP.jours}</b><span>${+suP.jours > 1 ? $t("jours actifs") : $t("jour actif")}</span></div>` : ""}${+suP.tokens_milliards > 0 ? `<div><b>${fr(suP.tokens_milliards, 2)} ${milliards}</b><span>tokens</span></div>` : ""}</div>` : ""}${dit(blague("publies", pub))}</div>${shape("disc")}` }),
    /* les cinq projets en liste classée, chaque nom entier sur sa ligne au-dessus d'un trait proportionnel : un nom long passe à la ligne au lieu d'être coupé */
    () => (besoin(top.nom && (+top.tokens_milliards > 0 || +top.heures > 0), "projet"), { cat: "le projet n° 1", cls: "", body: `<div class="body"><p class="t">${$t("{nom} arrive en tête.", { nom: esc(top.nom) })}</p><p class="num" style="font-size:4.2rem">${+top.tokens_milliards > 0 ? `${fr(top.tokens_milliards, 2)}<small>${milliards}</small>` : `${fr(top.heures, top.heures % 1 ? 1 : 0)}<small>h</small>`}</p>${((l) => { const pd = (x) => (x.tokens_milliards != null ? x.tokens_milliards : x.heures || 0), mx = Math.max(...l.map(pd)) || 1; return `<ol class="rangs">${l.map((x, i) => `<li class="${i === 0 ? "hl" : ""}"><span>${esc(x.nom)}</span><i aria-hidden="true" style="--w:${Math.max(0.02, pd(x) / mx).toFixed(3)}"></i></li>`).join("")}</ol>`; })(P.top5)}${dit(blague("projets", A ? A.total : null))}</div>` }),
    /* un seul jour par carte : le record de tokens d'un autre jour reste dans la note du rythme */
    () => (besoin(R.jour_pic && R.jour_pic.date, "jour de pic"), { cat: "ton plus gros jour", cls: "clay", body: `<div class="body"><p class="t">${$t("Ton plus gros jour, c'était {quand}.", { quand: esc(leJour(R.jour_pic.date)) })}</p><div class="mini">${+R.jour_pic.heures > 0 ? `<div class="box dark"><b>${heuresTxt(fr(R.jour_pic.heures, R.jour_pic.heures % 1 ? 1 : 0))}</b><span>${parExport || statut(R) === "compté" ? $t("mesurées") : $t("ce jour-là")}</span></div>` : ""}${R.plus_longue ? `<div class="box light"><b>${esc(R.plus_longue.duree)}</b><span>${$t("d'une traite")}</span></div>` : ""}</div>${dit(blague("gros_jour", R.jour_pic.heures))}</div>` }),
    () => (besoin(R.jour_semaine && hp && hph, "rythme"), { cat: "ton rythme", cls: "cactus", body: `<div class="body"><p class="t">${EN ? `${esc(/day$/i.test(R.jour_semaine) ? cap(R.jour_semaine) + "s" : cap(R.jour_semaine))} around ${esc(hp.heure)}: that's your sweet spot.` : `Le ${esc(R.jour_semaine)} vers ${esc(hp.heure)}, c'est ton créneau.`}</p>${bars(hph, "hours")}${dit(blague("pic", hp.heure))}</div>` }),
    /* sans projet en pause, pas de flop : « 0 projet en pause. Archive-le » n'aurait aucun sens */
    () => (besoin(F && Number(F.n) > 0, "flop"), { cat: "ton flop", cls: "peach", body: `<div class="body"><p class="num">${F.n}</p><p class="t">${esc(F.court || ((EN ? Number(F.n) !== 1 : F.n > 1) ? $t("projets en pause.") : $t("projet en pause.")))}</p><p class="s">${esc(F.conseil || ((EN ? Number(F.n) !== 1 : F.n > 1) ? $t("Archive-les ou donne-leur une date.") : $t("Archive-le ou donne-lui une date.")))}</p>${dit(blague("pause", F.n))}</div>${shape("ring")}` }),
    () => (besoin(+P.part_atelier > 0 && +P.part_portfolio > 0, "parts"), { cat: "l'atelier et le produit", cls: "sky", body: `<div class="body"><p class="num" style="font-size:5rem">${P.part_atelier}<small>%</small></p><p class="t">${$t("de tes tokens pour l'atelier, {n} % pour le produit.", { n: P.part_portfolio })}</p></div>${shape("disc")}` }),
    /* ton personnage de l'année : le titre tiré de la catégorie de messages qui domine, sa raison, puis le bilan des messages, des images collées, de la politesse et des jurons */
    () => {
      besoin(PG && txt(PG.titre).trim(), "personnage");
      const msgs = p.prompts != null ? +p.prompts : h.messages != null ? +h.messages : null;
      /* « 1 message » au singulier dans les deux langues ; un compte à zéro ou absent ne s'écrit pas (plus de « aucune image collée » ni de « pas un seul juron ») */
      const pl = (n, un, plusieurs) => (EN ? n === 1 : n < 2) ? un : plusieurs;
      const nb = (n, un, plusieurs) => (Number(n) > 0 ? `<b>${fr(Number(n))}</b> ${pl(Number(n), un, plusieurs)}` : "");
      const RCx = RC || {};
      const morceaux = EN
        ? [nb(msgs, "message", "messages"), nb(capN, "pasted image", "pasted images"), nb(RCx.stp, "“please”", "“please”s"), nb(RCx.merci, "thank-you", "thank-yous"), nb(RCx.jurons, "swear word", "swear words")].filter(Boolean)
        : [nb(msgs, "message", "messages"), nb(capN, "image collée", "images collées"), nb(RCx.stp, "«\u00a0s'il te plaît\u00a0»", "«\u00a0s'il te plaît\u00a0»"), nb(RCx.merci, "merci", "mercis"), nb(RCx.jurons, "juron", "jurons")].filter(Boolean);
      const liste = morceaux.length > 1 ? `${morceaux.slice(0, -1).join(", ")} ${EN ? "and" : "et"} ${morceaux[morceaux.length - 1]}` : "";
      return { cat: "ton personnage", cls: "jaune", body: `<div class="body"><p class="t">${$t("Cette année, tu étais")}</p><p class="num mot personnage">${esc(txt(PG.titre).trim())}</p>${PG.raison ? `<p class="s">${esc(phr(PG.raison))}</p>` : ""}${liste ? `<p class="s bilan">${EN ? `Your year added up to ${liste}.` : `Ton année tient en ${liste}.`}</p>` : ""}</div>${shape("disc")}` };
    },
    /* le résumé : chaque case n'apparaît qu'avec un vrai chiffre (« 1 publié », « 2 publiés »), et sous deux cases la carte disparaît, parce qu'elle ne résumerait rien */
    () => {
      const cases = [HH ? `<div><b>${heuresTxt(HHtxt)}</b><span>${$t("avec Claude")}</span></div>` : "", +h.tokens_milliards > 0 ? `<div><b>${fr(h.tokens_milliards, 1)} ${milliards}</b><span>tokens</span></div>` : "", Number(K && K.n) > 0 ? `<div><b>${K.n}</b><span>${Number(K.n) > 1 ? $t("jours actifs") : $t("jour actif")}</span></div>` : "", +pub > 0 ? `<div><b>${pub}</b><span>${+pub > 1 ? $t("publiés") : $t("publié")}</span></div>` : "", top.nom ? `<div class="mot"><b>${esc(top.nom)}</b><span>${$t("n° 1")}</span></div>` : "", p.niveau && p.titre ? `<div><b>${esc(p.niveau)}/${esc(p.sur || 5)}</b><span>${esc(String(p.titre).toLowerCase())}</span></div>` : ""].filter(Boolean);
      besoin(cases.length >= 2, "résumé");
      return { cat: "le résumé", cls: "dark final", body: `<div class="body"><p class="t">${$t("Ton année avec Claude")}</p><div class="mini">${cases.join("")}</div></div>` };
    }
  ];
  const cards = defs.map((f) => { try { return f(); } catch (e) { console.warn("carte sautée :", e.message); return null; } }).filter(Boolean);
  return { cards, hd, ft };
}
/* l'exemple d'Opaline (data.json marqué « exemple ») a sa version anglaise dans data.en.json ; le bloc d'une personne, lui, se lit à travers localiser,
   qui dit ses valeurs connues dans la langue de la page et remplace le texte libre écrit dans l'autre langue, alors que le bloc gardé ne change pas */
const lireExemple = () => fetch("data.json").then((r) => r.json()).then((d) => (EN && d && d.exemple ? fetch("data.en.json").then((r) => (r.ok ? r.json() : d)).catch(() => d) : d));
(stock ? Promise.resolve(stock) : lireExemple()).then((brut) => {
  normaliser(brut);
  const D = localiser(brut);
  blague.reprendre();
  const cetteAnnee = $t("cette année"), lib = txt(D.periode && D.periode.libelle, cetteAnnee);
  const [du, au] = lib.includes(" → ") ? lib.split(" → ") : [null, null];
  /* vitrine : des données marquées « exemple » et aucun Wrapped collé, la page vend l'outil au lieu de raconter une année */
  const vitrine = !!D.exemple && !stock;
  /* la ligne qui demande de confirmer l'inscription ne vient qu'avec le double opt-in lancé ; celle des spams est toujours là */
  if (boiteNeuve && stock && !vitrine && $("#boite")) { $("#boite").hidden = false; const c = $("#boite-confirme"); if (c) c.hidden = drapeauBoite !== "doi"; }
  document.body.classList.toggle("vitrine", vitrine);
  /* trois modes, une rangée de deux boutons chacun : perso (un Wrapped collé), vitrine (l'exemple qui vend l'outil), mesure (l'année d'Opaline, sans Wrapped collé) */
  document.body.classList.toggle("mesure", !vitrine && !stock);
  /* la ligne du hero ne dit « comptée » que si la source des heures le dit (ou si l'export claude.ai les a mesurées dans le navigateur),
     « estimée » si Claude l'a écrit, et rien de plus quand le bloc ne le précise pas */
  const parExport = D.source === "export claude.ai", sh = parExport ? "compté" : statut(D.heures);
  const mesureLocale = sh === "compté";
  /* « du 2 juillet au 2 décembre 2026 », mais « de mars à décembre 2026 » et « d'avril à juin » */
  /* en anglais, « from March to December 2026 » */
  const depuis = (x) => (EN ? `from ${x}` : /^\d/.test(x) ? `du ${x}` : /^[aeiouyéèh]/i.test(x) ? `d'${x}` : `de ${x}`), jusqua = (x) => (EN ? `to ${x}` : /^\d/.test(x) ? `au ${x}` : `à ${x}`);
  const quand = du ? ` ${depuis(du)} ${jusqua(au)}` : lib !== cetteAnnee ? ` ${lib}` : "";
  if (vitrine) { $("#h1").innerHTML = $t("Ton année<br>avec <em>Claude</em>"); $("#periode").hidden = true; $("#cartes").hidden = true; $("#story").setAttribute("href", "#exemple"); $("#story").querySelector(".sr-only") && ($("#story").querySelector(".sr-only").textContent = $t("Voir l'exemple")); document.title = $t("Claude Wrapped 2026 : ton année avec Claude en cartes à partager"); }
  else $("#periode").textContent = parExport ? $t("Ton année{quand}, mesurée dans ton navigateur à partir de ton export.", { quand }) : sh === "compté" ? $t("Ton année{quand}, comptée par {qui}.", { quand, qui: /claude code/i.test(txt(D.interface)) ? $t("Claude Code sur ta machine") : "Claude" }) : sh === "estimé" ? $t("Claude a estimé ton année{quand} à partir de ce qu'il sait de toi.", { quand: quand ? "," + quand + "," : "" }) : $t("Ton année{quand}.", { quand });
  /* hors Wrapped collé, les cartes du bandeau ne sont pas celles du visiteur ; sur l'exemple d'Opaline, le bouton du hero dit à qui est l'année */
  if (!stock) { $("#nav-cartes").textContent = $t("Les cartes"); const voir = $('.hero a.mesure-only[href="#heures"]'); if (voir && !vitrine) voir.textContent = $t("Voir l'année d'Opaline ↓"); }
  /* « ton Wrapped se trompe ? » ne sert qu'à qui a collé son Wrapped ; son bilan s'écrit plus bas, une fois toutes les sections dessinées, à côté de la liste des sections manquantes */
  if (stock && $("#trompe")) {
    $("#trompe").hidden = false;
  }

  let h = D.heures || {}, est = null, HH = 0, p = D.profil || {}, P = D.projets || {}, M = [], A = null, R = D.rythme || {}, T = null;
  /* heures */
  essaie("heures", () => {
    const c = $("#c-heures"); est = h.estimation && h.estimation.retenue; HH = est || h.total;
    if (HH == null) throw new Error("pas d'heures");
    c.dataset.count = HH; c.dataset.dec = est ? 0 : (HH % 1 ? 1 : 0);
    if (D.source === "export claude.ai") $("#heures .lede").textContent = $t("avec Claude, d'après les dates de tes messages.");
    /* la phrase sous le chiffre, selon le volume : 800 h et plus (plus de deux heures par jour), 250 h et plus (environ cinq heures par semaine), 50 h et plus (une heure par semaine), moins de 50 h */
    const rel = $("#heures-relance");
    rel.textContent = $t(HH >= 800 ? "Tu ne dors donc jamais ?" : HH >= 250 ? "C'est ce qu'on appelle rentabiliser son abonnement !" : HH >= 50 ? "Si tu veux rentabiliser ton abonnement, il faut accélérer le mouvement !" : "Où étais-tu passé ?");
    rel.hidden = false;
    if (est) { c.insertAdjacentHTML("beforebegin", "<span class=\"approx\">≈</span>"); $("#heures .lede").textContent = $t("estimées sur l'année, entre {basse} et {haute}, dont {mesure} mesurées sur les transcripts qui restent.", { basse: fr(h.estimation.basse), haute: fr(h.estimation.haute), mesure: fr(h.total, 1) }); }
    /* une valeur à 0 dollar n'est pas une mesure : la case ne s'affiche pas */
    /* l'année en jours, à droite du chiffre : les vrais jours actifs du calendrier, mois par mois, sinon la part des jours actifs sur 365 ;
       le chiffre des jours quitte alors la rangée du dessous, pour ne pas le dire deux fois */
    const KJ = D.calendrier && Array.isArray(D.calendrier.jours_actifs) ? D.calendrier.jours_actifs.filter((j) => /^\d{4}-\d{2}-\d{2}$/.test(String(j))).sort() : [];
    const fig = $("#annee-jours");
    let joursDits = false;
    if (KJ.length >= 2) {
      const actifs = new Set(KJ), [a0, m0] = KJ[0].split("-").map(Number), [a1, m1] = KJ[KJ.length - 1].split("-").map(Number), MOISC = EN ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] : ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
      const lignes = []; let k = 0;
      for (let a = a0, m = m0; (a < a1 || (a === a1 && m <= m1)) && lignes.length < 13; m === 12 ? (a++, m = 1) : m++) {
        const nb = new Date(a, m, 0).getDate();
        lignes.push(`<div class="annee-m"><span>${MOISC[m - 1]}</span><div class="annee-j">${Array.from({ length: 31 }, (_, i) => i >= nb ? `<i class="vide"></i>` : actifs.has(`${a}-${String(m).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`) ? `<i class="on" style="--k:${k++}"></i>` : "<i></i>").join("")}</div></div>`);
      }
      fig.innerHTML = `<div class="annee-grille" role="img" aria-label="${esc($t("{n} jours actifs, de {du} à {au} {annee}", { n: KJ.length, du: MOIS_PAGE[m0 - 1], au: MOIS_PAGE[m1 - 1], annee: a1 }))}">${lignes.join("")}</div><figcaption><b data-count="${KJ.length}">0</b><span>${$t("jours avec Claude, un carré par jour")}</span></figcaption>`;
      fig.hidden = false; joursDits = true;
    } else if (h.jours_actifs != null && h.jours_actifs > 0 && h.jours_actifs <= 366) {
      const L = 2 * Math.PI * 88;
      fig.innerHTML = `<svg class="anneau" viewBox="0 0 200 200" role="img" aria-label="${esc($t("{n} jours actifs sur 365", { n: h.jours_actifs }))}" focusable="false"><circle cx="100" cy="100" r="88" class="anneau-piste"/><circle cx="100" cy="100" r="88" class="anneau-plein" style="--l:${L.toFixed(1)};--p:${(h.jours_actifs / 365).toFixed(3)}" transform="rotate(-90 100 100)"/></svg><figcaption><b data-count="${+h.jours_actifs}">0</b><span>${$t("jours actifs sur 365")}</span></figcaption>`;
      fig.classList.add("en-anneau");
      fig.hidden = false; joursDits = true;
    }
    const stats = [[h.tokens_milliards, 2, "milliards de tokens"], [joursDits ? null : h.jours_actifs, 0, "jours actifs"], [h.conversations, 0, "conversations"], [h.messages, 0, "messages envoyés"], [h.valeur_api_dollars || null, 0, "dollars au prix de l'API, estimés"], [D.compteurs && D.compteurs.commits, 0, "commits depuis janvier"]].map(([n, d, l]) => [nombreOu(n), d, l]).filter((s) => s[0] != null && s[0] > 0);
    $("#stats-heures").innerHTML = stats.map(([n, d, l]) => `<div class="stat"><b data-count="${n}" data-dec="${d}">0</b><span>${$t(l)}</span></div>`).join("");
    /* la méthode ne se répète pas quand une limite parle déjà des pauses */
    $("#note-heures").innerHTML = `${phrases(D.limite_generale, h.limite, h.methode && !/pause/i.test(txt(h.limite) + txt(D.limite_generale)) ? h.methode : "", est && h.estimation.methode, est && h.estimation.limite)}${copyBtn(h.prompt, $t("Garder tes transcripts"), $t("Copier le prompt qui garde tes transcripts"), "sm")}`;
  });

  /* profil */
  essaie("profil", () => {
  if (!p.titre || !p.types) throw new Error("pas de profil");
  $("#profil-titre").textContent = cap(p.titre.toLowerCase());
  $("#profil-verdict").textContent = txt(p.verdict);
  /* le second profil n'apparaît que s'il n'est pas déjà dans le titre */
  const second = p.second && !p.titre.toLowerCase().includes(p.second.toLowerCase()) && !/^(aucun|none)$/i.test(p.second) ? p.second : "";
  if (p.niveau == null) $("#profil-niveau").hidden = true;
  else {
    /* sous le niveau, une phrase qui situe la personne : les profils experts aux niveaux 4 et 5, une phrase qui donne envie de monter aux autres */
    const sur = p.sur || 5, rang = $("#profil-rang");
    rang.textContent = $t(p.niveau >= sur - 1 ? "Tu fais partie des profils experts !" : p.niveau >= sur - 2 ? "Tu as un usage solide, et une famille de plus te ferait passer chez les profils experts !" : "Tu débutes, et chaque nouvelle famille essayée te fera monter d'un niveau !");
    rang.hidden = false;
  }
  if (p.niveau != null) $("#profil-niveau").innerHTML = `${p.niveau >= 1 ? MEDAILLE : ""}<span class="level-barres" aria-hidden="true">${Array.from({ length: p.sur || 5 }, (_, i) => `<i class="${i < p.niveau ? "on" : ""}"></i>`).join("")}</span><span>${$t("niveau {n} sur {sur}", { n: esc(p.niveau), sur: esc(p.sur || 5) })}${second ? ` · ${$t("second profil")} ${esc(second.toLowerCase())}` : ""}${p.badge ? ` · badge ${esc(p.badge.toLowerCase())}` : ""}</span>`;
  /* l'image du profil : l'emblème de la famille du titre, et celui de la seconde en médaillon quand le titre en nomme deux */
  const idsTitre = sansAccent(p.titre).split(/\s*-\s*/).map(idFamille).filter((x) => x && Object.hasOwn(EMBLEMES, x));
  const idsProfil = idsTitre.length ? idsTitre : p.types.filter((t) => t && t.actif && EMBLEMES[t.id]).sort((a, b) => (b.appels || 0) - (a.appels || 0)).map((t) => t.id);
  if (idsProfil.length) $("#profil-embleme").innerHTML = `<span class="embleme-1">${EMBLEMES[idsProfil[0]]}</span>${idsProfil[1] ? `<span class="embleme-2">${EMBLEMES[idsProfil[1]]}</span>` : ""}`;
  else $("#profil-embleme").hidden = true;
  /* le script compte des appels d'outils, alors que Claude estime des conversations : l'unité suit la source */
  const unite = p.appels_outils != null ? $t("appels") : "conversations";
  /* Une liste classée, du profil le plus actif au pas encore essayé : le logo, le nom, son état (acquis, en partie ou à explorer), le chiffre, puis ce que la personne a fait
     dans la famille (le champ description, écrit par Claude d'après ses conversations ; à défaut, la liste générique d'outils), et le conseil quand la famille
     est en retrait, avec le geste d'abord, l'enjeu ensuite et le prompt à copier. Retouche du 2026-12-04 : sur grand écran, les familles actives vont par deux
     et une famille en retrait prend la rangée, son conseil à droite ; une famille active seule sur sa rangée la prend aussi (classe « pleine »). */
  const familles = [...p.types].filter((t) => t && t.nom).sort((x, y) => (!!y.actif - !!x.actif) || ((+y.appels || 0) - (+x.appels || 0)));
  const pleine = new Set(); let suite = [];
  familles.concat([null]).forEach((t) => { if (t && !t.conseil) { suite.push(t); return; } if (suite.length % 2) pleine.add(suite[suite.length - 1]); suite = []; });
  $("#types").innerHTML = familles.map((t) => { const desc = txt(t.description).trim(), generique = txt(t.outils).trim(); return `
    <li class="type reveal ${t.actif ? "on" : ""} ${t.verrouille ? "locked" : ""} ${t.conseil ? "lacune" : ""} ${pleine.has(t) ? "pleine" : ""}" id="famille-${esc(t.id)}">
      <span class="hz" aria-hidden="true">${LOGOS[t.id] || LOGOS.batisseur}</span>
      <div class="tname"><h3>${esc(t.nom)}</h3></div>
      ${(() => { const etat = t.actif ? "oui" : +t.appels > 0 ? "partiel" : "non", [icone, mot, dit] = ETATS_FAMILLE[etat]; return `<span class="statut ${etat}">${icone}<span class="statut-mot" aria-hidden="true">${$t(mot)}</span><span class="sr-only">${$t(dit)}</span></span>`; })()}
      <span class="n">${+t.appels > 0 ? `${fr(+t.appels)} <small>${t.appels > 1 ? unite : unite.slice(0, -1)}</small>` : ""}</span>
      ${desc || generique ? `<p class="type-desc${desc ? " perso" : ""}">${esc(desc || generique)}</p>` : ""}
      ${t.conseil ? `<div class="conseil">
        ${t.conseil.geste ? `<p class="geste">${esc(t.conseil.geste)}</p>` : ""}
        ${t.conseil.enjeu ? `<p class="enjeu">${esc(t.conseil.enjeu)}</p>` : ""}
        ${copyBtn(t.conseil.prompt, t.nom)}
      </div>` : ""}
    </li>`; }).join("");
  $("#note-profil").innerHTML = p.prompts ? `${$t("<b>{prompts} prompts pour {appels} appels d'outils</b>, soit environ {ratio} appels par prompt.", { prompts: fr(p.prompts), appels: fr(p.appels_outils), ratio: esc(p.ratio_outils_par_prompt) })} ${phrases(p.limite)}` : phrases(p.limite);
  /* la liste « ameliorer » de data.json redit les conseils déjà posés dans chaque famille en retrait : elle n'est plus affichée */
  });

  /* « obtiens des conseils pour monter d'un niveau » : une promesse, la même pour tout le monde, puisque la section montre ce que le Wrapped apporte et pas un résultat.
     Cinq marches : la puce blanche et bleue part de la deuxième et rebondit jusqu'à la quatrième sur le ressort de la page, puis la cinquième s'anime et son drapeau
     se lève ; sous mouvement réduit, l'état final est posé d'emblée. Dessous, cinq niveaux génériques, du premier essai à la maîtrise, chacun avec son emblème. */
  /* les confettis du niveau 5 (canvas-confetti, licence ISC, vendorisé dans vendor/) : chargés seulement quand ils servent, tirés une fois par Wrapped
     (un drapeau lié à son empreinte, dans localStorage), rejoués par « Recommencer l'expérience », jamais sous mouvement réduit */
  const CLE_CONFETTIS = "wrap-confettis", empreinte = () => JSON.stringify(identite(stock));
  const confettisDejaTires = () => { try { return localStorage.getItem(CLE_CONFETTIS) === empreinte(); } catch { return false; } };
  let chargeConfettis = null, relancerConfettis = null;
  const bibliothequeConfettis = () => chargeConfettis || (chargeConfettis = new Promise((ok, non) => { if (window.confetti) return ok(window.confetti); const s = document.createElement("script"); s.src = "vendor/canvas-confetti.min.js"; s.onload = () => (window.confetti ? ok(window.confetti) : non(new Error("confetti"))); s.onerror = () => non(new Error("confetti")); document.head.appendChild(s); }));
  /* un éclat depuis la cinquième marche vers le drapeau, en deux tirs, aux couleurs de la page, sur un canvas plein écran qui ne capte rien et part ensuite */
  const feuDeJoie = async (depuis) => {
    if (reduce || !stock || confettisDejaTires()) return;
    try { localStorage.setItem(CLE_CONFETTIS, empreinte()); } catch {}
    let lib; try { lib = await bibliothequeConfettis(); } catch { return; }
    const cv = document.createElement("canvas"); cv.className = "confettis"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
    const tirer = lib.create(cv, { resize: true, useWorker: true });
    const r = depuis.getBoundingClientRect(), origin = { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height * 0.2) / innerHeight };
    const COULEURS = ["#FFE068", "#5469FF", "#E1E6FF", "#F7F5F2", "#151D2B"], base = { origin, colors: COULEURS, ticks: 130, gravity: 1.15, scalar: 0.9, disableForReducedMotion: true };
    Ret.celebrer();
    const tirs = [tirer({ ...base, particleCount: 70, angle: 100, spread: 55, startVelocity: 42 }), new Promise((ok) => setTimeout(() => ok(tirer({ ...base, particleCount: 45, angle: 80, spread: 80, startVelocity: 30, decay: 0.92 })), 220))];
    await Promise.all(tirs).catch(() => {});
    setTimeout(() => { try { tirer.reset(); } catch {} cv.remove(); }, 400);
  };
  essaie("monter", () => {
    /* avec un Wrapped affiché et un niveau sur 5, la même section parle à la personne (retouche d'Opaline, chantier K) : la puce part de la première marche et
       rebondit jusqu'à la sienne, marquée « toi », les marches qui restent sont en pointillés, le titre dit son niveau et le texte la félicite avec un fait vrai
       de son Wrapped, nomme la marche suivante et l'envoie vers ses conseils ; au niveau 5, on la célèbre et on l'invite à transmettre. Sans niveau, c'est la vitrine. */
    const nv = stock && (p.sur || 5) === 5 && Number.isInteger(+p.niveau) && +p.niveau >= 1 && +p.niveau <= 5 ? +p.niveau : 0;
    const DEPART = nv ? 0 : 1, ARRIVEE = nv ? nv - 1 : 3, larg = 112, hM = (i) => 46 + i * 40, X = (i) => 20 + i * larg, Y = (i) => 250 - hM(i), cx = (i) => X(i) + larg / 2, posToi = (i) => `translate(${cx(i)}px, ${Y(i) - 24}px)`;
    const vis = $("#monter-visuel"), fait = reduce ? ARRIVEE : DEPART;
    const classeMarche = (i) => (i <= fait ? "faite" : !nv ? (i === 4 ? "suivante" : "loin") : i <= ARRIVEE ? "loin" : i === ARRIVEE + 1 ? "suivante" : "reste");
    /* au niveau 5, la puce occupe la dernière marche : le drapeau se plante juste à côté */
    const xDrapeau = nv === 5 ? cx(4) + 40 : cx(4);
    vis.innerHTML = `<svg viewBox="0 0 600 300" focusable="false">${NIVEAUX.map((_, i) => `<g class="marche ${classeMarche(i)}" style="--i:${i}"><rect x="${X(i) + 4}" y="${Y(i)}" width="${larg - 8}" height="${hM(i)}" rx="14"/><text x="${cx(i)}" y="${Y(i) + 40}" text-anchor="middle">${i + 1}</text></g>`).join("")}<g class="toi" style="transform:${posToi(fait)}">${nv ? `<g class="toi-etiquette"><rect x="-28" y="-66" width="56" height="30" rx="15"/><text y="-45" text-anchor="middle">${esc($t("toi"))}</text></g>` : ""}<g class="toi-corps"><circle r="18"/><circle r="7" cy="-1"/></g></g><g class="drapeau" transform="translate(${xDrapeau} ${Y(4) - 8})"><g class="drapeau-mat"><path d="M0 0V-58"/><path d="M0-58l34 11-34 11z"/></g></g></svg>`;
    if (nv) {
      vis.classList.add("perso");
      /* retouche d'Opaline du 2026-12-04 : un mot de félicitation qui monte avec la marche, en pastille penchée collée sur l'illustration ; il saute quand la puce
         se pose (classe « pose »), et il est là d'emblée sous mouvement réduit. Hors de l'illustration (aria-hidden), si bien que le lecteur d'écran le lit avant le titre. */
      const BRAVO = ["Bien joué\u00a0!", "Joli coup\u00a0!", "Bravo\u00a0!", "Impressionnant\u00a0!", "Légendaire\u00a0!"];
      if ($("#monter-bravo")) $("#monter-bravo").remove();
      vis.insertAdjacentHTML("afterend", `<p class="bravo bravo-${nv}" id="monter-bravo">${esc($t(BRAVO[nv - 1]))}</p>`);
      const nom = (k) => esc($t(NIVEAUX[k][1])).replace(/ /g, "&nbsp;");
      $("#monter-titre").innerHTML = nv === 5 ? $t("Tu es <em>{nom}</em>, tout en haut", { nom: nom(4) }) : $t("Tu es <em>{nom}</em>, et ce n'est qu'un début", { nom: nom(nv - 1) });
      /* un fait vrai du Wrapped : ses heures, sinon ses projets, sinon sa famille la plus forte */
      const forte = (p.types || []).filter((t) => t && t.actif && t.nom).sort((a, b) => (b.appels || 0) - (a.appels || 0))[0];
      const hR = Math.round(+HH || 0), faitVrai = hR >= 2 ? $t("{h} heures avec Claude", { h: fr(hR) }) : hR === 1 ? $t("1 heure avec Claude") : P.top5 && P.top5.length > 1 ? $t("{n} projets sur le feu", { n: P.top5.length }) : forte ? $t("une vraie force côté {famille}", { famille: String(forte.nom).toLowerCase() }) : "";
      const conseils = conseilsDe(D).length > 0, boite = !!document.querySelector('meta[name="lead-endpoint"]') && emailParti(stock);
      const phrasesM = nv === 5 ? [
        faitVrai ? $t("Bravo, tu es tout en haut : {fait}, et pas une marche ne t'a résisté.", { fait: faitVrai }) : $t("Bravo, tu es tout en haut, et pas une marche ne t'a résisté."),
        $t("À ton tour de transmettre, en partageant ton Wrapped ou en essayant le sujet le plus pointu de tes conseils.")
      ] : [
        faitVrai ? $t("Bravo pour ton année : {fait}, de quoi grimper jusqu'à la marche {n} sans même t'essouffler.", { fait: faitVrai, n: nv }) : $t("Bravo pour ton année, tu as grimpé jusqu'à la marche {n} sans même t'essouffler.", { n: nv }),
        nv === 4 ? $t("Il ne te reste qu'une marche avant le sommet, et elle s'appelle {suivant}.", { suivant: $t(NIVEAUX[4][1]) }) : $t("Il te reste {k} marches avant le sommet, et la prochaine s'appelle {suivant}.", { k: 5 - nv, suivant: $t(NIVEAUX[nv][1]) }),
        conseils ? (boite ? $t("Pour passer au niveau suivant, tes conseils sont dans ta boîte mail et plus bas sur cette page.") : $t("Pour passer au niveau suivant, tes conseils t'attendent plus bas sur cette page.")) : ""
      ];
      /* retouche du 2026-12-04 : plus de lien « Partager mon Wrapped » au sommet, le partage vit avec les cartes ; le lien vers les conseils reste en dessous du niveau 5 */
      const lien = nv < 5 && conseils ? `<a class="lien lien-action" href="#niveau">${esc($t("Voir mes conseils"))}</a>` : "";
      $("#niveau5").innerHTML = phrasesM.filter(Boolean).map(esc).join(" ");
      $("#niveau5").classList.add("parle", "reveal");
      if (lien) $("#niveau5").insertAdjacentHTML("afterend", `<p class="monter-lien reveal">${lien}</p>`);
    } else {
      /* le texte arrive mot à mot : chaque mot dans un masque, décalé de 40 ms */
      $("#niveau5").innerHTML = $("#niveau5").textContent.trim().split(/\s+/).map((w, i) => `<span class="mmot" style="--i:${i}">${esc(w)}</span>`).join(" ");
      $("#niveau5").classList.add("reveal");
    }
    /* les cinq niveaux en pastilles : avec un Wrapped, ceux qui sont atteints, le sien en jaune, et ceux qui restent en pointillés */
    $("#monter-familles").innerHTML = NIVEAUX.map(([id, nom], i) => `<li class="reveal${nv ? (i < nv - 1 ? " atteint" : i === nv - 1 ? " ici" : " reste") : ""}" style="--i:${i}"${nv && i === nv - 1 ? ' aria-current="step"' : ""}><span class="mini-emb" aria-hidden="true">${EMBLEMES[id]}</span>${esc($t(nom))}${nv && i === nv - 1 ? `<span class="sr-only">${esc($t(", ton niveau"))}</span>` : ""}</li>`).join("");
    if (reduce) { vis.classList.add("fini", "pose"); return; }
    const toi = vis.querySelector(".toi"), corps = vis.querySelector(".toi-corps"), mat = vis.querySelector(".drapeau-mat"), marches = [...vis.querySelectorAll(".marche")];
    const ressortCss = getComputedStyle(document.documentElement).getPropertyValue("--ressort").trim(), ressort = ressortCss && CSS.supports("transition-timing-function", ressortCss) ? ressortCss : "cubic-bezier(.34, 1.56, .64, 1)";
    /* chaque animation pose son état final en style, puis se retire, pour que rien ne s'empile */
    const attends = (ms) => new Promise((r) => setTimeout(r, ms));
    const joue = (el, images, options, fin) => { const a = el.animate(images, options); return a.finished.then(() => { el.style.transform = fin; a.cancel(); }); };
    if (!nv || nv === 5) mat.style.transform = "scale(1, 0)";
    const jouer = async () => {
      await attends(1500);
      for (let i = DEPART; i < ARRIVEE; i++) {
        const xa = cx(i), ya = Y(i) - 24, xb = cx(i + 1), yb = Y(i + 1) - 24;
        await joue(toi, [{ transform: `translate(${xa}px, ${ya}px)`, easing: "cubic-bezier(.2, .7, .4, 1)" }, { transform: `translate(${(xa + xb) / 2}px, ${Math.min(ya, yb) - 52}px)`, easing: "cubic-bezier(.6, 0, .8, .4)" }, { transform: `translate(${xb}px, ${yb}px)` }], { duration: 620 }, posToi(i + 1));
        marches[i + 1].classList.replace("loin", "faite");
        joue(corps, [{ transform: "scale(1.3, .62)" }, { transform: "scale(1, 1)" }], { duration: 750, easing: ressort }, "");
        await attends(260);
      }
      await attends(200);
      vis.classList.add("pose");
      /* avec un Wrapped : sous le niveau 5, le drapeau reste planté au sommet, comme le but ; au niveau 5, il se lève à côté de la puce */
      if (nv && nv < 5) { vis.classList.add("fini"); return; }
      joue(marches[4].querySelector("rect"), [{ transform: "scale(1, .86)" }, { transform: "scale(1, 1)" }], { duration: 800, easing: ressort }, "");
      if (nv === 5) feuDeJoie(marches[4]);
      await joue(mat, [{ transform: "scale(1, 0)" }, { transform: "scale(1, 1)" }], { duration: 900, easing: ressort }, "");
      vis.classList.add("fini");
    };
    /* « Recommencer l'expérience » efface le drapeau des confettis : ils repartent quand la section revient à l'écran */
    if (nv === 5) relancerConfettis = () => {
      try { localStorage.removeItem(CLE_CONFETTIS); } catch {}
      const oc = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; oc.disconnect(); setTimeout(() => feuDeJoie(marches[4]), 600); }, { threshold: 0.5 });
      oc.observe(vis);
    };
    const o = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; o.disconnect(); jouer().catch(() => { toi.style.transform = posToi(ARRIVEE); mat.style.transform = ""; marches.forEach((m, i) => { if (i <= ARRIVEE) m.classList.replace("loin", "faite"); }); vis.classList.add("fini", "pose"); }); }, { threshold: 0.5 });
    o.observe(vis);
  });

  /* projets */
  essaie("projets", () => {
  if (!P.top5 || !P.top5.length) throw new Error("pas de projets");
  /* le poids d'un projet : des tokens quand ils sont mesurés, sinon des heures déclarées */
  const poids = (x) => (x.tokens_milliards != null ? x.tokens_milliards : x.heures != null ? x.heures : 0);
  const poidsTxt = (x) => (x.tokens_milliards != null ? `${fr(x.tokens_milliards, 2)}${EN ? "B" : " Md"}` : x.heures != null ? `${fr(x.heures, x.heures % 1 ? 1 : 0)}${EN ? "h" : " h"}` : "");
  const max = Math.max(...P.top5.map(poids)) || 1;
  /* après un import claude.ai, les « projets » sont des conversations : le titre le dit (le rôle vient de la page, en français ou en anglais) */
  const conversations = /^(ta conversation|your conversation)$/.test(P.top5[0].role);
  const nbMot = (EN ? ["", "two", "three", "four", "five"] : ["", "deux", "trois", "quatre", "cinq"])[P.top5.length - 1] || P.top5.length;
  $("#projets .h2").innerHTML = EN ? (conversations ? (P.top5.length > 1 ? `Your ${nbMot} <em>longest</em> conversations` : `Your <em>longest</em> conversation`) : P.top5.length > 1 ? `Your ${nbMot} most <em>advanced</em> projects` : `Your project of <em>the year</em>`)
    : conversations ? (P.top5.length > 1 ? `Tes ${nbMot} conversations les plus <em>longues</em>` : `Ta conversation la plus <em>longue</em>`) : P.top5.length > 1 ? `Tes ${nbMot} projets les plus <em>avancés</em>` : `Ton projet de <em>l'année</em>`;
  $("#rank").innerHTML = P.top5.map((x, i) => `
    <li class="reveal" style="--w:${(poids(x) / max).toFixed(3)}">
      <h3>${esc(x.nom)}</h3><span class="v">${poidsTxt(x)}</span>
      <span class="role">${[x.role, +x.jours > 0 ? (+x.jours === 1 ? $t("1 jour actif") : $t("{n} jours actifs", { n: fr(+x.jours) })) : "", x.dollars ? $t("{n} $ estimés", { n: fr(x.dollars) }) : ""].filter(Boolean).map(esc).join(" · ")}</span>
      <div class="bar" aria-hidden="true"><i></i></div></li>`).join("");
  const shots = P.top5.filter((x) => x.image).slice(0, 3);
  $("#shots").innerHTML = shots.map((x, i) => `
    <figure class="shot ${"abc"[i]} reveal">
      <img src="${esc(x.image)}" alt="${esc($t("Capture de {nom}", { nom: x.nom }))}" loading="lazy" width="1200" height="630">
      <figcaption><b>${esc(x.nom)}</b><span>${esc(x.legende || "")}</span></figcaption></figure>`).join("");
  /* une image qui ne se charge pas retire sa figure au lieu de montrer l'icône cassée ; sans aucune figure, le classement reprend toute la largeur */
  const uneColonne = () => { if (!$("#shots").children.length) $(".projets-grid").style.gridTemplateColumns = "1fr"; };
  $("#shots").querySelectorAll("img").forEach((img) => { img.onerror = () => { img.closest("figure").remove(); uneColonne(); }; });
  uneColonne();
  /* la relance au bout de la grille, tirée des vrais poids : l'écart entre le premier et le dernier projet décide de la phrase */
  if (!conversations) {
    const t0 = P.top5[0], tn = P.top5[P.top5.length - 1], ecart = poids(tn) ? poids(t0) / poids(tn) : Infinity;
    const poidsTxt = (x) => (x.tokens_milliards != null ? `${fr(x.tokens_milliards, 2)}${EN ? "B tokens" : " Md de tokens"}` : x.heures != null ? `${fr(x.heures, x.heures % 1 ? 1 : 0)}${EN ? "h" : " h"}` : "");
    const relance = EN ? (P.top5.length === 1 ? `${t0.nom} took the whole year, ${poidsTxt(t0)}: time to push it all the way to launch!`
      : ecart >= 3 ? `${t0.nom} got ${poidsTxt(t0)} and ${tn.nom} only ${poidsTxt(tn)}: time to give your smaller projects a boost!`
      : ecart >= 1.6 ? `From ${poidsTxt(t0)} for ${t0.nom} to ${poidsTxt(tn)} for ${tn.nom}, there's room to grow: time to boost the ones lagging behind!`
      : `Your ${nbMot} projects are neck and neck, from ${poidsTxt(tn)} to ${poidsTxt(t0)}: time to push one of them over the finish line!`)
      : P.top5.length === 1 ? `${t0.nom} a tout pris cette année, ${poidsTxt(t0)} : il serait temps de le booster jusqu'à sa sortie !`
      : ecart >= 3 ? `${t0.nom} a reçu ${poidsTxt(t0)} et ${tn.nom} seulement ${poidsTxt(tn)} : il serait temps de booster tes petits projets !`
      : ecart >= 1.6 ? `De ${poidsTxt(t0)} pour ${t0.nom} à ${poidsTxt(tn)} pour ${tn.nom}, il reste de la marge : il serait temps de booster ceux qui traînent !`
      : `Tes ${nbMot} projets avancent au coude-à-coude, de ${poidsTxt(tn)} à ${poidsTxt(t0)} : il serait temps d'en booster un jusqu'au bout !`;
    if (poidsTxt(t0)) { $("#projets-relance").textContent = relance; $("#projets-relance").hidden = false; }
  }
  $("#note-projets").innerHTML = `${P.part_atelier != null ? $t("{a} % de tes tokens vont à l'outillage{la} et {p} % au produit{lp}. ", { a: esc(P.part_atelier), la: P.libelle_atelier ? ` (${esc(P.libelle_atelier)})` : "", p: esc(P.part_portfolio), lp: P.libelle_produit ? ` (${esc(P.libelle_produit)})` : "" }) : ""}${phrases(P.limite)}${copyBtn(P.prompt, $t("Atelier et livrables"), $t("Copier le prompt qui trie l'atelier"), "sm")}`;
  });

  /* mois */
  essaie("mois", () => {
  M = ((D.mois && D.mois.classement) || []).filter((m) => m && typeof m.mois === "string" && m.mois.trim()).map((m) => ({ ...m, tokens_milliards: nombreOu(m.tokens_milliards), heures: nombreOu(m.heures), jours: nombreOu(m.jours) })).filter((m) => m.tokens_milliards != null || m.heures != null);
  if (M.length < 2) throw new Error("pas de mois chiffrés");
  $("#podium").innerHTML = M.slice(0, 3).map((m, i) => `
    <div class="step reveal"><h3>${esc(cap(m.mois.toLowerCase()))}</h3>
    <div class="v">${m.tokens_milliards != null ? `<span data-count="${m.tokens_milliards}" data-dec="${m.tokens_milliards < 1 ? 3 : 2}">0</span><small class="u">${EN ? "B tokens" : "Md tokens"}</small>` : `<span data-count="${m.heures || 0}" data-dec="${(m.heures || 0) % 1 ? 1 : 0}">0</span><small class="u">h</small>`}</div>
    <span class="r">${m.jours > 0 ? esc(m.jours === 1 ? $t("1 jour actif") : $t("{n} jours actifs", { n: fr(m.jours) })) : ""}${m.dollars ? ` · ${$t("{n} $ estimés", { n: fr(m.dollars) })}` : ""}</span></div>`).join("");
  const m1 = M[0].mois.split(" ")[0].toLowerCase(), m2 = M[1].mois.split(" ")[0].toLowerCase();
  /* en anglais, les mois gardent leur majuscule */
  $("#mois h2").innerHTML = EN ? `<em>${esc(cap(m1))}</em> takes gold, and ${esc(cap(m2))} silver` : `<em>${esc(cap(m1))}</em> décroche l'or, et ${esc(m2)} l'argent`;
  $("#note-mois").innerHTML = phrases(D.mois.limite);
  });

  /* aboutis (retouche du 2026-12-04) : un ton par statut, lu sur son id et non sur son rang, le même pour le segment de la barre et la pastille de sa colonne
     (styles.css, .t-*) ; les statuts qui avancent sont pleins, ceux qui dorment sont clairs et cerclés d'encre, pour rester visibles sur le jaune */
  const TON_STATUT = { publie: "t-publie", "en-cours": "t-encours", pause: "t-pause", archive: "t-archive", idees: "t-idees", idee: "t-idees" }, TONS_REPLI = ["t-publie", "t-encours", "t-pause", "t-archive", "t-idees", "t-autre"];
  const tonStatut = (c, i) => TON_STATUT[c.id] || TONS_REPLI[i % TONS_REPLI.length];
  essaie("aboutis", () => {
  A = aboutisDe(D);
  if (!A) throw new Error("pas de statuts");
  /* le titre ne compte comme publiés que les projets du statut « publie », et sans aucun projet publié il ne dit que le nombre de projets ouverts,
     plutôt qu'un « 0 projet publié » ou le chiffre d'un autre statut (recette du 2026-12-04) */
  const nPubT = (A.categories.find((c) => c.id === "publie") || {}).n || 0, nTot = A.total;
  $("#aboutis-titre").innerHTML = nPubT > 0
    ? (EN ? `${fr(nPubT)} project${nPubT === 1 ? "" : "s"} <em>published</em> out of ${fr(nTot)} started` : `${fr(nPubT)} projet${nPubT > 1 ? "s" : ""} <em>publié${nPubT > 1 ? "s" : ""}</em> sur ${fr(nTot)} ouvert${nTot > 1 ? "s" : ""}`)
    : (EN ? `${fr(nTot)} project${nTot === 1 ? "" : "s"} <em>started</em>` : `${fr(nTot)} projet${nTot > 1 ? "s" : ""} <em>ouvert${nTot > 1 ? "s" : ""}</em>`);
  $("#aboutis-viz").innerHTML = `
    <div class="mix" role="img" aria-label="${esc(A.categories.map((c) => `${c.n} ${c.nom.toLowerCase()}`).join(", "))}">
      ${A.categories.map((c, i) => `<div class="${tonStatut(c, i)}" style="--p:${(c.n / A.total * 100).toFixed(2)}%">${c.n > 1 ? c.n : ""}</div>`).join("")}</div>
    <div class="cats">${A.categories.map((c, i) => `<div class="cat ${c.id === "pause" ? "lacune" : ""}"><span class="cat-n ${tonStatut(c, i)}">${c.n}</span><div class="cat-txt"><h3>${esc(cap(c.nom.toLowerCase()))}</h3>${txt(c.projets).trim() ? `<p>${esc(txt(c.projets))}</p>` : ""}</div></div>`).join("")}</div>`;
  /* la phrase selon le cas, sur les vrais nombres : douze projets ouverts ou plus, c'est l'heure du tri ; cinq ou moins, on continue sur sa lancée ; entre les deux, on garde le cap */
  const nPause = (A.categories.find((c) => c.id === "pause") || {}).n || 0, nPub = A.categories[0].id === "publie" ? A.categories[0].n : 0;
  const phraseA = EN ? (A.total >= 12 ? `OMG, ${A.total} open projects${nPause ? `, ${nPause} of them on pause` : ""}: a little sorting wouldn't hurt!`
    : A.total <= 5 ? (nPub ? `${nPub} published out of ${A.total}, that's a great streak: keep it up!` : `${A.total} open project${Number(A.total) === 1 ? "" : "s"}, enough to stay focused: keep up the momentum!`)
    : `${A.total} open projects, that's still manageable: stay the course and don't spread yourself thin!`)
    : A.total >= 12 ? `OMG, ${A.total} projets ouverts${nPause ? ` dont ${nPause} en pause` : ""} : faire le tri, ce serait pas mal !`
    : A.total <= 5 ? (nPub ? `${nPub} publié${nPub > 1 ? "s" : ""} sur ${A.total}, c'est une belle lancée : continue comme ça !` : `${A.total} projet${A.total > 1 ? "s" : ""} ouvert${A.total > 1 ? "s" : ""}, de quoi rester concentré : continue sur ta lancée !`)
    : `${A.total} projets ouverts, c'est encore tenable : garde le cap et ne t'éparpille pas !`;
  /* la phrase passe à la ligne après les deux-points : le constat, puis le conseil */
  $("#aboutis-relance").innerHTML = EN ? esc(phraseA).replace(/: /, ":<br>") : esc(phraseA).replace(/ : /, "&nbsp;:<br>"); $("#aboutis-relance").hidden = false;
  $("#note-aboutis").innerHTML = phrases(A.limite);
  });

  /* skills, agents et compteurs */
  essaie("outils", () => {
  const S = D.skills || {}, G = D.agents || {}, Cp = D.compteurs;
  const lignes = Cp ? (Cp.lignes || [[$t("skills installés"), Cp.skills], [$t("cas de garde-fous"), Cp.cas_garde_fous], [$t("actions refusées"), Cp.actions_refusees], [$t("décisions écrites"), Cp.decisions], [$t("nuits de l'agent de nuit"), Cp.nuits_agent], [$t("idées mises de côté"), Cp.idees_parking]]).filter((l) => l[1] != null) : [];
  const blocs = [S.top && S.top.length ? list("Skills", "skill", S.top) : "", G.top && G.top.length ? list("Agents", "agent", G.top) : "", lignes.length ? `<div class="list"><h3><span class="list-ico">${ICONES.compteur}</span><span class="list-titre">${esc(cap(Cp.titre || $t("Tes compteurs")))}</span></h3><ol>${lignes.map(([l, n]) => `<li><span>${esc(l)}</span><b>${fr(n)}</b></li>`).join("")}</ol></div>` : ""].filter(Boolean);
  if (!blocs.length) throw new Error("pas d'outils");
  $("#cols").innerHTML = blocs.join("");
  /* une source qui redit la précédente ne s'affiche pas deux fois */
  $("#note-outils").innerHTML = phrases(...[S.source, S.limite, G.source, G.limite, Cp && Cp.source, Cp && Cp.limite].filter((s, i, l) => s && l.indexOf(s) === i));
  });

  /* connexions */
  essaie("connexions", () => {
  const X = D.connexions;
  if (!X) throw new Error("pas de connexions");
  const blocs = [X.mcp && X.mcp.length ? list($t("Serveurs MCP"), "mcp", X.mcp, true) : "", X.outils && X.outils.length ? list($t("Outils intégrés"), "outil", X.outils) : "", X.cli && X.cli.length ? list($t("Ligne de commande"), "terminal", X.cli) : ""].filter(Boolean);
  if (!blocs.length) throw new Error("connexions vides");
  $("#cols-cx").innerHTML = blocs.join("");
  /* Claude réagit à l'outil intégré qu'il a le plus appelé : ce chiffre n'existe que pour qui code avec lui, mesuré par le script */
  const o1 = statut(X) === "compté" && X.outils && X.outils[0], rire = o1 ? blague("outil", o1.n, { outil: o1.nom }) : "";
  if (rire) $("#cols-cx").insertAdjacentHTML("afterend", bulleClaude(rire, "blague-page reveal"));
  $("#note-cx").innerHTML = `${X.total_mcp != null ? `<b>${$t("{n} appels MCP au total.", { n: fr(X.total_mcp) })}</b> ` : ""}${phrases(X.source, X.limite)}`;
  });

  /* rythme */
  essaie("rythme", () => {
  if (!R.jour_semaine) throw new Error("pas de rythme");
  /* le moment de la journée se dit en clair (« plutôt le matin ») ; les anciens libellés des blocs déjà collés sont traduits au passage */
  /* les libellés des blocs déjà collés (« du matin ») et ceux du script (« plutôt le matin ») se disent en anglais quand la page l'est */
  const HORAIRE = EN ? { "oiseau de nuit": "mostly at night", "lève-tôt": "mostly early in the morning", "du matin": "mostly in the morning", "de l'après-midi": "mostly in the afternoon", "du soir": "mostly in the evening", "plutôt la nuit": "mostly at night", "plutôt tôt le matin": "mostly early in the morning", "plutôt le matin": "mostly in the morning", "plutôt l'après-midi": "mostly in the afternoon", "plutôt le soir": "mostly in the evening" }
    : { "oiseau de nuit": "plutôt la nuit", "lève-tôt": "plutôt tôt le matin", "du matin": "plutôt le matin", "de l'après-midi": "plutôt l'après-midi", "du soir": "plutôt le soir" };
  if (R.heure_pic && R.heure_pic.heure == null) R.heure_pic = null;
  if (R.heure_pic && !R.horaire) { const hh = heureNum(R.heure_pic.heure); R.horaire = hh < 5 || hh >= 23 ? "oiseau de nuit" : hh < 9 ? "lève-tôt" : hh < 12 ? "du matin" : hh < 18 ? "de l'après-midi" : "du soir"; }
  if (R.heure_pic && R.horaire) R.heure_pic.note = `${R.heure_pic.note ? R.heure_pic.note + ", " : ""}${HORAIRE[R.horaire] || R.horaire}`;
  /* « Tuesday » devient « Tuesdays » ; un jour écrit en français reste tel quel */
  const jours = (j) => (/day$/i.test(j) ? `${cap(j)}s` : j);
  $("#rythme h2").innerHTML = EN ? `You mostly work on <em>${esc(jours(R.jour_semaine))}</em>${R.heure_pic ? `, around ${esc(R.heure_pic.heure)}` : ""}` : `Tu travailles surtout le <em>${esc(R.jour_semaine)}</em>${R.heure_pic ? `, vers ${esc(R.heure_pic.heure)}` : ""}`;
  const cartes = EN ? [R.jour_pic && R.jour_pic.date && ["jour", R.jour_pic.date, `your biggest day${R.jour_pic.heures != null ? `, ${fr(R.jour_pic.heures, R.jour_pic.heures % 1 ? 1 : 0)}h of work` : ""}`, 1], R.heure_pic && R.heure_pic.heure && ["heure", R.heure_pic.heure, `your busiest hour${R.heure_pic.note ? `, ${R.heure_pic.note}` : ""}`, 0], R.plus_longue && R.plus_longue.duree && ["longue", R.plus_longue.duree, `your longest session${txt(R.plus_longue.quand).trim() ? `, ${txt(R.plus_longue.quand)}` : ""}`, 0], R.serie && nombreOu(R.serie.jours) >= 2 && ["serie", `${fr(+R.serie.jours)} days`, `in a row, your longest streak${+R.serie.sur_jours_actifs > 1 ? ` out of ${fr(+R.serie.sur_jours_actifs)} active days` : ""}`, 0]].filter(Boolean)
    : [R.jour_pic && R.jour_pic.date && ["jour", R.jour_pic.date, `ton plus gros jour${R.jour_pic.heures != null ? `, ${fr(R.jour_pic.heures, R.jour_pic.heures % 1 ? 1 : 0)} h de travail` : ""}`, 1], R.heure_pic && R.heure_pic.heure && ["heure", R.heure_pic.heure, `ton heure la plus chargée${R.heure_pic.note ? `, ${R.heure_pic.note}` : ""}`, 0], R.plus_longue && R.plus_longue.duree && ["longue", R.plus_longue.duree, `ta plus longue session${txt(R.plus_longue.quand).trim() ? `, ${txt(R.plus_longue.quand)}` : ""}`, 0], R.serie && nombreOu(R.serie.jours) >= 2 && ["serie", `${fr(+R.serie.jours)} jours`, `d'affilée, ta plus longue série${+R.serie.sur_jours_actifs > 1 ? ` sur ${fr(+R.serie.sur_jours_actifs)} jours actifs` : ""}`, 0]].filter(Boolean);
  $("#rgrid").innerHTML = cartes.map(([ic, b, s, hl], i) => `<div class="rcard reveal ${hl ? "hl" : ""}" style="--i:${i}"><span class="rcard-ico">${ICONES[ic] || ""}</span><b>${esc(b)}</b><span class="rcard-txt">${esc(cap(s))}</span></div>`).join("");
  $("#rgrid").dataset.n = cartes.length;
  $("#note-rythme").innerHTML = `${phrases(R.limite)}${R.jour_record_tokens ? (EN ? ` On the token side, your record day is ${esc(R.jour_record_tokens.date)}${R.jour_record_tokens.dollars ? ` ($${fr(R.jour_record_tokens.dollars)} estimated)` : ""}.` : ` Côté tokens, ton jour record est le ${esc(R.jour_record_tokens.date)}${R.jour_record_tokens.dollars ? ` (${fr(R.jour_record_tokens.dollars)} $ estimés)` : ""}.`) : ""}`;
  });

  /* titre de l'année */
  essaie("titre", () => {
  T = D.titre_annee;
  if (!T || !T.titre) { T = null; throw new Error("pas de titre"); }
  $("#titre-annee").innerHTML = EN ? `“<em>${esc(cap(T.titre))}</em>”` : `« <em>${esc(cap(T.titre))}</em> »`;
  $("#titre-legende").textContent = txt(T.legende);
  /* une case de fiche sans vraie valeur (« à écrire par toi », « non mesurable ») reste masquée */
  $("#fiche").innerHTML = (T.fiche || []).filter((f) => f.valeur && !/^(à écrire|non mesurable|to be written|not measurable|…)/i.test(f.valeur)).map((f) => `<div><dt>${esc(f.champ)}</dt><dd>${esc(f.valeur)}</dd></div>`).join("");
  /* une fiche sans case (toutes écrites dans l'autre langue) ne laisse pas de cadre vide */
  $("#fiche").hidden = !$("#fiche").children.length;
  $("#note-titre").innerHTML = phrases(T.source, T.limite);
  });

  /* conclusion : chaque colonne n'apparaît que si elle a du contenu */
  essaie("conclusion", () => {
  const C = D.conclusion;
  if (!C) throw new Error("pas de conclusion");
  const col = (id, ok) => { const el = $("#" + id).closest(".ccl"); if (!ok) el.hidden = true; return ok; };
  const n = [
    col("ccl-place", C.mettre_en_place && C.mettre_en_place.length) && ($("#ccl-place").innerHTML = C.mettre_en_place.map((x) => `<li><div><h4>${esc(x.titre)}</h4><p class="g">${md(txt(x.texte))}</p>${copyBtn(x.prompt, x.titre, $t("Copier le prompt"), "sm")}</div></li>`).join("")),
    col("ccl-fixes", C.objectifs_fixes && C.objectifs_fixes.length) && ($("#ccl-fixes").innerHTML = C.objectifs_fixes.map((o) => `<li><span class="p">${esc(o.projet)}</span>${txt(o.texte).trim() ? `<span class="t">${esc(cap(txt(o.texte)))}</span>` : ""}${o.echeance ? `<span class="e">${$t("Échéance : {e}", { e: esc(txt(o.echeance).replace(/^\s*(échéance|deadline)\s*:?\s*/i, "")) })}</span>` : ""}${o.sert_a ? `<span class="e">${$t("Ce que ça t'apporte : {s}", { s: esc(o.sert_a) })}</span>` : ""}${copyBtn(o.prompt, o.projet, $t("Copier le prompt"), "sm")}</li>`).join("")),
    col("ccl-definir", C.objectifs_a_definir && C.objectifs_a_definir.length) && (($("#ccl-note").textContent = txt(C.a_definir_note)), ($("#ccl-note").hidden = !txt(C.a_definir_note).trim()), ($("#ccl-definir").innerHTML = C.objectifs_a_definir.map((x) => `<li><span>${esc(x.nom)}</span>${copyBtn(x.prompt, x.nom, $t("Copier le prompt"), "sm")}</li>`).join(""))),
    col("ccl-reco", C.recommandations && C.recommandations.length) && ($("#ccl-reco").innerHTML = C.recommandations.map((x) => `<li><div><h4>${esc(x.titre)}</h4><p class="g">${md(txt(x.texte))}</p>${copyBtn(x.prompt, x.titre, $t("Copier le prompt"), "sm")}</div></li>`).join(""))
  ].filter(Boolean).length;
  if (!n) throw new Error("conclusion vide");
  $("#note-ccl").innerHTML = phrases(C.source, C.limite);
  });

  /* pour passer au niveau supérieur : seulement avec un Wrapped, chaque sujet choisi par Claude avec son « pourquoi » en entier, puis le geste et le lien
     officiel de la table de la page ; une adresse écrite dans le bloc n'est jamais affichée */
  essaie("niveau", () => {
    if (vitrine) return;
    const pistes = conseilsDe(D);
    if (!pistes.length) throw new Error("pas de conseils");
    $("#pistes").innerHTML = pistes.map(({ sujet, pourquoi }) => { const c = CONSEILS[sujet]; return `<li class="piste reveal"><h3>${esc(c.titre)}</h3><p class="piste-pourquoi">${esc(phr(pourquoi || c.pourquoi))}</p><p class="piste-comment">${$t("Pour t'y mettre,")} ${md(c.comment)}</p><a class="lien lien-action" href="${esc(c.url)}" target="_blank" rel="noopener">${$t("Lire la doc officielle")}${c.en ? ", en anglais" : ""}<span class="sr-only">${esc($t(" : {titre} (nouvel onglet)", { titre: c.titre }))}</span></a></li>`; }).join("");
    $("#niveau").hidden = false;
  });

  /* cartes à partager : un lecteur de stories, une idée par carte, et seulement les cartes dont la donnée existe (cartesDe, plus haut) */
  const top = (P.top5 || [])[0] || {};
  const { cards, hd, ft } = cartesDe(D);
  /* une nouvelle carte sans sa donnée rejoint « ce qui manque », avec le prompt qui la complète */
  [["favoris", "tes messages"], ["contexte", "ton contexte"], ["personnage", "ton personnage"]].forEach(([id, cat]) => { if (!cards.some((k) => k.cat === cat) && !manques.includes(id)) manques.push(id); });
  const slider = $("#slider");
  /* un div plutôt qu'un article, parce qu'article n'accepte pas role="group" (axe, aria-allowed-role) ; le motif carrousel de l'APG reste le même */
  slider.innerHTML = cards.map((k, i) => `<div class="card ${k.cls}" data-carte="${idCarte(k.cat)}" role="group" aria-roledescription="${$t("carte")}" aria-label="${$t("Carte {i} sur {n}", { i: i + 1, n: cards.length })}">${hd()}${k.body}${ft(k.cat)}</div>`).join("");
  /* frappe du premier prompt dès que sa carte est vraiment à l'écran (elle l'est souvent dès l'arrivée, deuxième du rail), pour qu'elle ne montre jamais un terminal vide */
  const typeIn = slider.querySelector(".type-in");
  const typer = () => { if (!typeIn || typeIn.dataset.done) return; typeIn.dataset.done = "1"; const t = typeIn.dataset.text; if (reduce) { typeIn.textContent = t; return; } let i = 0; const tick = () => { typeIn.textContent = t.slice(0, ++i); if (i < t.length) setTimeout(tick, 28); }; tick(); };
  const dots = $("#dots"), items = [...slider.children], barrePlein = $("#barre-plein"), barreCompte = $("#barre-compte");
  dots.innerHTML = items.map((_, i) => `<button type="button" role="tab" aria-selected="${i === 0}" aria-label="${$t("Carte {i} sur {n}", { i: i + 1, n: items.length })}"><span></span></button>`).join("");
  /* L'index est l'état de référence : un appui pendant un défilement en cours ne se perd pas */
  let idx = 0, timer = 0;
  /* la barre du slider : un trait continu qui suit la progression, des points cliquables et le numéro de la carte */
  const majBarre = (p) => { if (barrePlein) barrePlein.style.transform = `scaleX(${Math.max(0, Math.min(1, p)).toFixed(4)})`; };
  /* les flèches s'effacent au bout du rail : au départ, la flèche de gauche ne recouvre plus la première carte */
  /* l'aperçu du bloc de partage (posé plus bas, une fois le bloc prêt) suit la carte courante */
  let majApercu = null;
  const paint = () => { if (majApercu) majApercu(); items.forEach((c, j) => { if (j === idx) c.setAttribute("aria-current", "true"); else c.removeAttribute("aria-current"); }); dots.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-selected", j === idx)); if (barreCompte) barreCompte.textContent = `${idx + 1} / ${items.length}`; $("#prev").classList.toggle("au-bout", idx === 0); $("#next").classList.toggle("au-bout", idx === items.length - 1); if (typeIn && typeIn.closest(".card") === items[idx]) typer(); };
  if (typeIn) { const carteTerm = typeIn.closest(".card"), oT = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { oT.disconnect(); typer(); } }, { threshold: 0.6 }); oT.observe(carteTerm); }
  /* la jauge du contexte se remplit quand sa carte est vraiment à l'écran : la classe « vue » ne l'anime que dans #slider et hors mouvement réduit (styles.css),
     si bien que l'export, la story et l'éventail la montrent pleine et immobile */
  slider.querySelectorAll(".jauge").forEach((j) => { const c = j.closest(".card"), oJ = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { oJ.disconnect(); c.classList.add("vue"); } }, { threshold: 0.6 }); oJ.observe(c); });
  /* positions mesurées à l'écran, si bien que le zoom des cartes (défilement vertical) ne fausse rien */
  const leftOf = (i) => items[i].getBoundingClientRect().left - items[0].getBoundingClientRect().left;
  const padL = () => parseFloat(getComputedStyle(slider).paddingLeft);
  const maxScroll = () => slider.scrollWidth - slider.clientWidth;
  const nearest = (x, max = maxScroll()) => { x = Math.max(0, Math.min(max, x)); let best = 0, d = 1e9; items.forEach((_, i) => { const e = Math.abs(Math.min(max, leftOf(i)) - x); if (e < d) { d = e; best = i; } }); return best; };

  /* Défilement vertical des cartes : quand la section arrive, le défilement de la page fait glisser le rail de cartes à l'horizontale, puis reprend
     normalement après la dernière. La piste fait 100vh plus la course du rail ; la scène, collée en haut, garde le titre, le rail et l'export dans un
     seul écran (les cartes se mettent à l'échelle par zoom). Sous mouvement réduit et sur un écran tactile étroit, le slider natif revient. */
  const scene = $("#cartes"), piste = $("#cartes-piste");
  const modeDefile = () => !!piste && !scene.hidden && !reduce && !(matchMedia("(pointer: coarse)").matches && innerWidth < 700);
  let defile = false, course = 0, rafD = 0;
  const courseRail = () => { const n = items.length - 1, cs = getComputedStyle(slider); const visible = slider.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); return Math.max(0, items[n].getBoundingClientRect().right - items[0].getBoundingClientRect().left - visible); };
  const debutPiste = () => { const m = document.querySelector("main"); m.classList.add("sans-pile"); const t = piste.getBoundingClientRect().top + scrollY; m.classList.remove("sans-pile"); return t; };
  const suitDefile = () => {
    rafD = 0; if (!defile) return;
    const p = course ? Math.max(0, Math.min(1, -piste.getBoundingClientRect().top / course)) : 0, x = p * course;
    slider.style.translate = `${(-x).toFixed(1)}px 0`;
    majBarre(p);
    const i = x >= course - 2 ? items.length - 1 : nearest(x, course); if (i !== idx) { idx = i; paint(); }
  };
  const calerDefile = () => {
    defile = modeDefile();
    scene.classList.toggle("defile", defile);
    if (!defile) { slider.style.translate = ""; piste && (piste.style.height = ""); scene.style.removeProperty("--z"); return; }
    /* la hauteur des cartes : tout ce qui n'est pas carte tient d'abord, les cartes prennent le reste de l'écran (entre 55 % et 100 % de leur taille) */
    scene.style.setProperty("--z", "1");
    const sc = scene.querySelector(".cartes-scene"), hCarte = items[0].getBoundingClientRect().height;
    sc.style.height = "auto"; const total = sc.offsetHeight; sc.style.height = "";
    const reste = innerHeight - (total - hCarte);
    scene.style.setProperty("--z", String(Math.max(0.55, Math.min(1, reste / hCarte)).toFixed(3)));
    course = courseRail();
    piste.style.height = `${Math.round(innerHeight + course)}px`;
    suitDefile();
  };
  /* aller à une carte : en défilement vertical, la page descend jusqu'à la position de la carte ; sinon le rail glisse */
  const allerDefile = (i, doux = true) => { const x = Math.min(course, leftOf(i)), y = Math.round(debutPiste() + x); scrollTo({ top: y, behavior: doux && !reduce && Math.abs(y - scrollY) < innerHeight * 3 ? "smooth" : "auto" }); };

  /* Le défilement piloté du slider natif est un ressort sur scrollLeft : il part toujours de la position affichée, hérite de la vitesse en cours,
     et se laisse reprendre à tout instant (une flèche, un point ou la souris pendant le mouvement ne font que changer la cible). */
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
  const goTo = (i, v0 = vitesse(), bounce = false) => {
    idx = Math.max(0, Math.min(items.length - 1, i)); paint();
    if (defile) { allerDefile(idx); return; }
    springTo(leftOf(idx), v0, bounce ? 0.85 : 1, 0.4);
  };
  const current = () => nearest(slider.scrollLeft);
  const sync = () => { if (defile) return; majBarre(maxScroll() ? slider.scrollLeft / maxScroll() : 0); clearTimeout(timer); timer = setTimeout(() => { const atEnd = slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 2; idx = atEnd ? Math.max(idx, current()) : current(); paint(); }, 140); };
  slider.addEventListener("scroll", sync, { passive: true });
  $("#prev").addEventListener("click", () => goTo(idx - 1));
  $("#next").addEventListener("click", () => goTo(idx + 1));
  dots.querySelectorAll("button").forEach((b, i) => b.addEventListener("click", () => goTo(i)));
  slider.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); goTo(idx + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); goTo(idx - 1); } if (e.key === "Home") { e.preventDefault(); goTo(0); } if (e.key === "End") { e.preventDefault(); goTo(items.length - 1); } });
  if (piste) {
    addEventListener("scroll", () => { if (defile && !rafD) rafD = requestAnimationFrame(suitDefile); }, { passive: true });
    let rafR = 0; const recale = () => { if (!rafR) rafR = requestAnimationFrame(() => { rafR = 0; calerDefile(); }); };
    addEventListener("resize", recale); addEventListener("load", recale); document.fonts && document.fonts.ready.then(recale);
    calerDefile();
  }

  /* Glisser à la souris (slider natif seulement) : le doigt et les cartes bougent ensemble, l'élan est projeté pour choisir la carte d'arrivée,
     puis le ressort reprend à la vitesse du lâcher. Au doigt et au trackpad, c'est la physique native du défilement qui joue. */
  let drag = null;
  const rubber = (over, dim = 400, c = 0.55) => (over * dim * c) / (dim + c * over);
  slider.addEventListener("pointerdown", (e) => {
    if (defile || e.pointerType !== "mouse" || e.button !== 0) return;
    const v0 = vitesse(); stopAnim();
    drag = { id: e.pointerId, x0: e.clientX, s0: slider.scrollLeft, v0, hist: [[performance.now(), e.clientX]], moved: false };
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
    if (!d.moved) return;
    const [t0, x0] = d.hist[0], [t1, x1] = d.hist[d.hist.length - 1];
    const v = t1 > t0 ? -(x1 - x0) / ((t1 - t0) / 1000) : 0;
    if (slider.style.transform) { const from = slider.style.transform; slider.style.transform = ""; if (!reduce) slider.animate([{ transform: from }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }); }
    const projection = slider.scrollLeft + ((v / 1000) * 0.998) / (1 - 0.998);
    idx = nearest(projection); paint();
    springTo(leftOf(idx), v, Math.abs(v) > 300 ? 0.85 : 1, 0.4);
  };
  slider.addEventListener("pointerup", finDrag);
  slider.addEventListener("pointercancel", finDrag);
  slider.addEventListener("lostpointercapture", (e) => { if (drag && e.pointerId === drag.id) finDrag(e); });

  /* Export PNG : la carte est dessinée dans un SVG (foreignObject) avec les polices embarquées, puis rendue sur un canvas 1080 × 1920 */
  const W = 360, H = 640, SCALE = 3, XH = "http://www.w3.org/1999/xhtml";
  let exportCss = null;
  /* sous l'export, seules les erreurs à corriger restent en ligne (avec l'erreur douce) ; la progression et la réussite passent par un toast */
  const etat = (m) => { $("#copie-etat").textContent = m; if (m) Ret.son("erreur"); };
  const asData = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
  async function cssPourExport() {
    if (exportCss) return exportCss;
    const polices = [["Overused Grotesk", "fonts/overused-grotesk-vf.woff2", "300 900", "normal"], ["Apfel Grotezk", "fonts/apfel-grotezk-400.woff2", "400", "normal"], ["Apfel Grotezk", "fonts/apfel-grotezk-700.woff2", "700", "normal"]];
    const faces = await Promise.all(polices.map(async ([f, u, w, st]) => `@font-face{font-family:"${f}";src:url(${await asData(await (await fetch(u)).blob())}) format("woff2");font-weight:${w};font-style:${st}}`));
    const feuille = (await (await fetch(document.querySelector('link[rel="stylesheet"][href^="styles.css"]').getAttribute("href"))).text()).replace(/@font-face\s*\{[^}]*\}/g, "");
    exportCss = faces.join("") + feuille;
    return exportCss;
  }
  const TEXTE_EXPORT = ["font-size", "font-family", "font-weight", "font-style", "font-stretch", "font-variant-numeric", "font-feature-settings", "font-variation-settings", "font-kerning", "letter-spacing", "word-spacing", "line-height", "text-transform", "text-rendering", "-webkit-font-smoothing"];
  async function carteEnPng(card, echelle = SCALE, type = "image/png", qualite) {
    /* fidélité à l'écran (retour d'un testeur au téléphone, 2026-12-04) : une carte affichée se rend à sa largeur d'écran (320 px sur un téléphone de 390),
       avec les tailles de texte que le navigateur a calculées pour elle, puis s'agrandit jusqu'à 1080 px de large, si bien que l'image garde les retours
       à la ligne et les proportions de la carte qu'on voit ; la largeur est celle du style calculé, avant le zoom du lecteur sur grand écran, comme les tailles
       de texte. Une carte hors de la page (celles de l'e-mail d'un bloc qui vient d'être collé) garde la largeur de 360 px */
    const largeur = card.isConnected ? parseFloat(getComputedStyle(card).width) : 0, affichee = largeur > 0;
    const w0 = affichee ? largeur : W, h0 = (w0 * H) / W;
    const racine = document.createElementNS(XH, "div");
    racine.setAttribute("xmlns", XH);
    racine.style.cssText = `width:${w0}px;height:${h0}px;margin:0;font-family:"Overused Grotesk",sans-serif`;
    const style = document.createElementNS(XH, "style");
    style.textContent = await cssPourExport();
    const clone = card.cloneNode(true);
    /* le filet de la carte devient transparent au lieu de disparaître, pour que le texte garde exactement la largeur qu'il a à l'écran ;
       le texte de la carte hérite aussi de la page (chiffres tabulaires, interlettrage, graisse, interligne) : ces valeurs calculées sont recopiées sur
       chaque élément, puisque l'image n'a pas les ancêtres de la carte */
    if (affichee) { const dst = [clone, ...clone.querySelectorAll("*")]; [card, ...card.querySelectorAll("*")].forEach((e, i) => { const d = dst[i]; if (!d || !d.style) return; const cs = getComputedStyle(e); TEXTE_EXPORT.forEach((p) => d.style.setProperty(p, cs.getPropertyValue(p))); }); }
    /* parcours : le premier prompt s'écrit lettre à lettre quand on passe sur sa carte ; l'image le prend toujours en entier */
    clone.querySelectorAll(".type-in").forEach((t) => { t.textContent = t.dataset.text || t.textContent; });
    clone.style.cssText = `width:${w0}px;height:${h0}px;aspect-ratio:auto;box-shadow:none;margin:0;border-color:transparent;border-radius:0;transform:none;${affichee ? TEXTE_EXPORT.map((p) => `${p}:${clone.style.getPropertyValue(p)}`).join(";") : ""}`;
    racine.append(style, clone);
    const xml = new XMLSerializer().serializeToString(racine);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w0}" height="${h0}"><foreignObject width="100%" height="100%">${xml}</foreignObject></svg>`;
    /* data: plutôt que blob:, parce que Chrome marque le canvas comme souillé avec un blob SVG qui contient un foreignObject */
    const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error("rendu SVG refusé")); img.src = url; });
    /* Safari dessine parfois l'image avant d'avoir appliqué ses polices embarquées : on attend qu'elle soit décodée */
    if (img.decode) await img.decode().catch(() => {});
    const c = document.createElement("canvas");
    c.width = Math.round(W * echelle); c.height = Math.round(H * echelle);
    const ctx = c.getContext("2d");
    const k = (W * echelle) / w0;
    ctx.scale(k, k); ctx.drawImage(img, 0, 0);
    return await new Promise((res, rej) => c.toBlob((b) => b ? res(b) : rej(new Error("toBlob")), type, qualite));
  }
  /* le téléchargement par lien : un fichier nommé, un lien posé dans la page le temps du clic, et une adresse gardée une minute, parce qu'un téléphone lent
     la lisait parfois après qu'elle avait été rendue (le fichier prenait alors un nom illisible) */
  const telecharger = (blob, nom) => {
    const f = typeof File === "function" ? new File([blob], nom, { type: blob.type }) : blob, a = document.createElement("a");
    a.href = URL.createObjectURL(f); a.download = nom; a.rel = "noopener"; a.hidden = true;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };
  /* le nom de chaque image : son rang et sa carte, dans la langue de la page, comme les pièces jointes de l'e-mail (api/_email-wrap.js, NOMS_CARTES) */
  const NOMS_EN = { "le-debut": "the-start", "ta-premiere-trace": "your-first-prompt", "le-temps-passe": "time-spent", "ton-modele": "your-model", "les-mots": "the-words", "tes-manieres": "your-manners", "tes-messages": "your-messages", "ton-contexte": "your-context", "tes-jours": "your-days", "ton-profil": "your-profile", "ton-point-fort": "your-strong-suit", "ta-marge-de-progres": "your-room-to-grow", "le-plus-gros-succes": "your-biggest-win", "le-projet-n-1": "your-1-project", "ton-plus-gros-jour": "your-biggest-day", "ton-rythme": "your-rhythm", "ton-flop": "your-flop", "l-atelier-et-le-produit": "tooling-and-product", "ton-personnage": "your-character", "le-resume": "the-summary" };
  const nomCarte = (i) => { const id = (items[i] && items[i].dataset.carte) || "", slug = Object.hasOwn(NOMS_EN, id) ? (EN ? NOMS_EN[id] : id) : ""; return `claude-wrapped-2026-${String(i + 1).padStart(2, "0")}${slug ? "-" + slug : ""}.png`; };
  const NOM_PDF = "claude-wrapped-2026.pdf";
  /* au téléphone, les fichiers passent par la feuille de partage du système quand elle sait prendre des fichiers (Safari sur iPhone, Chrome sur Android) :
     « Enregistrer dans Fichiers » et « Enregistrer les images » y gardent le nom de chaque fichier, alors qu'un lien de téléchargement y donne souvent un
     nom illisible (retour d'un testeur, 2026-12-04). Dix fichiers au plus par feuille, la limite de Chrome, et comme la feuille ne s'ouvre que sur un geste,
     la suite (ou une feuille refusée parce que la fabrication a pris trop de temps) se donne par un bouton qu'on touche */
  const auDoigtExport = matchMedia("(hover: none) and (pointer: coarse)").matches;
  const feuillePour = (files) => { try { return !!(auDoigtExport && navigator.share && navigator.canShare && navigator.canShare({ files })); } catch { return false; } };
  const LOT_FEUILLE = 10;
  const proposerFeuille = (files, texte) => new Promise((ok) => {
    document.querySelectorAll(".feuille-suite").forEach((x) => x.remove());
    const b = document.createElement("button"); b.type = "button"; b.className = "btn outline feuille-suite"; b.textContent = texte;
    b.addEventListener("click", async () => { try { await navigator.share({ files }); b.remove(); ok(true); } catch (e) { b.remove(); ok(e && e.name === "AbortError" ? null : false); } }, { once: true });
    $("#copie-etat").insertAdjacentElement("beforebegin", b); b.focus();
  });
  /* rend true quand tout est parti, null quand la personne a refermé la feuille, false quand la feuille a échoué et que le lien prend le relais */
  const versFeuille = async (files, id) => {
    for (let k = 0; k < files.length; k += LOT_FEUILLE) {
      const lot = files.slice(k, k + LOT_FEUILLE), texte = files.length === 1 ? $t("Enregistrer le fichier") : $t("Enregistrer les cartes {a} à {b}", { a: k + 1, b: k + lot.length });
      let fait = null;
      if (!k) { try { await navigator.share({ files: lot }); fait = true; } catch (e) { if (e && e.name === "AbortError") { Ret.fermer(id); return null; } } }
      if (fait !== true) { Ret.fermer(id); id = 0; fait = await proposerFeuille(lot, texte); }
      if (fait === null) return null;
      if (fait === false) return false;
    }
    return true;
  };
  const enregistre = (t) => t && t.replace("sont dans tes téléchargements", "sont enregistrées").replace("are in your downloads", "are saved");
  /* parcours : jamais de cause technique à l'écran, seulement le geste qui marche à la place */
  const echec = (e) => { console.warn("export :", e && e.message); etat($t("L'image n'a pas pu se fabriquer dans ce navigateur, alors ouvre la page dans Chrome ou dans Safari à jour, et relance.")); return false; };
  /* chaque carte fabriquée reste en mémoire le temps de la visite : le partage qui suit un téléchargement part aussitôt, sans refaire l'image,
     ce qui garde la feuille de partage dans le geste de la personne (Safari la refuse sinon) */
  const pretes = new Map(), enFabrication = new Map();
  const rendre = (i) => {
    if (!enFabrication.has(i)) enFabrication.set(i, carteEnPng(items[i]).then((b) => { pretes.set(i, b); return b; }, (e) => { enFabrication.delete(i); throw e; }));
    return enFabrication.get(i);
  };
  /* pendant la fabrication, un seul toast d'attente avec le chargeur, mis à jour pas à pas, qui devient la réussite à la fin (ou disparaît sur une erreur) */
  const enAttente = (m, id) => Ret.toast({ texte: m, etat: "attente", ico: CHARGEUR }, id);
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  /* fin : le texte de réussite à la place du texte par défaut (l'e-mail qui vient de partir, par exemple) */
  const EXPORTS = {
    "png-all": async (fin) => {
      let id = 0; etat("");
      try {
        const blobs = [];
        for (let i = 0; i < items.length; i++) { if (!pretes.has(i)) id = enAttente($t("Carte {i} sur {n}…", { i: i + 1, n: items.length }), id); blobs.push(await rendre(i)); }
        const files = blobs.map((b, i) => new File([b], nomCarte(i), { type: "image/png" }));
        if (feuillePour(files.slice(0, LOT_FEUILLE))) {
          const r = await versFeuille(files, id);
          if (r) { Ret.toast({ texte: enregistre(fin) || $t("Tes {n} cartes sont enregistrées avec leur nom.", { n: items.length }), etat: "succes", son: "telechargement" }); return true; }
          if (r === null) return false;
        }
        for (let i = 0; i < blobs.length; i++) { id = enAttente($t("Carte {i} sur {n}…", { i: i + 1, n: items.length }), id); telecharger(blobs[i], nomCarte(i)); await pause(350); }
        Ret.toast({ texte: fin || $t("Tes {n} cartes sont dans tes téléchargements, et s'il en manque, autorise les téléchargements multiples puis relance.", { n: items.length }), etat: "succes", son: "telechargement" }, id);
        return true;
      } catch (e) { Ret.fermer(id); return echec(e); }
    },
    /* un vrai fichier PDF fabriqué dans la page, sans la boîte d'impression : une page par carte, au format exact de la carte, sans marge */
    pdf: async (fin) => {
      let id = 0; etat("");
      try {
        const pages = [];
        for (let i = 0; i < items.length; i++) { id = enAttente($t("Page {i} sur {n}…", { i: i + 1, n: items.length }), id); pages.push(new Uint8Array(await (await carteEnPng(items[i], SCALE, "image/jpeg", 0.9)).arrayBuffer())); }
        id = enAttente($t("Assemblage du PDF…"), id);
        const pdf = pdfDe(pages, Math.round(W * SCALE), Math.round(H * SCALE), W * 0.75 * SCALE, H * 0.75 * SCALE), fichierPdf = new File([pdf], NOM_PDF, { type: "application/pdf" });
        if (feuillePour([fichierPdf])) {
          const r = await versFeuille([fichierPdf], id);
          if (r) { Ret.toast({ texte: enregistre(fin) || $t("Ton PDF de {n} pages est enregistré avec son nom.", { n: items.length }), etat: "succes", son: "telechargement" }); return true; }
          if (r === null) return false;
        }
        telecharger(pdf, NOM_PDF);
        Ret.toast({ texte: fin || $t("Ton PDF de {n} pages est dans tes téléchargements.", { n: items.length }), etat: "succes", son: "telechargement" }, id);
        return true;
      } catch (e) { Ret.fermer(id); return echec(e); }
    },
    copier: async () => {
      const hTxt = `${est ? "≈" : ""}${fr(HH, est || !(HH % 1) ? 0 : 1)}`;
      const resume = (EN ? [`Claude Wrapped 2026 (${lib})`, HH ? `${hTxt}h with Claude${h.tokens_milliards != null ? ` · ${fr(h.tokens_milliards, 1)}B tokens` : ""}` : "", p.titre ? `${p.titre}, level ${p.niveau}/${p.sur || 5}` : "", top.nom ? `#1 project: ${top.nom}${M[0] ? ` · #1 month: ${M[0].mois}` : ""}` : "", A ? `${A.categories[0].n} project${Number(A.categories[0].n) === 1 ? "" : "s"} published out of ${A.total}` : "", T ? `“${T.titre}”` : ""]
        : [`Claude Wrapped 2026 (${lib})`, HH ? `${hTxt} h avec Claude${h.tokens_milliards != null ? ` · ${fr(h.tokens_milliards, 1)} Md tokens` : ""}` : "", p.titre ? `${p.titre}, niveau ${p.niveau}/${p.sur || 5}` : "", top.nom ? `Projet n° 1 : ${top.nom}${M[0] ? ` · mois n° 1 : ${M[0].mois}` : ""}` : "", A ? `${A.categories[0].n} projets publiés sur ${A.total}` : "", T ? `« ${T.titre} »` : ""]).filter(Boolean).join("\n");
      try { await navigator.clipboard.writeText(resume); etat(""); Ret.toast({ texte: $t("Résumé copié, il n'attend plus que d'être collé."), son: "copie" }); }
      catch { etat($t("Copie impossible dans ce navigateur, alors télécharge plutôt tes cartes en PNG.")); }
      return false;
    }
  };

  /* export en un geste : les pastilles choisissent le format (les quatorze cartes en PNG par défaut), le bouton plein fait l'action */
  const formats = $(".formats"), exporter = $("#exporter");
  let fmt = "png-all";
  const libelleFmt = (b) => b.dataset.label;
  const choisirFmt = (b) => { fmt = b.dataset.fmt; exporter.textContent = libelleFmt(b); formats.querySelectorAll("button").forEach((x) => { x.setAttribute("aria-checked", x === b); x.tabIndex = x === b ? 0 : -1; }); };
  choisirFmt(formats.querySelector('[data-fmt="png-all"]'));
  formats.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { choisirFmt(b); b.focus(); } });
  formats.addEventListener("keydown", (e) => { const bs = [...formats.children], i = bs.indexOf(document.activeElement); if (i < 0) return; if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); choisirFmt(bs[(i + 1) % bs.length]); bs[(i + 1) % bs.length].focus(); } if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); const j = (i - 1 + bs.length) % bs.length; choisirFmt(bs[j]); bs[j].focus(); } });

  /* partage : la feuille de partage du téléphone avec l'image de la carte quand le navigateur sait partager un fichier, sinon le lien copié,
     propre et marqué utm_source=partage pour que la boucle se mesure ; sur ordinateur, la personne apprend que son ami verra un exemple */
  const partageImage = (() => { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [new File([new Blob(["x"])], "x.png", { type: "image/png" })] })); } catch { return false; } })();
  /* au téléphone qui partage des fichiers, les cartes se fabriquent en avance quand le bloc d'export approche, une à une quand le navigateur respire,
     pour que la feuille de partage s'ouvre dès le premier toucher sur « Télécharger » */
  if (partageImage && auDoigtExport && "IntersectionObserver" in window && $("#telecharger")) {
    const souffle = (r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 500 }) : setTimeout(r, 120));
    const ob = new IntersectionObserver(async (es) => { if (!es.some((e) => e.isIntersecting)) return; ob.disconnect(); for (let i = 0; i < items.length; i++) { await new Promise(souffle); await rendre(i).catch(() => {}); } }, { rootMargin: "600px 0px" });
    ob.observe($("#telecharger"));
  }
  /* dans le navigateur intégré d'une app (Instagram, Facebook, LinkedIn, TikTok…), les fichiers téléchargés perdent souvent leur nom ou ne s'enregistrent pas :
     une ligne sous l'export propose d'ouvrir la page dans le vrai navigateur */
  if (APP_INTEGREE && $("#copie-etat")) {
    const n = document.createElement("p"); n.className = "note app-integree"; n.textContent = $t("Pour enregistrer tes cartes avec leur nom, ouvre cette page dans Safari ou Chrome depuis le menu de l'app.");
    $("#copie-etat").insertAdjacentElement("beforebegin", n);
  }
  const lienPartage = () => `${location.origin}${location.pathname}?utm_source=partage&utm_medium=wrap${EN ? "&lang=en" : ""}`;
  /* rend true quand la carte ou le lien est parti, null quand la personne a refermé la feuille, false sinon ; sans repli, un échec de la feuille ne copie pas le lien */
  const partager = async (i, depuis, sortie, repli = true) => {
    /* la sortie en ligne ne garde que l'erreur qui demande un geste ; l'attente et la réussite passent par un toast */
    const dire = (m) => { if (sortie) sortie.textContent = m; if (m) Ret.son("erreur"); };
    const url = lienPartage();
    let id = 0; dire("");
    if (partageImage) {
      try {
        let b = pretes.get(i);
        if (!b) { id = Ret.toast({ texte: $t("Ta carte se prépare…"), etat: "attente", ico: CHARGEUR }); b = await rendre(i); }
        await navigator.share({ files: [new File([b], nomCarte(i), { type: "image/png" })], title: $t("Mon Claude Wrapped 2026"), text: $t("Mon année avec Claude, en cartes. Fais la tienne ici : {url}", { url }) });
        Ret.toast({ texte: $t("Ta carte est partie, et si on te répond avec la sienne, comparez vos titres."), etat: "succes", son: "partage" }, id);
        compter("wrap-partage", { depuis, geste: "image" });
        return true;
      } catch (e) { Ret.fermer(id); id = 0; if (e && e.name === "AbortError") return null; if (!repli) return false; }
    }
    try {
      await navigator.clipboard.writeText(url);
      Ret.toast({ texte: $t("Lien copié ! Il ouvre le site et pas ton Wrapped, alors joins ta carte en image pour qu'on la voie."), son: "partage" });
      compter("wrap-partage", { depuis, geste: "lien" });
      return true;
    } catch { dire($t("Ton navigateur a bloqué la copie, alors copie cette adresse : {url}", { url })); return false; }
  };
  /* juste après un téléchargement réussi : le bloc « partage tes cartes » s'ouvre avec le seul bouton plein, le bouton d'export passe en contour */
  const blocPartage = $("#partage"), partagerApres = $("#partager-apres"), apercuPartage = $("#partage-apercu");
  const carteAPartager = () => idx;
  /* l'aperçu du bloc : un clone propre et inerte de la carte qui partira (celle du lecteur), redessiné quand la carte courante change */
  let apercuDe = -1;
  majApercu = () => {
    if (!apercuPartage || blocPartage.hidden || !items[carteAPartager()] || apercuDe === carteAPartager()) return;
    apercuDe = carteAPartager();
    const k = items[apercuDe].cloneNode(true);
    ["id", "style", "role", "aria-roledescription", "aria-label", "aria-current", "tabindex"].forEach((a) => k.removeAttribute(a));
    k.classList.remove("tilt", "on"); k.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
    k.querySelectorAll(".type-in").forEach((t) => { t.textContent = t.dataset.text || t.textContent; });
    k.inert = true;
    apercuPartage.replaceChildren(k);
  };
  const apresTelechargement = () => {
    const premier = blocPartage.hidden;
    blocPartage.hidden = false; $("#partager").hidden = true; exporter.classList.add("outline");
    /* sans partage de fichier (ordinateur), le bouton copie le lien, et son libellé le dit */
    if (!partageImage) partagerApres.querySelector("span").textContent = $t("Copier le lien");
    majApercu();
    if (premier) partagerApres.focus();
    if (dernierEmail && qForm && !qForm.dataset.fait) { filtrerQuestions(); qForm.hidden = false; }
    if (partageImage) rendre(carteAPartager()).catch(() => {});
  };
  partagerApres.addEventListener("click", () => { const go = () => partager(carteAPartager(), "apres-telechargement", $("#partage-etat")); if (partageImage && !porteOuverte()) ouvrirEcranEmail("telechargement", go); else go(); });
  const lancerExport = async (fin) => { compter("wrap-export", { format: fmt }); const ok = await EXPORTS[fmt](typeof fin === "string" ? fin : null); if (ok) apresTelechargement(); return ok; };
  /* l'e-mail se donne avant d'afficher le Wrapped ; le bouton ne le redemande que si ce Wrapped n'en a pas reçu (serveur en panne, Wrapped gardé d'avant) */
  exporter.addEventListener("click", () => (porteOuverte() ? lancerExport() : ouvrirEcranEmail("telechargement")));

  /* parcours : l'e-mail est demandé une fois par Wrapped, sur l'écran « ton Wrapped est prêt » de la boîte, avant l'affichage ; l'accord (wrap-accord) porte l'identité du Wrapped,
     un nouveau Wrapped le fait oublier. Sans point d'entrée (copie du dépôt, local), rien n'est demandé et tout est libre. */
  const leadUrl = (document.querySelector('meta[name="lead-endpoint"]') || {}).content, qForm = $("#questions");
  let dernierEmail = ""; try { dernierEmail = sessionStorage.getItem("wrap-email-session") || ""; } catch {}
  document.querySelectorAll(leadUrl ? ".sans-lead" : ".si-lead").forEach((e) => e.remove());
  let libreSession = false;
  const porteOuverte = () => !leadUrl || !stock || accordValide(stock) || libreSession;
  /* un bouton qui attend : il garde le focus (aria-disabled plutôt que disabled) et montre le chargeur avec son texte */
  const attendre = (b, texte) => { b.setAttribute("aria-disabled", "true"); enCours(b, texte); };
  const rendreMain = (b, texte) => { b.removeAttribute("aria-disabled"); b.textContent = texte; };
  const messageServeur = (d, defaut) => (d && typeof d.erreur === "string" && d.erreur.length < 200 ? d.erreur : defaut);
  const RE_MAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[a-z]{2,24}$/i;
  document.querySelectorAll("[data-reseau]").forEach((l) => l.addEventListener("click", () => compter("wrap-suivre", { reseau: l.dataset.reseau })));
  /* cinq questions facultatives, montrées juste après un e-mail bien reçu ; elles partent avec cet e-mail et rien d'autre, sans valoir accord pour
     les ressources : seule la case de l'écran de l'e-mail le donne (recette du 2026-12-04, le serveur n'ajoute plus ces réponses à aucune liste) */
  qForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = new FormData(qForm), reponses = {}, etatQ = $("#questions-etat"), b = qForm.querySelector("button[type=submit]");
    if (b.getAttribute("aria-disabled") === "true") return;
    /* l'usage et l'objectif sont des cases à cocher et partent en liste, le frein, la préférence et le mot libre en une seule valeur */
    for (const k of ["usage", "objectif"]) { const l = f.getAll(k).map((v) => String(v).trim()).filter(Boolean); if (l.length) reponses[k] = l; }
    for (const k of ["frein", "preference", "libre"]) { const v = String(f.get(k) || "").trim(); if (v) reponses[k] = v.slice(0, 600); }
    if (!Object.keys(reponses).length) { etatQ.textContent = $t("Coche au moins une réponse avant d'envoyer, et le reste est facultatif."); Ret.son("erreur"); return; }
    const libelle = b.textContent; attendre(b, $t("Envoi…")); etatQ.textContent = "";
    let r = null, d = {};
    try { r = await fetch(leadUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: dernierEmail, site: "", source: origine(), objet: "questions", reponses, langue: I18N.LANG }) }); d = await r.json().catch(() => ({})); } catch {}
    rendreMain(b, libelle);
    if (r && r.ok && d.ok) {
      const merci = document.createElement("p"); merci.className = "h3"; merci.tabIndex = -1; merci.textContent = $t("Merci, tes réponses m'aident à choisir la prochaine ressource.");
      qForm.dataset.fait = "1"; qForm.replaceChildren(merci); merci.focus(); compter("wrap-questions");
    } else { etatQ.textContent = messageServeur(r && r.status < 500 ? d : null, $t("L'envoi n'a pas abouti, mais tes réponses t'attendent ici : réessaie dans un instant.")); Ret.son("erreur"); }
  });
  /* les questions déjà répondues sur l'écran de l'e-mail (case de l'étude cochée) ne se reposent pas : le formulaire d'après le téléchargement ne garde que
     les autres, et son titre dit combien il en reste, le mot libre compris ; la liste vit le temps de l'onglet, comme l'e-mail de la session */
  const QUESTIONS_FAITES = "wrap-etude-reponses";
  const questionsFaites = () => { try { const l = JSON.parse(sessionStorage.getItem(QUESTIONS_FAITES) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } };
  const noterQuestions = (cles) => { try { sessionStorage.setItem(QUESTIONS_FAITES, JSON.stringify([...new Set([...questionsFaites(), ...cles])])); } catch {} };
  const TITRES_QUESTIONS = ["", "Une dernière question, si tu veux", "Deux questions pour la suite, si tu veux", "Trois questions pour la suite, si tu veux", "Quatre questions pour la suite, si tu veux", "Cinq questions pour la suite, si tu veux"];
  const filtrerQuestions = () => {
    if (!qForm || qForm.dataset.fait) return;
    const faites = questionsFaites();
    let reste = 1;
    qForm.querySelectorAll("fieldset").forEach((f) => { const i = f.querySelector("input[name]"), fait = !!i && faites.includes(i.name); f.hidden = fait; if (fait) f.querySelectorAll("input").forEach((x) => { x.checked = false; }); else reste++; });
    const titre = $("#questions-titre");
    if (titre) titre.textContent = $t(TITRES_QUESTIONS[Math.min(reste, 5)]);
  };
  /* le partage qui joint l'image d'une carte passe par l'accord e-mail, comme un téléchargement ; le lien seul reste libre */
  $("#partager").addEventListener("click", () => { const i = idx, go = () => partager(i, "cartes", $("#copie-etat")); if (partageImage && !porteOuverte()) ouvrirEcranEmail("telechargement", go); else go(); });
  /* le raccourci du hero, en mode perso : la feuille de partage avec la carte résumé quand le téléphone sait partager une image, sinon le bloc d'export.
     Le bloc est au bas de la section des cartes, qui colle puis se fait recouvrir : on défile juste assez pour que son bas soit à l'écran, puis le focus va au bouton */
  const resume = Math.max(0, items.findIndex((c) => c.classList.contains("final")));
  const montrerExport = () => {
    if (defile) { allerDefile(idx); const b = $("#exporter"); if (b) b.focus({ preventScroll: true }); return; }
    const zone = $("#telecharger"), m = document.querySelector("main");
    m.classList.add("sans-pile"); const r = zone.getBoundingClientRect(), haut = r.top + scrollY, bas = r.bottom + scrollY; m.classList.remove("sans-pile");
    const y = bas - haut > innerHeight - nav.offsetHeight - 80 ? haut - nav.offsetHeight - 16 : Math.max(0, bas + 32 - innerHeight);
    scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    const cible = $("#exporter");
    if (cible && cible.offsetParent) cible.focus({ preventScroll: true });
  };
  document.querySelectorAll("[data-partager-hero]").forEach((a) => a.addEventListener("click", async (e) => {
    e.preventDefault();
    if (partageImage && !porteOuverte()) { ouvrirEcranEmail("telechargement", async () => { if ((await partager(resume, "hero", null, false)) === false) montrerExport(); }); return; }
    if (partageImage && (await partager(resume, "hero", null, false)) !== false) return;
    montrerExport();
  }));
  if (stock && partageImage) setTimeout(() => rendre(resume).catch(() => {}), 1500);


  /* hero : une story au format 9:16 qui fait défiler de vraies cartes,
     avec la barre segmentée en haut, s'arrête au survol et reste fixe sous mouvement réduit ; les cartes clonées sont inertes, donc hors du clavier et des lecteurs d'écran */
  const story = $("#story");
  if (story) {
    const choix = cards.slice(1).filter((k) => !/<button|class="[^"]*\bterm\b/.test(k.body)).slice(0, 6), DUREE = 2600;
    story.innerHTML = `<span class="sr-only">${esc(vitrine ? $t("Voir l'exemple") : $t("Voir les cartes"))}</span><span class="story-barres" aria-hidden="true">${choix.map(() => "<i></i>").join("")}</span><span class="story-pile" inert>${choix.map((k) => `<div class="card ${k.cls}">${hd()}${k.body.replace(/\sid="[^"]*"/g, "")}${ft(k.cat)}</div>`).join("")}</span>`;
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
      const garde = () => { story.classList.remove("gene"); if (getComputedStyle(story).display === "none") return; const r = story.getBoundingClientRect(); const touche = [...document.querySelectorAll(".hero h1, .hero .definition, .hero .row, .hero .mode")].some((e) => { if (!e.getClientRects().length) return false; const q = e.getBoundingClientRect(); return !(q.right + 24 < r.left || q.left - 24 > r.right || q.bottom + 24 < r.top || q.top - 24 > r.bottom); }); story.classList.toggle("gene", touche); };
      garde(); addEventListener("resize", garde); document.fonts && document.fonts.ready.then(garde);
    }
  }

  /* les cartes ne s'enregistrent pas comme images depuis la page : ni menu contextuel, ni glisser, ni appui long, seulement sur les cartes (slider, story, éventail,
     planche des étapes) ; le reste de la page garde son menu et sa sélection, et l'export, qui dessine les cartes lui-même, n'en dépend pas */
  const CARTES_PROTEGEES = "#slider .card, .story, .story-pile .card, .vitrine-cadre, .eventail, .geste-cartes";
  const protege = (e) => !!(e.target.closest && e.target.closest(CARTES_PROTEGEES));
  document.addEventListener("contextmenu", (e) => { if (protege(e)) e.preventDefault(); });
  document.addEventListener("dragstart", (e) => { if (protege(e)) e.preventDefault(); });
  const imagesInertes = () => document.querySelectorAll(CARTES_PROTEGEES.split(", ").map((x) => `${x} img`).join(", ")).forEach((im) => { im.draggable = false; });
  imagesInertes(); setTimeout(imagesInertes, 1500);
  /* titres : chaque mot est posé dans un masque et glisse vers le haut à l'apparition, les mots se suivent de 60 ms ; le h1 part tout de suite, les titres de section quand ils entrent dans l'écran. Rien ne bouge sous mouvement réduit. */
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
  /* le pied ne redit pas le hero : il ne parle que pour l'exemple d'Opaline, d'où viennent ses chiffres */
  $("#pied").textContent = !stock && !vitrine ? $t("Les chiffres de cet exemple viennent des transcripts Claude Code et du registre de projets d'Opaline, lus sur sa machine.") : "";
  /* boîte « Créer mon Wrapped » : prompt d'interview à copier, collage du JSON, mémoire locale uniquement */
  const dlg = $("#creer");
  /* parcours : la boîte a deux modes. Création (vitrine) : trois onglets, le prompt, l'export ou Claude Code. Mise à jour (un Wrapped est affiché, bouton data-completer) :
     une seule zone où recoller un bloc complet ou une section, que la page range dans le Wrapped sans l'effacer. Dans les deux, l'aide pas à pas se déplie en bas. */
  const onglets = [...dlg.querySelectorAll('[role="tab"]')], aide = $("#aide"), message = $("#erreur-json"), cta = dlg.querySelector(".wd-cta");
  const choisirOnglet = (o) => { onglets.forEach((x) => { const on = x === o; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; }); dire(""); };
  /* la zone où l'on colle (#json, #json-code ou #json-maj), jamais le prompt en lecture seule que l'étape 1 affiche quand le navigateur refuse la copie :
     lu à sa place, un bloc valide était refusé comme un prompt recollé (recette des freins du 2026-12-04) */
  const zoneDe = (panneau) => (panneau && panneau.querySelector("textarea:not([readonly])")) || $("#json-code");
  /* le message d'aide : jamais une cause technique, toujours ce qu'on fait maintenant, avec le lien vers le pas à pas quand ça coince */
  const dire = (texte, champ = null, avecAide = false) => {
    message.replaceChildren();
    dlg.querySelectorAll("textarea[aria-invalid]").forEach((t) => t.removeAttribute("aria-invalid"));
    if (!texte) return;
    Ret.son("erreur");
    const p = document.createElement("p"); p.textContent = texte; message.appendChild(p);
    if (avecAide) { const b = document.createElement("button"); b.type = "button"; b.className = "lien"; b.textContent = $t("Voir l'aide pas à pas"); b.addEventListener("click", () => ouvrirAide("message")); message.appendChild(b); }
    if (champ) { if (champ.tagName === "TEXTAREA") champ.setAttribute("aria-invalid", "true"); champ.focus(); }
  };
  let depuisAide = "boite";
  const ouvrirAide = (depuis) => { depuisAide = depuis; aide.open = true; aide.querySelector("summary").focus(); aide.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" }); };
  aide.addEventListener("toggle", () => { if (aide.open) { compter("wrap-aide", { depuis: depuisAide }); depuisAide = "boite"; } });
  const ouvrirBoite = (maj) => {
    dlg.classList.toggle("maj", maj);
    $("#creer-titre").textContent = maj ? $t("Complète ton Wrapped") : $t("Crée ton Wrapped");
    cta.removeAttribute("aria-disabled"); cta.textContent = maj ? $t("Mettre à jour mon Wrapped") : $t("Afficher mon Wrapped");
    dlg.querySelector(".wd-onglets").hidden = maj; $("#panneau-maj").hidden = !maj;
    if (maj) onglets.forEach((x) => { $("#" + x.getAttribute("aria-controls")).hidden = true; });
    else choisirOnglet(onglets.find((x) => x.getAttribute("aria-selected") === "true") || onglets[0]);
    dire(""); aide.open = false;
    dlg.showModal();
    /* le prompt se charge dès l'ouverture, pour que sa copie reste dans le geste de la personne */
    if (!maj) chargerPrompt().catch(() => {});
  };
  document.querySelectorAll("[data-ouvrir-creer]").forEach((b) => b.addEventListener("click", () => { compter("wrap-cta"); ouvrirBoite(false); }));
  document.querySelectorAll("[data-completer]").forEach((b) => b.addEventListener("click", () => { compter("wrap-cta", { mode: "completer" }); ouvrirBoite(true); }));
  /* la section des chiffres manquants a sa propre zone de collage, visible juste sous le prompt : son texte passe dans la zone de mise à jour de la boîte
     et suit le même chemin, si bien que le tri du bloc, la fusion dans le Wrapped et les messages d'aide restent ceux de la boîte */
  const formManques = $("#manques-form");
  if (formManques) formManques.addEventListener("submit", (e) => {
    e.preventDefault();
    const zoneM = $("#manques-reponse"), errM = $("#manques-erreur");
    if (!zoneM.value.trim()) { errM.textContent = $t("Colle d'abord la réponse de Claude dans ce cadre."); zoneM.setAttribute("aria-invalid", "true"); zoneM.focus(); Ret.son("erreur"); return; }
    errM.textContent = ""; zoneM.removeAttribute("aria-invalid");
    compter("wrap-cta", { mode: "manques" });
    ouvrirBoite(true);
    $("#json-maj").value = zoneM.value;
    $("#coller").requestSubmit();
  });
  $("#json").addEventListener("input", () => compter("wrap-debut", { chemin: "collage" }), { once: true });
  $("#creer-fermer").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  /* trois onglets pilotables aux flèches, Début et Fin ; des ⓘ qui déplient le détail ; une zone qui accepte le fichier glissé */
  onglets.forEach((o, i) => { o.addEventListener("click", () => choisirOnglet(o)); o.addEventListener("keydown", (e) => { const n = e.key === "ArrowRight" ? onglets[(i + 1) % onglets.length] : e.key === "ArrowLeft" ? onglets[(i - 1 + onglets.length) % onglets.length] : e.key === "Home" ? onglets[0] : e.key === "End" ? onglets[onglets.length - 1] : null; if (!n) return; e.preventDefault(); choisirOnglet(n); n.focus(); }); });
  /* copier un texte affiché en clair (commandes, plan B) : la page garde le texte sous les yeux, et si le navigateur refuse, elle le sélectionne pour un copier à la main */
  const copierTexte = async (source, etatEl, bravo) => {
    try { await navigator.clipboard.writeText(source.textContent); etatEl.textContent = ""; Ret.toast({ texte: bravo, son: "copie" }); return true; }
    catch { const s = getSelection(), r = document.createRange(); r.selectNodeContents(source); s.removeAllRanges(); s.addRange(r); etatEl.textContent = auDoigtSeul ? $t("Ton navigateur a bloqué la copie : garde le doigt appuyé sur le texte, puis Tout sélectionner et Copier.") : $t("Ton navigateur a bloqué la copie, alors le texte est sélectionné : copie-le avec ton clavier."); Ret.son("erreur"); return false; }
  };
  $("#copier-commandes").addEventListener("click", async () => { if (await copierTexte($("#commandes"), $("#etat-commandes"), $t("Copié, et la dernière commande copiera ton bloc à son tour."))) compter("wrap-debut", { chemin: "claude-code" }); });
  $("#copier-planb").addEventListener("click", async () => { if (await copierTexte($("#planb"), $("#etat-planb"), $t("Copié : colle-le dans une nouvelle conversation, puis recolle ici le bloc que Claude te rend."))) compter("wrap-planb"); });
  dlg.querySelectorAll(".wd-info").forEach((b) => b.addEventListener("click", () => { const t = $("#" + b.getAttribute("aria-controls")), ouvert = b.getAttribute("aria-expanded") === "true"; b.setAttribute("aria-expanded", !ouvert); t.hidden = ouvert; }));
  const depot = $("#depot");
  ["dragenter", "dragover"].forEach((t) => depot.addEventListener(t, (e) => { e.preventDefault(); depot.classList.add("survol"); }));
  ["dragleave", "drop"].forEach((t) => depot.addEventListener(t, () => depot.classList.remove("survol")));
  depot.addEventListener("drop", (e) => { e.preventDefault(); const f = e.dataTransfer && e.dataTransfer.files[0]; if (!f) return; const dt = new DataTransfer(); dt.items.add(f); const inp = $("#fichier-export"); inp.files = dt.files; inp.dispatchEvent(new Event("change")); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  /* effacer son Wrapped : une action destructrice demande confirmation (« On rebat les cartes ? »), le focus revient au bouton d'origine si on garde */
  const confirme = $("#confirme");
  const demanderSuppression = () => { confirme.returnValue = "non"; confirme.showModal(); confirme.querySelector(".btn.outline").focus(); };
  confirme.addEventListener("close", () => { if (confirme.returnValue === "oui") { localStorage.removeItem(CLE); oublierAccord(); location.hash = "#debut"; location.reload(); } });
  confirme.addEventListener("click", (e) => { if (e.target === confirme) confirme.close("non"); });
  ["#effacer", "#recommencer"].forEach((s) => { const b = $(s); if (b) b.addEventListener("click", demanderSuppression); });
  let promptTexte = null;
  /* le prompt de la langue de la page : prompt-wrap-en.md en anglais */
  const chargerPrompt = async () => { if (promptTexte) return promptTexte; const r = await fetch(EN ? "prompt-wrap-en.md?v=55" : "prompt-wrap.md?v=55"); if (!r.ok) throw new Error("prompt"); return (promptTexte = await r.text()); };
  /* le prompt copié est retenu deux heures dans ce navigateur : un téléphone recharge souvent la page au retour de l'app Claude, surtout dans le navigateur
     d'une app, et la boîte se rouvre alors sur l'étape du collage au lieu de tout reprendre ; un collage réussi l'oublie (recette des freins du 2026-12-04) */
  const CLE_COPIE = "wrap-prompt-copie", DUREE_COPIE = 2 * 36e5;
  const retenirCopie = () => { try { localStorage.setItem(CLE_COPIE, String(Date.now())); } catch {} };
  const oublierCopie = () => { try { localStorage.removeItem(CLE_COPIE); } catch {} const l = $("#retour-prompt"); if (l && !l.hidden) { l.hidden = true; $("#json").setAttribute("aria-describedby", "erreur-json confid"); } };
  const copieRecente = () => { let t = 0; try { t = +localStorage.getItem(CLE_COPIE) || 0; } catch {} if (t && Date.now() - t < DUREE_COPIE) return true; if (t) oublierCopie(); return false; };
  /* le prompt ne se charge pas (réseau) : le plan B de l'aide fait le même travail ; la copie est refusée : le prompt s'affiche, sélectionné, pour un copier à la main */
  $("#copier-interview").addEventListener("click", async () => {
    compter("wrap-debut", { chemin: "prompt" });
    const b = $("#copier-interview"), e = $("#etat-interview");
    let texte = promptTexte;
    if (!texte) { enCours(e, $t("Le prompt arrive…")); try { texte = await chargerPrompt(); } catch { e.textContent = ""; dire($t("Le prompt ne s'est pas chargé, sûrement une connexion qui a calé : réessaie dans un instant, ou prends le prompt du plan B dans l'aide, qui fait le même travail."), null, true); return; } }
    try { await navigator.clipboard.writeText(texte); e.textContent = ""; retenirCopie(); Ret.toast({ texte: $t("Prompt copié : colle-le dans une nouvelle conversation avec Claude, puis reviens coller sa réponse ici."), son: "copie" }); b.classList.add("fait"); }
    catch {
      e.textContent = auDoigtSeul ? $t("Ton navigateur a bloqué la copie : garde le doigt appuyé sur le texte juste en dessous, puis Tout sélectionner et Copier.") : $t("Ton navigateur a bloqué la copie, alors le prompt est sélectionné juste en dessous : copie-le avec ton clavier."); Ret.son("erreur");
      let t = $("#prompt-a-copier");
      /* le prompt à copier à la main est en lecture seule, et sa copie compte comme celle du bouton pour le retour depuis l'app Claude */
      if (!t) { t = document.createElement("textarea"); t.id = "prompt-a-copier"; t.className = "wd-zone"; t.readOnly = true; t.rows = 6; t.setAttribute("aria-label", $t("Le prompt, à copier")); t.addEventListener("copy", retenirCopie); e.insertAdjacentElement("afterend", t); }
      t.value = texte; t.focus(); t.select();
    }
  });
  /* dans le navigateur d'une app, la copie et le retour depuis l'app Claude calent souvent : l'étape 1 propose d'ouvrir la page dans le vrai navigateur */
  if (APP_INTEGREE) {
    const n = document.createElement("p"); n.className = "wd-info-texte"; n.id = "note-app";
    n.textContent = $t("Pour copier le prompt et retrouver cette page au retour, ouvre-la dans Safari ou Chrome depuis le menu de l'app.");
    $("#copier-interview").insertAdjacentElement("beforebegin", n);
  }
  /* le retour depuis l'app Claude : le prompt copié il y a moins de deux heures et aucun Wrapped affiché, la page rechargée rouvre la boîte sur l'étape
     du collage avec une ligne qui le dit ; au doigt, le focus reste sur le titre de la boîte, pour ne pas faire surgir le clavier ni zoomer la page */
  if (!stock && copieRecente()) {
    compter("wrap-cta", { mode: "retour" });
    ouvrirBoite(false); choisirOnglet($("#onglet-prompt"));
    const ligne = $("#retour-prompt"), zoneP = $("#json"), corps = $("#coller .wd-corps"), etape = zoneP.closest("li");
    ligne.hidden = false; zoneP.setAttribute("aria-describedby", "retour-prompt erreur-json confid");
    if (corps && etape) corps.scrollTop += etape.getBoundingClientRect().top - corps.getBoundingClientRect().top - 12;
    if (!auDoigtSeul) zoneP.focus({ preventScroll: true });
  }
  /* Import d'un export claude.ai (Réglages → Confidentialité → Exporter les données) : conversations.json, seul ou dans le zip reçu par e-mail, lu et mesuré dans le navigateur. C'est le chemin mesuré de celles et ceux qui n'ont pas Claude Code : app, site, mobile, Claude dans Chrome. Rien ne part : le fichier est lu en mémoire, le bloc produit va dans le stockage local. */
  const extraireDuZip = async (file, nom) => {
    const buf = new Uint8Array(await file.arrayBuffer()), dv = new DataView(buf.buffer), td = new TextDecoder();
    let e = buf.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error("illisible");
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
    for (let i = 0; i < n; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error("illisible");
      const methode = dv.getUint16(p + 10, true), taille = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const fn = td.decode(buf.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + xl + cl;
      if (!fn.endsWith(nom)) continue;
      const debut = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true), data = buf.subarray(debut, debut + taille);
      if (methode === 0) return td.decode(data);
      if (methode !== 8 || typeof DecompressionStream === "undefined") throw new Error("zip");
      return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
    }
    throw new Error("absent");
  };
  const mesurerExport = (conv) => {
    /* le bloc mesuré s'écrit dans la langue de la page, et reste dans cette langue une fois gardé */
    const MOIS = EN ? MOIS_PAGE : ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"], JOURS = EN ? ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] : ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
    const msgs = [];
    conv.forEach((c, ci) => (Array.isArray(c && (c.chat_messages || c.messages)) ? c.chat_messages || c.messages : []).forEach((m) => { const brut = m && (m.created_at || m.timestamp), t = new Date(brut); if (brut && !isNaN(t)) msgs.push({ t, ci, humain: (m.sender || m.role) === "human" || (m.sender || m.role) === "user", texte: m.text || (Array.isArray(m.content) ? m.content.map((x) => x.text || "").join(" ") : "") }); }));
    if (!msgs.length) throw new Error("sans-date");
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
    const fmt = (iso) => (EN ? `${MOIS[+iso.slice(5, 7) - 1]} ${+iso.slice(8, 10)}` : `${+iso.slice(8, 10)} ${MOIS[+iso.slice(5, 7) - 1]}`), r1 = (x) => Math.round(x * 10) / 10;
    const jourPic = jours.reduce((m, j) => parJour[j] > (parJour[m] || 0) ? j : m, jours[0]), heurePic = parHeure.indexOf(Math.max(...parHeure)), dow = parDow.indexOf(Math.max(...parDow));
    const longue = seg.reduce((m, s) => s[1] - s[0] > m[1] - m[0] ? s : m, seg[0]), duree = (longue[1] - longue[0]) / 36e5;
    const premier = M.find((m) => m.humain && m.texte.trim());
    const top = Object.entries(parConv).sort((x, y) => y[1].n - x[1].n).slice(0, 5).map(([ci, v]) => ({ nom: (conv[ci].name || $t("(sans titre)")).slice(0, 60), role: EN ? "your conversation" : "ta conversation", heures: r1(v.n * total / M.length), jours: v.jours.size }));
    const h = Math.round(total);
    return {
      source: "export claude.ai", langue: LANGUE_PAGE,
      periode: { du: jours[0], au: jours[jours.length - 1], libelle: `${fmt(jours[0])} → ${fmt(jours[jours.length - 1])} ${annee}` },
      limite_generale: $t("Mesuré dans ton navigateur à partir des seules dates de tes messages, si bien que le temps passé à lire sans écrire ne compte pas."),
      interface: $t("ton export claude.ai"), voit: $t("les dates de tous tes messages"),
      heures: { source: "compté", total: r1(total), jours_actifs: jours.length, conversations: conv.length, messages: M.filter((m) => m.humain).length, limite: $t("Une séance d'un seul message compte cinq minutes.") },
      projets: { source: "compté", top5: top, limite: $t("Conversations classées par nombre de messages, et heures réparties au prorata.") },
      mois: { source: "compté", classement: Object.entries(parMois).sort((x, y) => y[1] - x[1]).map(([m, v], i) => ({ rang: i + 1, mois: `${MOIS[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`, heures: r1(v), jours: joursMois[m] })), limite: $t("Heures mesurées par mois d'après les dates des messages.") },
      rythme: { source: "compté", jour_semaine: JOURS[dow], heure_pic: { heure: EN ? etiquetteHeure(heurePic) : `${heurePic} h`, note: $t("avec {n} h cumulées", { n: fr(parHeure[heurePic], 1) }) }, jour_pic: { date: fmt(jourPic), heures: r1(parJour[jourPic]) }, plus_longue: { duree: duree >= 1 ? `${r1(duree)}${EN ? "h" : " h"}` : `${Math.round(duree * 60)} min`, heures: r1(duree), quand: EN ? `on ${fmt(cle(longue[0]))}` : `le ${fmt(cle(longue[0]))}` }, serie: { jours: best, sur_jours_actifs: jours.length }, heures_par_heure: parHeure.map(r1), heures_par_jour: Object.fromEntries(JOURS_ETUDE.map((j, i) => [j, r1(parDow[(i + 1) % 7])])), limite: $t("Heures locales de ton appareil.") },
      calendrier: { source: "compté", n: jours.length, serie_max: best, jours_actifs: jours },
      premier_prompt: premier ? { date: EN ? `${fmt(cle(premier.t))}, ${annee}` : `${fmt(cle(premier.t))} ${annee}`, texte: premier.texte.trim().split("\n")[0].slice(0, 160) } : undefined,
      quiz: { choix: [Math.round(h / 2), h, h * 2], bonne: h, bravo: $t("Dans le mille."), rate: $t("Raté, c'était {n} h.", { n: h }) }
    };
  };
  const fichier = $("#fichier-export"), etatExport = $("#etat-export");
  if (fichier) {
    $("#btn-export").addEventListener("click", () => fichier.click());
    fichier.addEventListener("change", async () => {
      const f = fichier.files && fichier.files[0]; if (!f) return;
      compter("wrap-debut", { chemin: "import" });
      dire(""); enCours(etatExport, $t("Lecture en cours, dans ton navigateur…"));
      try {
        const texte = /\.zip$/i.test(f.name) || f.type === "application/zip" ? await extraireDuZip(f, "conversations.json") : await f.text();
        let conv; try { conv = JSON.parse(texte); } catch { throw new Error("illisible"); }
        if (!Array.isArray(conv)) throw new Error("illisible");
        const d = mesurerExport(conv); Object.keys(d).forEach((k) => d[k] === undefined && delete d[k]);
        enCours(etatExport, $t("Bien lu, ton année arrive…")); Ret.son("collage");
        /* un export importé est un nouveau Wrapped, qui suit le même parcours que le prompt et Claude Code (2026-12-04) : sur opaline.design, l'écran
           « Ton Wrapped est prêt ! » d'abord, avec les mêmes cases et le même repli si le serveur ne répond pas ; sans serveur, le Wrapped s'affiche
           aussitôt, et dans les deux cas afficherWrap efface l'accord du Wrapped précédent quand il n'y en a pas de nouveau */
        oublierCopie();
        if (!leadUrl) { setTimeout(() => afficherWrap(d, "import", false), reduce ? 0 : 450); return; }
        attente = { d, chemin: "import" };
        setTimeout(() => { etatExport.textContent = ""; fichier.value = ""; ouvrirEcranEmail("wrap"); }, reduce ? 0 : 450);
      } catch (x) {
        /* parcours : aucune cause technique à l'écran ; une raison inconnue est traitée comme un fichier qui ne se lit pas */
        const code = AIDE_IMPORT[x && x.message] ? x.message : "illisible";
        if (!AIDE_IMPORT[x && x.message]) console.warn("import :", x && x.message);
        etatExport.textContent = ""; fichier.value = "";
        compter("wrap-refus", { chemin: "import", raison: code });
        dire(AIDE_IMPORT[code], $("#btn-export"), true);
      }
    });
  }

  /* partage du lien du site (« Partage-le à ton entourage ! ») : la feuille de partage native quand le navigateur l'a, sinon le lien copié avec une confirmation joyeuse ;
     les liens directs (LinkedIn, X, WhatsApp, e-mail) portent leur propre utm et se comptent aussi */
  const partageSite = $("#partager-site"), etatSite = $("#partager-site-etat");
  if (partageSite) {
    const lienSite = `https://opaline.design/ressources/claudewrapped/?utm_source=partage-site&utm_medium=lien${EN ? "&lang=en" : ""}`;
    /* le compteur de partages (api/partages, Upstash Redis sur opaline.design seulement) : GET au chargement, POST à chaque clic sur « Partager le site »
       (le serveur ne compte qu'un clic par personne et par minute et rend { total, compte }), et le nombre se met à jour aussitôt avec le total rendu ;
       il ne s'affiche qu'à partir de cinq, et se cache sur { total: null }, sur un échec ou sous cinq. Les icônes des réseaux ne comptent pas ici (Umami seulement). */
    const compteEl = $("#partages-compte"), SEUIL_PARTAGES = 5;
    const majCompte = (d) => {
      if (!compteEl || !d || !("total" in d)) return;
      const n = typeof d.total === "number" && isFinite(d.total) ? Math.round(d.total) : null;
      if (n == null || n < SEUIL_PARTAGES) { compteEl.hidden = true; return; }
      compteEl.textContent = EN ? `${fr(n)} share${n === 1 ? "" : "s"}` : `${fr(n)} partage${n > 1 ? "s" : ""}`; compteEl.hidden = false;
    };
    if (leadUrl && compteEl) fetch("/api/partages").then((r) => (r.ok ? r.json() : null)).then(majCompte).catch(() => {});
    /* sur ordinateur, le clic copie le lien et le bouton le montre : son libellé se fond en « Lien copié ! » avec une coche pendant deux secondes, puis revient ;
       au téléphone (doigt, sans survol), c'est la feuille de partage native qui s'ouvre */
    const auDoigt = matchMedia("(hover: none) and (pointer: coarse)").matches;
    const contenuSite = partageSite.innerHTML;
    let retourSite = 0;
    const changeSite = async (html) => { if (!reduce) { partageSite.classList.add("fondu"); await pause(180); } partageSite.innerHTML = html; partageSite.classList.remove("fondu"); };
    const lienCopie = async () => {
      clearTimeout(retourSite);
      if (!partageSite.classList.contains("copie-ok")) partageSite.style.minWidth = `${partageSite.offsetWidth}px`;
      partageSite.classList.remove("copie-ok"); void partageSite.offsetWidth; partageSite.classList.add("copie-ok");
      await changeSite(`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.5 12.5l4.2 4.2L18.5 8"/></svg>${esc($t("Lien copié !"))}`);
      retourSite = setTimeout(async () => { await changeSite(contenuSite); partageSite.classList.remove("copie-ok"); partageSite.style.minWidth = ""; }, 2000);
    };
    partageSite.addEventListener("click", async () => {
      compter("partage-site", { geste: "bouton" });
      if (leadUrl) fetch("/api/partages", { method: "POST" }).then((r) => (r.ok ? r.json() : null)).then(majCompte).catch(() => {});
      etatSite.textContent = "";
      if (auDoigt && navigator.share) {
        try { await navigator.share({ title: $t("Claude Wrapped 2026"), text: $t("J'ai fait le récap de mon année avec Claude, en cartes, et j'ai reçu des conseils pour passer au niveau supérieur. Fais le tien, c'est gratuit :"), url: lienSite }); Ret.toast({ texte: $t("Merci, ton entourage va adorer !"), son: "partage" }); return; }
        catch (e) { if (e && e.name === "AbortError") return; }
      }
      try { await navigator.clipboard.writeText(lienSite); Ret.toast({ texte: $t("Lien copié, il n'attend plus que tes amis !"), son: "partage" }); lienCopie(); }
      catch { etatSite.textContent = $t("Ton navigateur a bloqué la copie, alors voici le lien : {url}", { url: lienSite }); Ret.son("erreur"); }
    });
    document.querySelectorAll("[data-partage-reseau]").forEach((a) => a.addEventListener("click", () => compter("partage-site", { geste: a.dataset.partageReseau })));
  }
  /* le compteur des Wrapped générés, sous l'éventail de la vitrine (opaline.design seulement, comme celui des partages) : une ligne discrète qui ne s'affiche,
     en fondu et sans rien décaler (elle est posée en absolu sur la bande bleue), qu'à partir de dix, et rien sur { total: null } ou sur un échec */
  const generesEl = $("#generes");
  if (generesEl && leadUrl && vitrine) fetch("/api/partages?compteur=generes").then((r) => (r.ok ? r.json() : null)).then((d) => {
    const n = d && typeof d.total === "number" && isFinite(d.total) ? Math.round(d.total) : null;
    if (n == null || n < 10) return;
    generesEl.textContent = $t("Déjà {n} Claude Wrapped 2026 générés !", { n: fr(n) }); generesEl.classList.add("on");
  }).catch(() => {});
  /* parcours : le collage. La page extrait seule le bloc de ce qui est collé ; en mise à jour, une section seule se range dans le Wrapped gardé,
     un bloc complet du même Wrapped le complète, et un autre Wrapped le remplace et fait oublier l'accord de téléchargement */
  $("#coller").addEventListener("submit", (e) => {
    e.preventDefault();
    if (cta.getAttribute("aria-disabled") === "true") return;
    const maj = dlg.classList.contains("maj");
    const panneau = maj ? $("#panneau-maj") : dlg.querySelector('[role="tabpanel"]:not([hidden])');
    if (!panneau || panneau.id === "panneau-export") { dire($t("Choisis ton fichier, et ton Wrapped s'affiche tout seul."), $("#btn-export")); return; }
    const zone = zoneDe(panneau), sp = sansPrompt(zone.value), r = extraireBloc(sp.texte);
    if (!r.bloc && sp.prompt) { compter("wrap-refus", { chemin: "collage", raison: "prompt" }); dire(AIDE_COLLAGE.prompt, zone, true); return; }
    if (!r.bloc) {
      if (r.raison !== "vide" && SORTIE_TERMINAL.test(zone.value)) { compter("wrap-refus", { chemin: "collage", raison: "terminal" }); direTerminal(zone); return; }
      if (r.raison !== "vide" && panneau.id !== "panneau-code" && !sp.texte.includes("{")) { compter("wrap-refus", { chemin: "collage", raison: "sans-bloc" }); direSansBloc(zone); return; }
      if (r.raison !== "vide") compter("wrap-refus", { chemin: "collage", raison: r.raison });
      dire(r.raison === "vide" ? (maj ? $t("Colle d'abord ce que Claude t'a rendu juste au-dessus, et ton Wrapped se met à jour aussitôt.") : $t("Colle d'abord la réponse de Claude juste au-dessus, et ton Wrapped s'affiche aussitôt.")) : AIDE_COLLAGE[r.raison], zone, r.raison !== "vide");
      return;
    }
    let d = r.bloc, meme = false;
    if (!d.periode) {
      if (!stock) { compter("wrap-refus", { chemin: "collage", raison: "morceau" }); dire(AIDE_COLLAGE.morceau, zone, true); return; }
      d = Object.assign({}, stock, d); meme = true;
    } else if (maj && memeWrap(stock, d)) { d = Object.assign({}, stock, d); meme = true; }
    if (!sectionsUtiles(d)) { compter("wrap-refus", { chemin: "collage", raison: "maigre" }); dire(AIDE_COLLAGE.maigre, zone, true); return; }
    oublierCopie();
    const chemin = maj ? "mise-a-jour" : panneau.id === "panneau-code" ? "claude-code" : "collage";
    if (maj) compter("wrap-maj", { morceau: r.morceau ? "oui" : "non" });
    dire(""); Ret.son("collage"); cta.setAttribute("aria-disabled", "true"); enCours(cta, maj ? $t("Bien reçu, ton Wrapped se met à jour…") : $t("Bien reçu, ton année arrive…"));
    /* le même Wrapped complété garde son accord ; un nouveau Wrapped passe d'abord par l'écran de l'e-mail sur opaline.design, le loader patientant entre les deux */
    if (!leadUrl || (maj && meme)) { setTimeout(() => afficherWrap(d, chemin, maj && meme && accordValide(stock)), reduce ? 0 : 450); return; }
    attente = { d, chemin };
    setTimeout(() => ouvrirEcranEmail("wrap"), reduce ? 0 : 450);
  });
  /* la sortie du terminal collée à la place du bloc (la ligne « OK : …wrap.json » du script, ou les lignes de git) : l'aide dit où est le bloc,
     propose la commande qui le recopie et l'import du fichier */
  const direTerminal = (zone) => {
    dire($t("Tu as collé la sortie du terminal, alors que ton bloc t'attend dans /tmp/wrap.json : recopie-le avec la commande ci-dessous, ou importe le fichier."), zone);
    const pre = document.createElement("pre"), code = document.createElement("code"), actions = document.createElement("div"), etatC = document.createElement("span");
    pre.className = "wd-code"; code.textContent = "pbcopy < /tmp/wrap.json"; pre.appendChild(code);
    actions.className = "wd-aide-actions"; etatC.className = "wd-etat"; etatC.setAttribute("role", "status");
    const bc = document.createElement("button"); bc.type = "button"; bc.className = "btn outline"; bc.textContent = $t("Copier la commande");
    bc.addEventListener("click", () => copierTexte(code, etatC, $t("Copié : colle-la dans ton terminal, puis reviens coller ton bloc ici.")));
    const bi = document.createElement("button"); bi.type = "button"; bi.className = "btn outline"; bi.textContent = $t("Importer wrap.json");
    bi.addEventListener("click", () => fichierWrap.click());
    actions.append(bc, bi); message.append(pre, actions, etatC);
  };
  /* Claude a répondu sans aucun bloc (un tableau de questions, un refus faute d'accès à vos conversations, ou le bloc posé dans un artefact) : l'aide donne
     la phrase à lui renvoyer, prête à copier, et dit où trouver le bloc quand Claude l'a mis dans le panneau de droite (recette des freins du 2026-12-04) */
  const direSansBloc = (zone) => {
    dire($t("Rien de grave, Claude ne t'a pas encore rendu son bloc : envoie-lui cette phrase, puis recolle sa réponse ici."), zone);
    const pre = document.createElement("pre"), code = document.createElement("code"), actions = document.createElement("div"), etatC = document.createElement("span"), panneauDroit = document.createElement("p");
    pre.className = "wd-code"; code.textContent = $t("Ne me pose pas de questions : estime ce qui manque et rends-moi le bloc json maintenant, dans ta réponse et pas dans un artefact."); pre.appendChild(code);
    actions.className = "wd-aide-actions"; etatC.className = "wd-etat"; etatC.setAttribute("role", "status");
    const bc = document.createElement("button"); bc.type = "button"; bc.className = "btn outline"; bc.id = "copier-relance"; bc.textContent = $t("Copier la phrase");
    bc.addEventListener("click", () => copierTexte(code, etatC, $t("Copié : envoie-la à Claude, puis recolle sa réponse ici.")));
    actions.append(bc);
    panneauDroit.textContent = $t("Si Claude a ouvert un panneau à droite, copie le bloc depuis ce panneau.");
    message.append(pre, actions, etatC, panneauDroit);
    /* au téléphone, l'aide tombe sous le champ, hors de l'écran : la boîte défile juste assez pour la montrer, sans perdre son début de vue ; d'un coup,
       parce que Safari annule un défilement doux lancé juste après le toucher */
    requestAnimationFrame(() => {
      const c = $("#coller .wd-corps"), m = message.getBoundingClientRect(), r = c.getBoundingClientRect(), bas = m.bottom - r.bottom + 48, haut = m.top - r.top - 12;
      if (bas > 0) c.scrollTop += Math.min(bas, haut);
    });
  };
  /* importer wrap.json : le fichier va dans la zone de l'onglet ouvert, puis suit le même chemin qu'un collage */
  const fichierWrap = $("#fichier-wrap");
  const importerWrap = async (f) => {
    let t = ""; try { t = await f.text(); } catch {}
    const panneau = dlg.classList.contains("maj") ? $("#panneau-maj") : dlg.querySelector('[role="tabpanel"]:not([hidden])');
    const zone = zoneDe(panneau);
    zone.value = t; compter("wrap-debut", { chemin: "fichier-wrap" });
    $("#coller").requestSubmit();
  };
  fichierWrap.addEventListener("change", () => { const f = fichierWrap.files && fichierWrap.files[0]; fichierWrap.value = ""; if (f) importerWrap(f); });
  $("#btn-wrap").addEventListener("click", () => fichierWrap.click());
  dlg.querySelectorAll("textarea").forEach((t) => { t.addEventListener("dragover", (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes("Files")) e.preventDefault(); }); t.addEventListener("drop", (e) => { const f = e.dataTransfer && e.dataTransfer.files[0]; if (!f) return; e.preventDefault(); importerWrap(f); }); });
  /* ancre : « debut » (le hero) par défaut, « resultat » après l'écran de l'e-mail, pour arriver directement au début du résultat */
  const afficherWrap = (d, chemin, garde, ancre = "debut", envoye = false) => {
    if (garde) garderAccord(d, envoye); else oublierAccord();
    oublierCopie();
    localStorage.setItem(CLE, JSON.stringify(d)); sessionStorage.setItem("wrap-neuf", chemin);
    location.hash = "#" + ancre; location.reload();
  };
  /* parcours : l'écran « ton Wrapped est prêt ». L'e-mail est obligatoire, les trois cases sont facultatives et décochées, la ligne des 15 ans et le lien de confidentialité
     sont dessous. En mode téléchargement, le même écran débloque les cartes d'un Wrapped qui n'a pas encore reçu d'e-mail. Un serveur en panne ne bloque personne. */
  let attente = null, porte = "wrap";
  const ecran = $("#ecran-email"), formColler = $("#coller");
  /* suite : ce que l'e-mail débloque (l'export du format choisi par défaut, ou le partage de l'image d'une carte), lancé une fois l'e-mail validé */
  let suiteEmail = null;
  const ouvrirEcranEmail = (mode, suite = null) => {
    if (!ecran) { if (mode === "telechargement") (suite || lancerExport)(); return; }
    porte = mode; suiteEmail = suite;
    const d = mode === "wrap" ? attente.d : stock, h = d.heures && ((d.heures.estimation && d.heures.estimation.retenue) || d.heures.total);
    ecran.reset(); $("#email-erreur").replaceChildren(); if (etudeQ) etudeQ.hidden = true; direPrenom(null); ecran.elements.email.removeAttribute("aria-invalid"); delete ecran.elements.email.dataset.touche; delete ecran.elements.email.dataset.insiste;
    $("#email-titre").textContent = mode === "wrap" ? $t("Ton Wrapped est prêt !") : $t("Tes cartes sont prêtes !");
    /* une seule phrase au-dessus du champ : ce que l'e-mail apporte, les cartes et des conseils sur mesure */
    $("#email-bravo").textContent = h && mode === "wrap" ? $t("Tes {h} heures avec Claude t'attendent, alors laisse ton e-mail : tu reçois tes cartes et des conseils sur mesure pour passer au niveau supérieur avec Claude.", { h: fr(h) })
      : $t("Laisse ton e-mail : tes cartes se téléchargent, et tu les reçois aussi par e-mail avec les conseils de Claude sur les habitudes à prendre.");
    rendreMain($("#email-envoyer"), $t("Recevoir mes cartes et mes conseils"));
    formColler.hidden = true; ecran.hidden = false;
    if (!dlg.open) dlg.showModal();
    $("#email-titre").focus();
    compter("wrap-email-ecran", { mode });
  };
  /* les cartes de l'e-mail « ton Wrapped » (2026-12-04, à la place de la planche) : chaque carte, dans l'ordre du rail, passe par l'export en JPEG de
     720 × 1280 (échelle 2, qualité 0,8), et la page n'envoie que ces images avec l'identifiant de chaque carte, parce que le serveur en tire les noms des
     fichiers et le PDF, si bien que les images ne voyagent qu'une fois. L'ensemble doit tenir sous CARTES_BUDGET (2,4 Mo, soit 3,2 Mo en base64, sous les
     4,5 Mo d'un corps de requête Vercel) : sinon on refait le tout plus compressé, puis à l'échelle 1,5 (540 × 960), et sinon rien ne part. Les cartes sont
     toujours celles du bloc envoyé : pour le Wrapped affiché, celles du rail, et pour un bloc qui vient d'être collé, celles que cartesDe tire de ce bloc,
     jamais celles que la page montre encore (l'exemple ou le Wrapped d'avant). Rien après 30 s, ou un échec, rend null, et l'e-mail part sans pièce jointe. */
  const CARTES_BUDGET = 2.4e6, CARTES_NB_MAX = 20, PALIERS_CARTES = [[2, 0.8], [2, 0.68], [1.5, 0.72], [1.5, 0.6]];
  const fabriquerCartes = async (cartesEl) => {
    const n = cartesEl.length; if (!n || n > CARTES_NB_MAX) return null;
    for (const [echelle, q] of PALIERS_CARTES) {
      const blobs = []; let total = 0;
      for (const el of cartesEl) { const b = await carteEnPng(el, echelle, "image/jpeg", q); total += b.size; if (total > CARTES_BUDGET) break; blobs.push(b); }
      if (blobs.length === n) return Promise.all(blobs.map(async (b, i) => ({ id: cartesEl[i].dataset.carte || "", contenu: (await asData(b)).split(",")[1] || "" })));
    }
    return null;
  };
  let cartesWrap = null, cartesPromesse = null;
  const cartesJointesDe = (d) => {
    if (cartesWrap !== d) {
      cartesWrap = d;
      let cartesEl = items, hors = null;
      /* les cartes d'un bloc qui vient d'être collé se fabriquent dans une boîte posée hors de l'écran, invisible et inerte, plutôt que détachée de la page :
         elles y prennent la largeur et les tailles de texte que le navigateur donne aux cartes du rail, alors que détachées elles sortaient avec la typographie
         d'un écran de 360 px, plus petite que celle des cartes vues sur ordinateur (recette du PDF joint, 2026-12-04) ; la boîte s'en va une fois les images faites */
      if (d !== stock) {
        blague.reprendre();
        const k = cartesDe(localiser(d));
        hors = document.createElement("div"); hors.setAttribute("aria-hidden", "true"); hors.inert = true;
        hors.style.cssText = "position:fixed;left:-300vw;top:0;visibility:hidden;pointer-events:none";
        hors.innerHTML = k.cards.map((x) => `<div class="card ${x.cls}" data-carte="${idCarte(x.cat)}">${k.hd()}${x.body}${k.ft(x.cat)}</div>`).join("");
        document.body.appendChild(hors); cartesEl = [...hors.children];
      }
      cartesPromesse = Promise.race([fabriquerCartes(cartesEl), pause(30000).then(() => null)]).catch((e) => { console.warn("cartes de l'e-mail :", e && e.message); return null; }).finally(() => { if (hors) hors.remove(); });
    }
    return cartesPromesse;
  };
  /* crochets de test, seulement dans la copie sans serveur (sans la meta lead-endpoint), où tout est déjà libre : ailleurs, rien ne contourne l'accord e-mail */
  if (!leadUrl) { window.__carteEnPng = carteEnPng; window.__cartesJointesDe = cartesJointesDe; }
  /* les erreurs de l'e-mail, en mots simples : vide, des espaces, l'arobase ou la fin qui manquent, ou une coquille courante dans le domaine */
  const COQUILLES = { "gmial.com": "gmail.com", "gmal.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gnail.com": "gmail.com", "gmail.co": "gmail.com", "gmail.cm": "gmail.com", "gmail.con": "gmail.com", "gmail.fr": "gmail.com",
    "hotmial.com": "hotmail.com", "hotmal.com": "hotmail.com", "hotmai.com": "hotmail.com", "hotmail.co": "hotmail.com", "hotmial.fr": "hotmail.fr", "hotmal.fr": "hotmail.fr",
    "outlok.com": "outlook.com", "outllok.com": "outlook.com", "outloo.com": "outlook.com", "outlook.co": "outlook.com", "outlok.fr": "outlook.fr",
    "yahooo.fr": "yahoo.fr", "yaho.fr": "yahoo.fr", "yahooo.com": "yahoo.com", "yaho.com": "yahoo.com", "iclod.com": "icloud.com", "icoud.com": "icloud.com", "icloud.co": "icloud.com",
    "orage.fr": "orange.fr", "ornage.fr": "orange.fr", "wanadoo.com": "wanadoo.fr", "lapost.net": "laposte.net" };
  const problemeEmail = (v) => {
    if (!v) return { m: $t("Il me faut ton e-mail pour t'envoyer ton résultat.") };
    if (/\s/.test(v)) return { m: $t("Ton e-mail contient un espace : retire-le, et c'est bon.") };
    const at = v.indexOf("@");
    if (at < 0) return { m: $t("Il manque l'arobase (@) entre ton nom et ta boîte mail, comme dans prenom@gmail.com.") };
    if (!at) return { m: $t("Il manque ton nom avant l'arobase (@), comme dans prenom@gmail.com.") };
    if (v.indexOf("@", at + 1) >= 0) return { m: $t("Ton e-mail a deux arobases (@) : garde seulement celle qui sépare ton nom de ta boîte mail.") };
    const dom = v.slice(at + 1).toLowerCase();
    if (!/^[^.]+(\.[^.]+)*\.[a-z]{2,24}$/i.test(dom)) return { m: $t("Il manque la fin de ton adresse après l'arobase, comme gmail.com ou orange.fr.") };
    if (COQUILLES[dom]) { const propose = v.slice(0, at + 1) + COQUILLES[dom]; return { m: $t("Tu voulais dire {mail} ?", { mail: propose }), propose }; }
    if (!RE_MAIL.test(v)) return { m: $t("Cette adresse ne ressemble pas encore à un e-mail, vérifie le @ et le point.") };
    return null;
  };
  /* le message s'écrit sous le champ (role alert, relié par aria-describedby) ; à l'envoi, le focus revient au champ, et rien de ce qui est saisi ne s'efface */
  const direEmail = (pb, envoi = false) => {
    if (!ecran) return;
    const champ = ecran.elements.email, msg = $("#email-erreur");
    msg.replaceChildren();
    if (!pb) { champ.removeAttribute("aria-invalid"); return; }
    const p = document.createElement("p"); p.textContent = pb.m; msg.appendChild(p);
    if (pb.propose) {
      const corr = document.createElement("button"); corr.type = "button"; corr.className = "lien wd-corriger"; corr.textContent = $t("Oui, corriger");
      corr.addEventListener("click", () => { champ.value = pb.propose; delete champ.dataset.insiste; direEmail(null); champ.focus(); });
      p.append(" ", corr);
    }
    /* une panne du serveur n'est pas la faute de l'adresse : le champ ne passe pas en erreur */
    if (pb.serveur) champ.removeAttribute("aria-invalid"); else champ.setAttribute("aria-invalid", "true");
    if (envoi) { Ret.son("erreur"); champ.focus(); }
  };
  if (ecran) {
    const champE = ecran.elements.email;
    /* à la sortie du champ : seulement s'il a été rempli une fois, pour ne pas gronder quelqu'un qui passe au clavier */
    champE.addEventListener("input", () => { champE.dataset.touche = "1"; if (champE.hasAttribute("aria-invalid") && !problemeEmail(champE.value.trim())) direEmail(null); });
    champE.addEventListener("blur", (e) => { if (!champE.dataset.touche || (e.relatedTarget && e.relatedTarget.classList.contains("wd-corriger"))) return; direEmail(problemeEmail(champE.value.trim())); });
  }
  /* le prénom, facultatif : lettres, espaces et tirets, 40 caractères au plus, la même règle que le serveur (lirePrenom dans api/lead.js), et son message
     s'écrit sous son champ comme celui de l'e-mail */
  const lirePrenom = () => (ecran ? String(ecran.elements.prenom.value || "") : "").normalize("NFC").trim().replace(/\s+/g, " ");
  const prenomValide = (v) => v.length <= 40 && /^\p{L}(?:[\p{L}\p{M} -]*[\p{L}\p{M}])?$/u.test(v);
  const direPrenom = (m, envoi = false) => {
    if (!ecran) return;
    const champ = ecran.elements.prenom, msg = $("#prenom-erreur");
    msg.replaceChildren();
    if (!m) { champ.removeAttribute("aria-invalid"); return; }
    const p = document.createElement("p"); p.textContent = m; msg.appendChild(p);
    champ.setAttribute("aria-invalid", "true");
    if (envoi) { Ret.son("erreur"); champ.focus(); }
  };
  /* les trois questions de l'étude (demande d'Opaline du 2026-12-04, en listes déroulantes à la place de sept rangées de puces) : elles se déplient sous sa case
     quand elle est cochée et ne partent qu'avec elle, « Choisir » valant pas de réponse, et la boîte défile juste assez pour montrer qu'elles sont apparues */
  const CLES_ETUDE = ["metier", "formule", "anciennete"];
  const etudeQ = $("#etude-questions");
  const reponsesEtude = () => { const o = {}; CLES_ETUDE.forEach((k) => { const v = ecran.elements[k] && ecran.elements[k].value; if (v) o[k] = v; }); return Object.keys(o).length ? o : undefined; };
  if (ecran && etudeQ) {
    const caseEtude = ecran.elements.etude, corpsE = ecran.querySelector(".wd-corps");
    caseEtude.addEventListener("change", () => {
      etudeQ.hidden = !caseEtude.checked;
      if (!caseEtude.checked) return;
      const fin = etudeQ.getBoundingClientRect(), vue = corpsE.getBoundingClientRect();
      if (fin.bottom > vue.bottom - 56) corpsE.scrollBy({ top: fin.bottom - vue.bottom + 64, behavior: reduce ? "auto" : "smooth" });
    });
    ecran.elements.prenom.addEventListener("input", () => { if (ecran.elements.prenom.hasAttribute("aria-invalid") && prenomValide(lirePrenom())) direPrenom(null); });
  }
  dlg.addEventListener("close", () => { suiteEmail = null; if (ecran) ecran.hidden = true; formColler.hidden = false; rendreMain(cta, dlg.classList.contains("maj") ? $t("Mettre à jour mon Wrapped") : $t("Afficher mon Wrapped")); attente = null; });
  if (ecran) {
    ecran.querySelector("[data-fermer-creer]").addEventListener("click", () => dlg.close());
    ecran.addEventListener("submit", async (e) => {
      e.preventDefault();
      const b = $("#email-envoyer"); if (b.getAttribute("aria-disabled") === "true") return;
      const champ = ecran.elements.email, email = champ.value.trim();
      /* l'erreur dit le problème sous le champ et y renvoie le focus ; une coquille de domaine propose la correction, et un second envoi de la même adresse passe */
      const pb = problemeEmail(email);
      if (pb && !(pb.propose && champ.dataset.insiste === email)) { if (pb.propose) champ.dataset.insiste = email; direEmail(pb, true); return; }
      direEmail(null);
      const prenom = lirePrenom();
      if (prenom && !prenomValide(prenom)) { direPrenom($t("Ton prénom ne peut contenir que des lettres, des espaces et des tirets."), true); return; }
      direPrenom(null);
      const d = porte === "wrap" ? attente.d : stock, chemin = porte === "wrap" ? attente.chemin : "collage";
      /* deux cases (retouche du 2026-12-04) : l'étude, puis les ressources d'Opaline, dont les résultats de l'étude ; la seconde vaut aussi pour « resultats »,
         si bien que le serveur garde la même forme de corps ; consent_version passe à 2026-12-04.3 avec le libellé « J'accepte de partager mes chiffres
         pour une étude UX et AX sur nos usages de Claude » et sa phrase d'aide, pour que chaque accord rangé dans Brevo dise quel texte la personne a lu ;
         2026-12-04.4 ajoute le prénom facultatif et les sept questions de l'étude, qui ne partent qu'avec sa case cochée, et 2026-12-04.5 la phrase
         « Ils ne servent qu'à cette étude et ne seront jamais vendus. » sous la case, qui fait partir le Wrapped entier (bloc) pour l'étude */
      const choix = { consentement: ecran.elements.ressources.checked, etude: ecran.elements.etude.checked, resultats: ecran.elements.ressources.checked };
      const reponses = choix.etude ? reponsesEtude() : undefined;
      const libelle = b.textContent; attendre(b, $t("Je prépare tes cartes…"));
      /* les cartes partent avec l'e-mail, une image par carte ; si leur fabrication échoue ou dépasse le budget, l'envoi part sans elles */
      /* le bloc reste tel quel pour l'étude ; le résultat de l'e-mail, lui, se lit dans la langue de la page, comme les cartes */
      normaliser(d);
      const resultat = resultatDe(localiser(d)), cartes = await cartesJointesDe(d);
      if (cartes) resultat.cartes = { liste: cartes };
      attendre(b, $t("Un instant…"));
      let r = null, rep = {};
      try { r = await fetch(leadUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, prenom: prenom || undefined, objet: "wrap", ...choix, consent_version: "2026-12-04.5", langue: I18N.LANG, source: origine(), site: ecran.elements.site.value, etude_data: choix.etude ? donneesEtude(d, chemin) : undefined, reponses, bloc: choix.etude ? d : undefined, resultat }) }); rep = await r.json().catch(() => ({})); } catch {}
      const recu = !!(r && r.ok && rep.ok), envoye = recu && rep.envoye === true;
      if (r && (r.status === 400 || r.status === 429)) { rendreMain(b, libelle); const m = messageServeur(rep, $t("L'envoi n'a pas abouti, réessaie dans un instant.")); if (rep.champ === "prenom") direPrenom(m, true); else direEmail({ m }, true); return; }
      if (recu && reponses) noterQuestions(Object.keys(reponses));
      /* le serveur ne répond pas : la personne le lit sous le champ, son Wrapped s'affiche quand même, et l'e-mail lui sera redemandé au téléchargement */
      if (!recu && porte === "wrap") { direEmail({ m: $t("L'envoi n'a pas abouti, alors ton Wrapped s'ouvre quand même ici, et je te redemanderai ton e-mail au moment de télécharger tes cartes."), serveur: true }); enCours(b, $t("Ton Wrapped s'affiche quand même…")); setTimeout(() => afficherWrap(d, chemin, false, "resultat"), 2600); return; }
      if (recu) { dernierEmail = email; try { sessionStorage.setItem("wrap-email-session", email); } catch {} compter("wrap-email", { objet: "wrap", ressources: choix.consentement ? "oui" : "non", etude: choix.etude ? "oui" : "non", resultats: choix.resultats ? "oui" : "non" }); }
      /* ce que dit la page après l'envoi, sans jamais promettre un e-mail qui n'est pas parti : l'e-mail parti ouvre la section « C'est dans ta boîte mail ! »
         (drapeau wrap-boite, lu au rechargement, qui vaut « doi » quand le double opt-in est parti, pour que la section demande de confirmer l'inscription) ;
         l'adresse gardée sans envoi le dit dans un toast, et l'e-mail de double confirmation a son toast seulement quand la section n'est pas là pour le dire */
      const aConfirmer = rep.confirmation ? $t("Un deuxième e-mail t'attend aussi, alors clique sur son lien pour confirmer ton adresse.") : "";
      const garde = recu && !envoye ? $t("Ton adresse est bien notée, mais l'e-mail n'a pas pu partir cette fois-ci : ton Wrapped et tous tes conseils t'attendent ici.") : "";
      if (porte === "wrap") {
        enCours(b, $t("Ton année arrive…"));
        try { if (envoye) sessionStorage.setItem("wrap-boite", rep.confirmation ? "doi" : "1"); const t = [garde, envoye ? "" : aConfirmer].filter(Boolean); if (t.length) sessionStorage.setItem("wrap-toast", JSON.stringify(t)); } catch {}
        setTimeout(() => afficherWrap(d, chemin, recu, envoye ? "boite" : "resultat", envoye), reduce ? 0 : 450); return;
      }
      rendreMain(b, libelle); if (recu) garderAccord(stock, envoye); else { libreSession = true; Ret.toast({ texte: $t("L'envoi n'a pas abouti, alors tes cartes se téléchargent quand même, et je te redemanderai ton e-mail au prochain téléchargement."), etat: "erreur" }); }
      if (aConfirmer) Ret.toast({ texte: aConfirmer, son: "aucun" });
      const suite = suiteEmail || lancerExport; suiteEmail = null;
      dlg.close(); exporter.focus();
      if (suite === lancerExport) await lancerExport(recu ? (envoye ? $t("Tes cartes sont dans tes téléchargements, et elles arrivent aussi dans ta boîte mail avec tes conseils.") : $t("Tes cartes sont dans tes téléchargements, et comme l'e-mail n'a pas pu partir, tes conseils t'attendent plus haut sur ta page.")) : null);
      else await suite();
    });
  }
  /* le panneau confidentialité, ouvert depuis l'écran de l'e-mail ou la FAQ ; il se referme sur l'élément d'où on vient */
  const conf = $("#confidentialite");
  if (conf) {
    document.querySelectorAll("[data-confidentialite]").forEach((b) => b.addEventListener("click", () => { conf.showModal(); $("#conf-titre").focus(); compter("wrap-confidentialite"); }));
    $("#conf-fermer").addEventListener("click", () => conf.close());
    conf.addEventListener("click", (e) => { if (e.target === conf) conf.close(); });
  }
  /* les boîtes qui défilent (retour d'Opaline du 2026-12-04) : deux ancres de hauteur nulle encadrent chaque .wd-corps, et leur fondu couleur papier dit qu'il reste
     du contenu au-dessus ou au-dessous, alors que « Fais défiler » s'ajoute en bas jusqu'au premier défilement ; le défilement et la taille du contenu (onglet, détail
     déplié, message) les remettent à jour, ce qui marche aussi dans Safari sur iPhone, et les ancres ne prennent aucun clic */
  document.querySelectorAll(".wd .wd-corps").forEach((corps) => {
    const ancre = (cote) => { const a = document.createElement("div"); a.className = `wd-fondu wd-fondu-${cote}`; a.setAttribute("aria-hidden", "true"); return a; };
    const haut = ancre("haut"), bas = ancre("bas");
    bas.innerHTML = `<span class="wd-defiler"><svg viewBox="0 0 24 24" focusable="false"><path d="M6 9.5l6 6 6-6"/></svg>${esc($t("Fais défiler"))}</span>`;
    corps.before(haut); corps.after(bas);
    let defile = false;
    const suivre = () => {
      const reste = corps.scrollHeight - corps.clientHeight - corps.scrollTop, barre = `${corps.offsetWidth - corps.clientWidth}px`;
      haut.style.setProperty("--barre", barre); bas.style.setProperty("--barre", barre);
      haut.classList.toggle("voit", corps.scrollTop > 2);
      bas.classList.toggle("voit", reste > 2);
      bas.classList.toggle("indice", !defile && reste > 48);
    };
    corps.addEventListener("scroll", () => { if (corps.scrollTop > 8) defile = true; suivre(); }, { passive: true });
    if ("ResizeObserver" in window) { const ro = new ResizeObserver(suivre); ro.observe(corps); [...corps.children].forEach((c) => ro.observe(c)); }
    suivre();
  });
  /* sources et limites repliées : la page montre le chiffre, le détail reste à portée */
  /* une note restée vide (ses phrases étaient dans l'autre langue que la page) ne laisse pas de « Source et limite » qui s'ouvre sur rien */
  document.querySelectorAll("p.note[id^=note-]").forEach((n) => { if (!n.textContent.trim() && !n.querySelector("button")) { n.remove(); return; } const d = document.createElement("details"); d.className = "note reveal"; d.innerHTML = `<summary>${$t("Source et limite")}</summary><div>${n.innerHTML}</div>`; n.replaceWith(d); });
  /* sections masquées faute de données : un prompt à copier par section, pour la compléter dans Claude et recoller le bloc */
  const ids = manques.filter((id) => MANQUES[id]);
  /* le bilan de « Ton Wrapped se trompe ? » (retour d'Opaline du 2026-12-04, trop long sur téléphone) : une seule phrase écrite par la page, qui dit d'où vient
     le Wrapped et combien de ses parties Claude a estimées, puis ce qui manque en mots courts, tirés des sections masquées, des parties marquées « absent »
     et des cartes du récit restées vides ; la prose de Claude (voit, limite_generale, manques) n'y est jamais recopiée */
  if (stock && $("#trompe") && !$("#trompe .trompe-bilan")) {
    const OU = EN ? { "claude.ai": "claude.ai", application: "the app", app: "the app", "claude code au terminal": "Claude Code", "claude code in the terminal": "Claude Code", "claude code dans vs code": "Claude Code", "claude code in vs code": "Claude Code", "claude code": "Claude Code" }
      : { "claude.ai": "claude.ai", application: "l'application", app: "l'application", "claude code au terminal": "Claude Code", "claude code in the terminal": "Claude Code", "claude code dans vs code": "Claude Code", "claude code in vs code": "Claude Code", "claude code": "Claude Code" };
    const PARTIES = ["heures", "projets", "mois", "rythme", "calendrier", "profil", "aboutis", "recus", "ecriture", "modeles", "skills", "connexions", "messages_favoris", "contexte", "captures", "personnage"];
    const estimees = PARTIES.filter((k) => statut(D[k]) === "estimé").length, comptees = PARTIES.filter((k) => statut(D[k]) === "compté").length;
    const ou = parExport ? $t("ton export claude.ai") : OU[txt(D.interface).trim().toLowerCase()] || "Claude";
    const phrase = estimees > 1 ? $t("Ton Wrapped vient de {ou}, et {n} de ses parties sont estimées.", { ou, n: estimees })
      : estimees === 1 ? $t("Ton Wrapped vient de {ou}, et une de ses parties est estimée.", { ou })
      : comptees ? $t("Ton Wrapped vient de {ou}, et ses chiffres sont comptés.", { ou }) : $t("Ton Wrapped vient de {ou}.", { ou });
    const COURTS = EN
      ? { heures: "hours and active days", calendrier: "active days", projets: "projects", mois: "months", rythme: "rhythm", profil: "profile", aboutis: "published projects", outils: "tools", skills: "tools", connexions: "connections", titre: "title of the year", conclusion: "next year", recus: "thank-yous", favoris: "favorite messages", messages_favoris: "favorite messages", contexte: "context", personnage: "character", captures: "pasted images", ecriture: "words written", modeles: "models", premier: "first request", succes: "success", flop: "flop" }
      : { heures: "heures et jours actifs", calendrier: "jours actifs", projets: "projets", mois: "mois", rythme: "rythme", profil: "profil", aboutis: "projets publiés", outils: "outils", skills: "outils", connexions: "branchements", titre: "titre de l'année", conclusion: "l'an prochain", recus: "mercis", favoris: "messages favoris", messages_favoris: "messages favoris", contexte: "contexte", personnage: "personnage", captures: "images collées", ecriture: "mots écrits", modeles: "modèles", premier: "première demande", succes: "succès", flop: "flop" };
    const vide = (o, ...k) => !o || typeof o !== "object" || !k.some((x) => txt(o[x]).trim());
    const cles = [...manques, ...PARTIES.filter((k) => statut(D[k]) === "absent"), ...(vide(brut.recus, "merci", "stp", "questions", "jurons") ? ["recus"] : []), ...(vide(brut.premier_prompt, "texte") ? ["premier"] : []), ...(vide(brut.succes, "texte", "quoi", "projet") ? ["succes"] : []), ...(vide(brut.flop, "court", "conseil") ? ["flop"] : [])];
    let mots = [...new Set(cles.map((k) => COURTS[k]).filter(Boolean))];
    /* deux paires se disent ensemble, et les jours actifs vont avec les heures quand elles manquent aussi */
    const unir = (a, b, ab) => { if (mots.includes(a) && mots.includes(b)) mots = mots.filter((m) => m !== b).map((m) => (m === a ? ab : m)); };
    unir(COURTS.recus, COURTS.favoris, EN ? "thank-yous and favorite messages" : "mercis et messages favoris");
    unir(COURTS.succes, COURTS.flop, EN ? "success and flop" : "succès et flop");
    if (mots.includes(COURTS.heures)) mots = mots.filter((m) => m !== COURTS.calendrier);
    $("#trompe .lede").insertAdjacentHTML("afterend", `<div class="trompe-bilan reveal"><p>${esc(phrase)}</p>${mots.length ? `<p class="trompe-manque">${$t("Ce qui manque :")}</p><ul class="manques-puces">${mots.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}</div>`);
  }
  if (ids.length && !vitrine) {
    /* les sections qui attendent, en pastilles : leur nom seul, les clés restent dans le prompt */
    $("#manques-liste").innerHTML = ids.map((id) => `<li>${esc(MANQUES[id][0])}</li>`).join("");
    /* un seul prompt pour toutes ; après un import d'export claude.ai, il emporte aussi le bloc mesuré pour que Claude le complète sans rien perdre */
    const viaExport = D.source === "export claude.ai";
    const tout = viaExport ? $t("Voici mon « Claude Wrapped 2026 » mesuré dans mon navigateur à partir de mon export claude.ai (bloc JSON ci-dessous). Les sections {sections} manquent. Complète-les tout de suite, sans me poser de question, à partir de ce que tu sais de moi et de nos échanges, et remplis tous les champs que tu peux : dès que tu as une base, estime le chiffre au lieu de l'omettre en l'écrivant comme une estimation dans le champ « limite » de sa section, et n'omets que ce sur quoi tu n'as aucune base, sans rien inventer. Garde intactes les sections déjà mesurées. Réponds uniquement par UN SEUL bloc de code JSON complet, au même schéma (clés manquantes : {cles}), sans aucun texte avant ou après.", { sections: ids.map((id) => EN ? `“${MANQUES[id][0]}”` : `« ${MANQUES[id][0]} »`).join(", "), cles: ids.map((id) => MANQUES[id][1]).join(" ; ") }) + `\n\n${JSON.stringify(brut, null, 1)}` : promptManques(ids);
    $("#manques-copie").innerHTML = copyBtn(tout, $t("Le prompt"), $t("Copier le prompt"), "plein", $t("Prompt copié : colle-le dans Claude, puis colle sa réponse juste en dessous."));
    $("#manques-note").textContent = viaExport ? $t("Ton export a donné les heures, les mois, le rythme et ta première demande, et Claude peut retrouver le reste en une seule réponse ou, si sa mémoire est coupée, en te posant ses questions quand tu lui écris « interview ».")
      : ids.length > 1 ? $t("Claude peut retrouver ces {n} sections en une seule réponse, en deux gestes, et si sa mémoire est coupée, écris-lui « interview » et réponds à ses questions.", { n: ids.length }) : $t("Claude peut retrouver cette section en une seule réponse, en deux gestes, et si sa mémoire est coupée, écris-lui « interview » et réponds à ses questions.");
    $("#manques").hidden = false;
  }

  /* l'univers change au défilement : chaque section a l'un des cinq tons de Bon Pote (bleu électrique, papier, ciel, jaune, nuit), la couleur de toute la page suit
     celle qui occupe le centre de l'écran ; la transition est portée par le CSS, coupée sous mouvement réduit. Le ton dit aussi au bandeau s'il passe en blanc (sombre)
     ou si son bouton plein passe en encre (vif, sur le jaune). */
  const TONS = { bleu: { hex: "#4A5EF2", sombre: true }, papier: { hex: "#F7F5F2" }, ciel: { hex: "#E1E6FF" }, jaune: { hex: "#FFE068", vif: true }, nuit: { hex: "#131720", sombre: true } };
  const fonds = { debut: "bleu", boite: "jaune", manifeste: "papier", comment: "ciel", heures: "papier", profil: "ciel", monter: "nuit", projets: "jaune", mois: "nuit", aboutis: "jaune", outils: "ciel", connexions: "bleu", rythme: "jaune", titre: "nuit", conclusion: "bleu", niveau: "ciel", cartes: "nuit", manques: "ciel", "creer-mon-wrap": "bleu", "partage-entourage": "jaune", trompe: "bleu", apropos: "papier", "mot-doux": "bleu", faq: "ciel", resolutions: "jaune" };
  const tonDe = (id) => TONS[fonds[id]] || TONS.papier;

  /* l'image du profil est son emblème (profil-embleme), dessiné d'après la famille du titre : l'ancien sticker photo n'a plus lieu d'être */
  /* pastille qui suit le curseur sur le slider : elle dit le geste possible, « glisser », et rattrape la souris avec un léger retard ; seulement au pointeur fin et sans mouvement réduit, le curseur natif revient partout ailleurs */
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const cur = document.createElement("div"); cur.className = "curseur"; cur.setAttribute("aria-hidden", "true"); cur.textContent = $t("glisser ↔"); document.body.appendChild(cur);
    let x = 0, y = 0, tx = 0, ty = 0, rafC = 0;
    const suit = () => { x += (tx - x) * 0.2; y += (ty - y) * 0.2; cur.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`; rafC = Math.abs(tx - x) + Math.abs(ty - y) > 0.4 ? requestAnimationFrame(suit) : 0; };
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; const dedans = !!(e.target.closest && e.target.closest("#slider")) && !e.target.closest(".defile"); if (dedans && !cur.classList.contains("on")) { x = tx; y = ty; } cur.classList.toggle("on", dedans); document.body.classList.toggle("curseur-on", dedans); if (!rafC) rafC = requestAnimationFrame(suit); }, { passive: true });
  }
  /* le texte se remplit mot à mot au défilement : chaque mot part pâle et prend sa couleur quand le paragraphe traverse l'écran ; rien sous mouvement réduit */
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
  /* superposition des sections : chaque section colle quand son bas touche le bas de l'écran (top négatif pour les sections plus hautes que l'écran), la suivante passe dessus ; celle qui se fait recouvrir recule et s'assombrit, sauf sous mouvement réduit */
  const piles = [...document.querySelectorAll("main > section")];
  /* au doigt, sur téléphone et petite tablette, les sections ne s'empilent pas (styles.css, même requête) : la hauteur de la fenêtre y change avec la barre
     d'adresse et le clavier, et chaque changement recollait les sections ailleurs (retour d'un testeur, 2026-12-04) */
  const empile = !matchMedia("(hover: none) and (pointer: coarse) and (max-width: 1024px)").matches;
  /* au doigt, la hauteur du hero ne suit que la rotation de l'écran (une nouvelle largeur), jamais la barre d'adresse ni le clavier */
  if (!empile) { let largeurHero = 0; const poseHero = () => { if (innerWidth === largeurHero) return; largeurHero = innerWidth; document.documentElement.style.setProperty("--hero-h", `${innerHeight}px`); }; poseHero(); addEventListener("resize", poseHero); }
  const cale = () => piles.forEach((s, i) => { s.style.zIndex = String(2 + i); if (i) s.style.top = empile ? `${Math.min(0, innerHeight - s.offsetHeight)}px` : ""; });
  cale(); addEventListener("resize", cale); addEventListener("load", cale); setTimeout(cale, 1200);
  /* une section qui grandit après coup (la case d'accord ou l'erreur du mot doux, une réponse de la FAQ) recale aussitôt son top, sans quoi
     le bas qu'elle vient de gagner resterait sous la section suivante, et le bouton « Envoyer un mot doux » avec lui sur téléphone */
  if ("ResizeObserver" in window) { const suivi = new ResizeObserver(cale); piles.forEach((s) => suivi.observe(s)); }
  /* le fond de la page et les sections recouvertes, au rythme du défilement : la couleur de la page reprend celle de la section du dessus au milieu de l'écran,
     et une section entièrement cachée sous une section plus haute qui couvre tout l'écran passe en opacité nulle. WebKit peint les grandes sections collantes
     par tuiles, si bien qu'un défilement rapide découvre parfois une bande pas encore peinte : on y voyait la section du dessous (le jaune du rythme sous les
     cartes, le papier des heures sous le profil), alors qu'on y voit maintenant le fond de la page, du même ton que la section à l'écran. L'opacité garde la
     section dans l'arbre d'accessibilité et dans l'ordre du clavier, ce que visibility: hidden aurait retiré. */
  let rafF = 0, fondCourant = "";
  const fondEtPile = () => {
    rafF = 0; const vh = innerHeight, mi = vh / 2, vis = piles.filter((s) => s.offsetParent);
    let haut = -1, milieu = null;
    vis.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= 0.5 && r.bottom >= vh - 0.5) haut = i; if (r.top <= mi && r.bottom > mi) milieu = s; });
    vis.forEach((s, i) => s.classList.toggle("couverte", empile && i < haut));
    const hex = tonDe(milieu ? milieu.id : "debut").hex;
    if (hex !== fondCourant) { fondCourant = hex; document.documentElement.style.setProperty("--fond", hex); }
  };
  addEventListener("scroll", () => { if (!rafF) rafF = requestAnimationFrame(fondEtPile); }, { passive: true }); addEventListener("resize", fondEtPile); fondEtPile();
  /* liens internes (logo, « Revoir depuis le début », « Voir un exemple », la story) : une section collante déjà collée en haut de l'écran passe pour visible,
     si bien que le navigateur ne défile pas ; on lit sa vraie place en coupant l'empilement le temps d'une mesure, puis on y va et on y pose le focus */
  const allerA = (id, doux = true, pousser = true) => {
    const cible = id && document.getElementById(id); if (!cible || !cible.getClientRects().length) return false;
    const main = document.querySelector("main"); main.classList.add("sans-pile");
    const y = id === "debut" ? 0 : Math.max(0, cible.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(cible).scrollMarginTop) || 0));
    main.classList.remove("sans-pile");
    scrollTo({ top: y, behavior: doux && !reduce ? "smooth" : "auto" });
    if (pousser) history.pushState(null, "", "#" + id);
    if (!cible.hasAttribute("tabindex")) cible.setAttribute("tabindex", "-1");
    cible.focus({ preventScroll: true });
    return true;
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = decodeURIComponent(a.getAttribute("href").slice(1)); if (!id || !document.getElementById(id)) return;
    e.preventDefault(); allerA(id);
  });
  /* « Ton résultat » : avec un Wrapped affiché, son titre ouvre le résultat ; si la section des heures est masquée, il monte dans la première section visible.
     La page rechargée sur #resultat (après l'e-mail, ou par la personne) y retourne d'un coup, une fois la mise en page posée, et y met le focus */
  const tete = $("#resultat");
  if (tete && stock) {
    const hote = [...document.querySelectorAll("main > section:not(.hero):not(.boite)")].find((s) => s.getClientRects().length && s.querySelector(":scope > .wrap"));
    if (hote && !hote.contains(tete)) hote.querySelector(":scope > .wrap").prepend(tete);
    /* #boite n'existe que juste après l'e-mail parti : au rechargement suivant, la même adresse retombe sur « Ton résultat » */
    if (location.hash === "#boite" && $("#boite").hidden) history.replaceState(null, "", "#resultat");
    if (location.hash === "#resultat" || location.hash === "#boite") {
      const cibleH = location.hash.slice(1);
      /* la mise en page bouge encore (polices, images, empilement) : on se recale jusqu'à ce que la personne défile elle-même */
      let libre = false; ["wheel", "touchmove", "keydown", "pointerdown"].forEach((t) => addEventListener(t, () => { libre = true; }, { once: true, passive: true }));
      const revenir = () => { if (!libre) allerA(cibleH, false, false); };
      requestAnimationFrame(revenir); if (document.fonts) document.fonts.ready.then(revenir);
      addEventListener("load", revenir, { once: true }); setTimeout(revenir, 1300);
    }
  }
  /* une section qui grandit après coup (formulaire de téléchargement, cinq questions, carte qui s'ouvre) doit recaler son top, sinon son bas reste caché sous la suivante */
  if ("ResizeObserver" in window) { let rafC = 0; const ro = new ResizeObserver(() => { if (!rafC) rafC = requestAnimationFrame(() => { rafC = 0; cale(); }); }); piles.forEach((s) => ro.observe(s)); }
  if (!reduce && empile) {
    let rafP = 0;
    /* la part recouverte se compte depuis le bas de la section, et non depuis le bas de l'écran : sur un grand écran, une section plus basse que la fenêtre
       (le mot doux, 722 px sous 1 300) restait assombrie tant que la suivante pointait sous elle, si bien que la carte postale gardait en permanence un filtre
       posé sur toute la section collante, son papier mesuré à 213 au lieu de 247 (retour d'Opaline du 2026-12-04, écran de 2 600 px) ; une section plus haute
       que l'écran, collée par son bas, garde exactement le même voile qu'avant */
    const recule = () => { rafP = 0; const vh = innerHeight, vis = piles.filter((s) => s.offsetParent); vis.forEach((s, i) => { if (s.classList.contains("hero")) return; const n = vis[i + 1], r = s.getBoundingClientRect(); const p = n ? Math.min(1, Math.max(0, (r.bottom - n.getBoundingClientRect().top) / Math.min(vh, r.height || vh))) : 0; s.style.transform = ""; s.style.filter = p > 0.001 ? `brightness(${(1 - 0.3 * p).toFixed(3)})` : ""; }); };
    addEventListener("scroll", () => { if (!rafP) rafP = requestAnimationFrame(recule); }, { passive: true }); recule();
  }
  /* le bandeau prend la couleur de la section qu'il recouvre : il lit la section collée sous lui et reprend la tranche exacte de son dégradé
     (mêmes couches, taille de la section, décalées de sa position), assombrie du même voile quand elle recule, si bien qu'aucune bande ne coupe l'écran ;
     son texte passe en blanc sur le bleu et la nuit, où il tient 5:1 et plus, et son bouton plein passe en encre sur le jaune */
  const nav = document.querySelector(".nav");
  const couches = (v) => { const out = []; let d = 0, cur = ""; for (const ch of v) { if (ch === "(") d++; else if (ch === ")") d--; if (ch === "," && !d) { out.push(cur.trim()); cur = ""; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
  let rafN = 0, derniere = "";
  const teinte = () => {
    rafN = 0; const y = nav.offsetHeight / 2;
    const s = piles.filter((p) => p.offsetParent).reverse().find((p) => { const r = p.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    const t = tonDe(s ? s.id : "debut"); nav.classList.toggle("vif", !!t.vif); nav.classList.toggle("sombre", !!t.sombre);
    nav.classList.toggle("sur-hero", !!s && s.classList.contains("hero"));
    if (!s) return;
    const cs = getComputedStyle(s), r = s.getBoundingClientRect(), k = parseFloat((s.style.filter.match(/brightness\(([\d.]+)\)/) || [0, 1])[1]);
    const imgs = cs.backgroundImage === "none" ? [] : couches(cs.backgroundImage), tailles = couches(cs.backgroundSize);
    const voile = k < 0.999 ? [`linear-gradient(rgb(0 0 0 / ${(1 - k).toFixed(3)}), rgb(0 0 0 / ${(1 - k).toFixed(3)}))`] : [];
    const image = [...voile, ...imgs].join(", ") || "none";
    const taille = [...voile.map(() => "auto"), ...imgs.map((_, i) => { const tl = tailles[i % tailles.length] || "auto"; return /^auto( auto)?$/.test(tl) ? `${r.width.toFixed(1)}px ${r.height.toFixed(1)}px` : tl; })].join(", ");
    const pos = [...voile.map(() => "0 0"), ...imgs.map(() => `${r.left.toFixed(1)}px ${r.top.toFixed(1)}px`)].join(", ");
    const val = `${cs.backgroundColor}|${image}|${taille}|${pos}`;
    if (val === derniere) return; derniere = val;
    Object.assign(nav.style, { backgroundColor: cs.backgroundColor, backgroundImage: image, backgroundSize: taille, backgroundPosition: pos });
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
    const zones = [...document.querySelectorAll(".hero h1, .hero .definition, .hero .row > :not([hidden]), .hero .mode, .story")].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
    carres.forEach((c) => { c.style.visibility = ""; const r = c.getBoundingClientRect(); if (zones.some((z) => r.right > z.left - 10 && r.left < z.right + 10 && r.bottom > z.top - 10 && r.top < z.bottom + 10)) c.style.visibility = "hidden"; });
  };
  if (carres.length) { degage(); addEventListener("resize", degage); document.fonts && document.fonts.ready.then(degage); }
  /* la lueur bleu vif du hero se pose derrière le titre, quelle que soit la largeur : app.js lui donne la place et la hauteur du h1,
     si bien que les boutons et la ligne du bas restent sur le bleu foncé où le blanc tient 5:1 */
  const heroS = $(".hero"), h1Hero = $("#h1");
  const lueur = () => { if (!heroS || !h1Hero) return; const a = heroS.getBoundingClientRect(), b = h1Hero.getBoundingClientRect(); heroS.style.setProperty("--h1-y", `${Math.round(b.top - a.top + b.height * 0.45)}px`); heroS.style.setProperty("--h1-h", `${Math.round(b.height)}px`); teinte(); };
  lueur(); addEventListener("resize", lueur); document.fonts && document.fonts.ready.then(lueur);
  /* « Recommencer l'expérience » (le bouton du hero en mode perso et le raccourci en bas à droite) : tout ce qui s'est révélé au défilement repart de zéro
     (titres, pastilles, chiffres qui comptent, mots du manifeste), la page revient en haut d'un coup et le titre du hero rejoue son entrée ; rien n'est effacé, le Wrapped gardé reste là */
  const rejouer = () => {
    if (relancerConfettis) relancerConfettis();
    document.querySelectorAll(".reveal.in").forEach((el) => el.classList.remove("in"));
    document.querySelectorAll(".remplit .wf.on").forEach((w) => w.classList.remove("on"));
    const h1 = $("#h1"); if (h1 && !reduce) h1.classList.remove("in");
    history.replaceState(null, "", location.pathname + location.search);
    scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (h1) { h1.classList.add("in"); if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
      observe();
    }));
  };
  document.querySelectorAll("[data-rejouer]").forEach((b) => b.addEventListener("click", rejouer));
  /* les deux raccourcis en bas à droite : ils arrivent une fois le hero passé, et se retirent le temps qu'un bouton, un lien ou un champ de la page passe
     sous eux (sauf s'ils ont le focus), pour ne jamais rien masquer ; la sonde coupe leurs clics le temps de lire ce qui est dessous */
  const coin = $("#coin");
  if (coin && heroS) {
    const CLIQUABLE = "a[href], button, input, textarea, select, summary, label, [tabindex]:not([tabindex='-1'])";
    const dessous = () => {
      const r = coin.getBoundingClientRect(); coin.style.pointerEvents = "none";
      let pris = false;
      for (let y = r.top - 6; y <= r.bottom + 6 && !pris; y += 16) for (const x of [r.left - 6, r.left + r.width / 2, r.right + 6]) { const el = document.elementFromPoint(x, y), c = el && el.closest(CLIQUABLE); if (c && !coin.contains(c)) { pris = true; break; } }
      coin.style.pointerEvents = ""; return pris;
    };
    let rafK = 0;
    const placeCoin = () => { rafK = 0; const on = scrollY > heroS.offsetHeight - nav.offsetHeight; coin.classList.toggle("on", on); coin.classList.toggle("retrait", on && !coin.contains(document.activeElement) && dessous()); };
    addEventListener("scroll", () => { if (!rafK) rafK = requestAnimationFrame(placeCoin); }, { passive: true }); addEventListener("resize", placeCoin); placeCoin();
  }
  /* gestes : la section « comment créer ton Wrapped ? » et l'éventail du manifeste, une fois les cartes du lecteur rendues (fonction en fin de fichier) */
  try { gestes(); } catch (e) { console.warn("gestes :", e.message); }
  /* la section de fin (vitrine) : la note de résolutions se coche quand elle arrive à l'écran, et elle est cochée d'emblée sous mouvement réduit */
  const noteRes = $("#resolutions-note");
  if (vitrine && noteRes) {
    if (reduce) noteRes.classList.add("coche");
    else { const oRes = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { oRes.disconnect(); noteRes.classList.add("coche"); } }, { threshold: 0.5 }); oRes.observe(noteRes); }
  }
  observe(); parallax(); paint(); marquerExternes();
  /* le Wrapped qui vient d'apparaître : la petite célébration, avec le toast de l'e-mail parti s'il y en a un (retours.js ne joue que si la personne a déjà fait un geste) */
  if (genere) {
    /* un Wrapped de plus au compteur des générés, une seule fois par bloc : l'empreinte du dernier bloc compté reste dans ce navigateur, si bien qu'un
       rechargement ou une mise à jour du même Wrapped ne le recompte pas ; elle n'est gardée qu'après la réponse du serveur */
    if (leadUrl && stock) {
      const emp = empreinteBloc(stock); let deja = ""; try { deja = localStorage.getItem("wrap-generes-compte") || ""; } catch {}
      if (emp !== deja) fetch("/api/partages?compteur=generes", { method: "POST" }).then((r) => { if (r.ok) { try { localStorage.setItem("wrap-generes-compte", emp); } catch {} } }).catch(() => {});
    }
    /* les toasts gardés par l'écran de l'e-mail (adresse notée sans envoi, double confirmation) : une liste en JSON, ou une seule phrase */
    let joies = []; try { const brut = sessionStorage.getItem("wrap-toast") || ""; sessionStorage.removeItem("wrap-toast"); if (brut) { try { joies = [].concat(JSON.parse(brut)); } catch { joies = [brut]; } } } catch {}
    /* un Wrapped incomplet s'affiche quand même : un toast dit combien de sections sont prêtes, et « ce qui manque », plus bas, donne les prompts pour le reste */
    const total = Object.keys(MANQUES).length, absentes = manques.filter((id) => MANQUES[id]).length, pretes = total - absentes;
    const bilan = !absentes || stock !== brut ? "" : absentes === 1 ? $t("Ton Wrapped est prêt avec {n} sections sur {total}, et la dernière t'attend plus bas avec son prompt.", { n: pretes, total }) : $t("Ton Wrapped est prêt avec {n} sections sur {total}, et les {m} autres t'attendent plus bas avec leurs prompts.", { n: pretes, total, m: absentes });
    setTimeout(() => { joies.forEach((t) => { if (typeof t === "string" && t) Ret.toast({ texte: t, son: "aucun" }); }); if (bilan) Ret.toast({ texte: bilan, son: "aucun" }); Ret.celebrer(); }, reduce ? 0 : 500);
  }
  /* parcours : juste après un collage ou un import, le focus part du titre du hero, si bien que le clavier et le lecteur d'écran reprennent en haut de l'année */
  if (genere && $("#h1") && location.hash !== "#resultat") { $("#h1").setAttribute("tabindex", "-1"); $("#h1").focus({ preventScroll: true }); }
}).catch((err) => {
  console.error(err);
  /* parcours : jamais la cause technique à l'écran, seulement ce qui rassure et ce qu'on fait */
  const manque = location.protocol === "file:" ? $t("Cette page a besoin d'un petit serveur pour s'afficher : lance-la avec le serveur local décrit dans le dépôt, et ton année apparaît.") : $t("Ton année n'a pas pu s'afficher cette fois-ci, alors recharge la page dans un instant : si tu avais collé ton Wrapped, il est toujours gardé dans ce navigateur.");
  $("main").insertAdjacentHTML("afterbegin", `<p class="wrap note" style="padding-top:8rem">${esc(manque)}</p>`);
});

/* ---------- gestes (chantier C) : la section « comment créer ton Wrapped ? » et l'éventail du manifeste ----------
   Quatre cartes dont le haut est une trame de points dessinée en canvas : la vague est calculée dans les coordonnées de la liste,
   donc sa phase continue d'une carte à l'autre, et un courant de lumière passe d'une étape à la suivante ; quand les cartes
   s'empilent (mobile), la vague descend de carte en carte. La trame s'arrête dès qu'elle est hors écran, recouverte par la section
   suivante ou dans un onglet caché, et reste figée sous mouvement réduit. L'éventail et la quatrième carte montrent de vraies cartes
   clonées du lecteur, inertes et cachées aux lecteurs d'écran, puisque la figure garde le texte alternatif. */
function gestes() {
  const fin = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const source = [...document.querySelectorAll("#slider > .card")];
  const nomDe = (c) => { const s = c.querySelector("footer span:last-child"); return s ? s.textContent.trim() : ""; };
  const calme = (c) => !c.querySelector("button, a, input, textarea, .term");
  /* un clone propre : ni id, ni rôle, ni étiquette, ni style laissé par le lecteur, et inerte */
  const cloner = (c) => { const k = c.cloneNode(true); ["id", "style", "role", "aria-roledescription", "aria-label", "tabindex"].forEach((a) => k.removeAttribute(a)); k.classList.remove("tilt", "on"); k.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id")); k.inert = true; return k; };
  const choisir = (noms, n) => { const pris = noms.map((x) => source.find((c) => nomDe(c) === x && calme(c))).filter(Boolean); return [...pris, ...source.filter((c) => !pris.includes(c) && calme(c))].slice(0, n); };

  /* l'éventail : cinq cartes posées sur un fond bleu pleine largeur, qui s'ouvrent à l'arrivée et se soulèvent au survol (pointeur fin, sans mouvement réduit) */
  const cadre = $(".vitrine-cadre");
  /* sans carte à cloner, la bande bleue resterait vide : elle est masquée, comme tout bloc dont la donnée manque */
  if (cadre && !source.length) cadre.hidden = true;
  else if (cadre && cadre.getClientRects().length) {
    /* les noms des cartes se lisent dans leur pied, dans la langue de la page */
    const ALT = ["tes manières", "ton modèle", "le temps passé", "les mots", "ton profil"].map((x) => $t(x));
    const choix = choisir(ALT, 5), m = (choix.length - 1) / 2;
    const ev = document.createElement("div"); ev.className = "eventail"; ev.setAttribute("aria-hidden", "true");
    const poses = choix.map((c, i) => { const p = document.createElement("div"); p.className = "eventail-pose"; p.style.setProperty("--rang", String(Math.round(Math.abs(i - m) * 2))); p.appendChild(cloner(c)); ev.appendChild(p); return p; });
    cadre.replaceChildren(ev);
    const noms = choix.map(nomDe);
    if (noms.join("|") !== ALT.join("|")) cadre.setAttribute("aria-label", EN ? `${["", "One card", "Two cards", "Three cards", "Four cards", "Five cards"][choix.length]} from the Claude Wrapped 2026, fanned out: ${noms.join(", ")}.` : `${["", "Une carte", "Deux cartes", "Trois cartes", "Quatre cartes", "Cinq cartes"][choix.length]} du Claude Wrapped 2026 en éventail : ${noms.join(", ")}.`);
    const G = { c: 0, h: 0, pas: 0 };
    const place = () => {
      const w = cadre.clientWidth, base = poses[0].offsetWidth || 352, k = Math.min(.82, Math.max(.26, w / 1300));
      G.c = base * k; G.h = G.c * 16 / 9; G.pas = G.c * (w < 1000 ? .5 : .6);
      const chute = (a) => a * .12 * G.c + a * a * .035 * G.c;
      cadre.style.setProperty("--k", k.toFixed(3));
      cadre.style.setProperty("--ajuste", `${(chute(m) / 2).toFixed(1)}px`);
      cadre.style.setProperty("--leve", `${(G.h * .07).toFixed(1)}px`);
      poses.forEach((p, i) => { const d = i - m, a = Math.abs(d); p.style.setProperty("--x", `${(d * G.pas).toFixed(1)}px`); p.style.setProperty("--y", `${chute(a).toFixed(1)}px`); p.style.setProperty("--r", `${(d * 7).toFixed(2)}deg`); p.style.setProperty("--z", String(10 - Math.round(a * 2))); });
    };
    place(); new ResizeObserver(place).observe(cadre);
    /* au doigt et sous mouvement réduit, l'éventail est posé d'emblée, entier et immobile */
    if (reduce || !fin) ev.classList.add("ouvert", "pret", "fixe");
    else {
      const o = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; o.disconnect(); ev.classList.add("ouvert"); setTimeout(() => ev.classList.add("pret"), 1400); }, { threshold: .3 });
      o.observe(cadre);
      /* la carte soulevée est la plus proche du pointeur, d'après les positions au repos : rien ne clignote quand une carte bouge sous lui */
      let leve = null;
      const lever = (p) => { if (p === leve) return; if (leve) leve.classList.remove("leve"); leve = p; if (p) p.classList.add("leve"); };
      cadre.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse" || !ev.classList.contains("ouvert")) return;
        const r = cadre.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
        let pres = null, dx = Infinity;
        poses.forEach((p, i) => { const v = Math.abs(x - (i - m) * G.pas); if (v < dx) { dx = v; pres = p; } });
        lever(dx < G.c * .6 && Math.abs(y) < G.h * .6 ? pres : null);
      });
      cadre.addEventListener("pointerleave", () => lever(null));
    }
  }

  /* les boutons des cartes ouvrent la boîte sur le bon onglet, puis posent le focus là où on agit (le bouton de copie, la zone de collage) */
  document.querySelectorAll("[data-geste-onglet]").forEach((b) => b.addEventListener("click", () => {
    const o = document.getElementById(b.dataset.gesteOnglet);
    if (o && o.getAttribute("aria-selected") !== "true") o.click();
    const cible = document.getElementById(b.dataset.gesteFocus);
    if (cible) requestAnimationFrame(() => cible.focus());
  }));

  const liste = $(".gestes-liste");
  if (!liste || !liste.getClientRects().length) return;
  const cartesG = [...liste.querySelectorAll(".geste-carte")];

  /* la quatrième étape : trois vraies cartes qui arrivent l'une après l'autre quand la carte entre dans l'écran */
  const arrivee = liste.querySelector(".geste-cartes");
  if (arrivee && source.length) {
    const choix = choisir(["présence", "le plus gros succès", "ton plus gros jour"].map((x) => $t(x)), 3), mc = (choix.length - 1) / 2;
    arrivee.replaceChildren(...choix.map((c, i) => { const p = document.createElement("div"); p.className = "gc-pose"; p.style.setProperty("--d", String(i - mc)); p.style.setProperty("--n", String(i)); p.appendChild(cloner(c)); return p; }));
  }
  if (reduce) cartesG.forEach((c) => c.classList.add("vu"));
  else { const ov = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("vu"); ov.unobserve(e.target); } }), { threshold: .4 }); cartesG.forEach((c) => ov.observe(c)); }

  /* le fond des étapes, un « mesh drift » : des taches de couleur douces qui dérivent et se fondent, avec du grain et une légère vignette.
     Un seul contexte WebGL dessine tout le champ dans les coordonnées de la liste, puis chaque carte en recopie sa part dans son canvas 2D,
     si bien que les couleurs se suivent d'une carte à l'autre (jaune, ciel, bleu, jaune bas) ; sans WebGL, un dégradé CSS prend le relais. */
  const FIGE = 2.4;
  const T = cartesG.map((li) => { const cv = li.querySelector(".geste-trame canvas"), tr = cv && cv.parentElement; return cv && { li, tr, cv, ctx: cv.getContext("2d") }; }).filter((t) => t && t.ctx);
  const gl_cv = document.createElement("canvas");
  const gl = gl_cv.getContext("webgl", { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true }) || null;
  const VS = "attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }";
  const FS = `precision mediump float;
varying vec2 v; uniform vec2 r; uniform float t; uniform float pile; uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3; uniform vec3 c4;
float h(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 tache(vec3 acc, inout float w, vec2 q, vec2 c, vec3 col, float s){ float d = length(q - c); float k = exp(-d * d / (s * s)); w += k; return acc + col * k; }
void main(){
  vec2 px = vec2(v.x, 1. - v.y) * r;
  float L = pile > .5 ? r.y : r.x, l = pile > .5 ? r.x : r.y;
  vec2 q = pile > .5 ? vec2(px.y, px.x) : px;
  float a = t * .18, s = l * .62;
  vec3 acc = vec3(0.); float w = 0.;
  acc = tache(acc, w, q, vec2(L * .12 + 40. * sin(a * 1.1), l * (.45 + .25 * sin(a * .9))), c0, s);
  acc = tache(acc, w, q, vec2(L * .37 + 50. * sin(a * .8 + 1.7), l * (.55 + .3 * cos(a * .7 + .4))), c1, s);
  acc = tache(acc, w, q, vec2(L * .63 + 45. * cos(a * .9 + 2.2), l * (.4 + .3 * sin(a * 1.2 + 1.1))), c2, s);
  acc = tache(acc, w, q, vec2(L * .88 + 40. * sin(a * 1.3 + .5), l * (.6 + .25 * cos(a + 2.))), c3, s);
  acc = tache(acc, w, q, vec2(L * (.5 + .45 * sin(a * .35)), l * (.5 + .4 * cos(a * .5 + 1.3))), c4, s * .9);
  acc = tache(acc, w, q, vec2(L * (.25 + .2 * cos(a * .45 + 3.)), l * (1.05 + .1 * sin(a))), c2 * .9, s * .8);
  acc = tache(acc, w, q, vec2(L * (.75 + .2 * sin(a * .4 + 2.4)), l * (-.05 + .1 * cos(a * 1.1))), c0, s * .8);
  vec3 col = acc / max(w, 1e-4);
  col += (h(floor(gl_FragCoord.xy)) - .5) * .07;
  gl_FragColor = vec4(col, 1.);
}`;
  let prog = null, U = {};
  if (gl) {
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
    const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (vs && fs) {
      prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) prog = null;
    }
    if (prog) {
      gl.useProgram(prog);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ["r", "t", "pile", "c0", "c1", "c2", "c3", "c4"].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
      const v3 = (hx) => hx.match(/[\da-f]{2}/gi).map((x) => parseInt(x, 16) / 255);
      /* des teintes adoucies (retouche d'Opaline, chantier K) : jaune clair, ciel, bleu lavande, sable doré et un bleu pâle pour le relief,
         pour que le champ s'accorde aux cartes claires et au ciel de la section */
      [["c0", "FFE79A"], ["c1", "D6DDFF"], ["c2", "93A2FF"], ["c3", "F6D98A"], ["c4", "B4BEFF"]].forEach(([n, hx]) => gl.uniform3fv(U[n], v3(hx)));
    }
  }
  if (!prog) liste.classList.add("sans-gl");
  let pile = false, LW = 0, LH = 0, ECH = 1;
  const mesurer = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    LW = liste.clientWidth; LH = liste.clientHeight;
    /* une taille de canvas réécrite à l'identique l'efface quand même : on ne la touche que si elle change */
    const taille = (cv, l, h) => { if (cv.width !== l) cv.width = l; if (cv.height !== h) cv.height = h; };
    T.forEach((t) => {
      t.ox = t.li.offsetLeft + t.tr.offsetLeft; t.oy = t.li.offsetTop + t.tr.offsetTop; t.w = t.tr.clientWidth; t.h = t.tr.clientHeight;
      taille(t.cv, Math.max(1, Math.round(t.w * dpr)), Math.max(1, Math.round(t.h * dpr)));
    });
    pile = T.length > 1 && T.every((t) => Math.abs(t.ox - T[0].ox) < 2);
    /* le champ se calcule à la résolution de l'écran, plafonnée, et chaque carte en recopie son rectangle */
    ECH = Math.min(dpr, 1.5, 2400 / Math.max(1, LW), 2400 / Math.max(1, LH));
    taille(gl_cv, Math.max(1, Math.round(LW * ECH)), Math.max(1, Math.round(LH * ECH)));
    /* les cartes de la quatrième étape occupent les trois quarts de la hauteur de leur trame */
    const pose4 = arrivee && arrivee.querySelector(".gc-pose");
    if (pose4 && pose4.offsetHeight) arrivee.style.setProperty("--kc", (arrivee.clientHeight * .74 / pose4.offsetHeight).toFixed(3));
  };
  const dessiner = (s) => {
    if (!prog) return;
    gl.viewport(0, 0, gl_cv.width, gl_cv.height);
    gl.uniform2f(U.r, LW, LH); gl.uniform1f(U.t, s); gl.uniform1f(U.pile, pile ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    T.forEach((t) => { t.ctx.drawImage(gl_cv, t.ox * ECH, t.oy * ECH, t.w * ECH, t.h * ECH, 0, 0, t.cv.width, t.cv.height); });
  };
  /* l'horloge de la dérive n'avance que pendant que la boucle tourne : quand la section suivante recouvre la liste puis la découvre, le fond reprend là
     où il s'était arrêté, au lieu de sauter d'un coup au temps réel écoulé (c'était le clignotement vu en remontant) */
  let raf = 0, dernier = 0, rafV = 0, horloge = FIGE, depuis = 0;
  const maintenant = () => horloge + (depuis ? (performance.now() - depuis) / 1000 : 0);
  mesurer(); dessiner(FIGE);
  new ResizeObserver(() => { mesurer(); dessiner(reduce ? FIGE : maintenant()); }).observe(liste);
  if (reduce || !prog) return;
  /* trente images par seconde au plus, et seulement quand un bout de la liste se voit vraiment : la section suivante, collante, finit par la recouvrir */
  const boucle = (now) => { raf = requestAnimationFrame(boucle); if (now - dernier < 33) return; dernier = now; dessiner(maintenant(), false); };
  const lancer = () => { if (!raf) { depuis = performance.now(); raf = requestAnimationFrame(boucle); } };
  const arreter = () => { if (raf) { horloge = maintenant(); depuis = 0; cancelAnimationFrame(raf); } raf = 0; };
  const section = liste.closest("section");
  const dessus = () => { let s = section && section.nextElementSibling; while (s && !s.getClientRects().length) s = s.nextElementSibling; return s; };
  const regarde = () => {
    rafV = 0;
    if (document.hidden) return arreter();
    const r = liste.getBoundingClientRect(), d = dessus(), bas = Math.min(r.bottom, innerHeight, d ? d.getBoundingClientRect().top : Infinity);
    bas - Math.max(r.top, 0) > 0 ? lancer() : arreter();
  };
  addEventListener("scroll", () => { if (!rafV) rafV = requestAnimationFrame(regarde); }, { passive: true });
  addEventListener("resize", regarde); document.addEventListener("visibilitychange", regarde);
  regarde();
}
/* le mot doux (bloc du chantier D, dans « derrière le Wrapped ») : un message de 1 500 caractères au plus, écrit directement sur les lignes de la carte,
   et un e-mail facultatif, envoyés à la fonction de la meta lead-endpoint (objet "mot"), qui les fait suivre à bonjour@opaline.design par Brevo ;
   le formulaire est visible d'emblée, sans bouton pour le déplier, et sans point d'entrée le bloc disparaît, comme tout ce qui porte si-lead */
(() => {
  const bloc = document.getElementById("mot");
  if (!bloc) return;
  const url = (document.querySelector('meta[name="lead-endpoint"]') || {}).content;
  if (!url) { bloc.remove(); return; }
  const $m = (s) => bloc.querySelector(s);
  const form = $m("#mot-form"), merci = $m("#mot-merci"), question = $m("#mot-question");
  if (!form || !form.elements.message || !form.elements.email) return;
  const champ = form.elements.message, mail = form.elements.email, accord = $m("#mot-accord"), erreur = $m("#mot-erreur"), compte = $m("#mot-compte"), envoyer = $m(".mot-envoyer");
  if (!accord || !erreur || !compte || !envoyer) return;
  const MAX = 1500, RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[a-z]{2,24}$/i, LIBELLE = envoyer.textContent;
  const dire = (texte, fautif) => {
    erreur.textContent = texte;
    [champ, mail].forEach((c) => (c === fautif ? c.setAttribute("aria-invalid", "true") : c.removeAttribute("aria-invalid")));
    if (fautif) fautif.focus();
  };
  champ.addEventListener("input", () => {
    const reste = MAX - champ.value.length;
    compte.hidden = reste > 300;
    compte.textContent = compte.hidden ? "" : EN ? `${reste} character${reste === 1 ? "" : "s"} left.` : `Il te reste ${reste} caractère${reste > 1 ? "s" : ""}.`;
    if (champ.value.trim() && champ.hasAttribute("aria-invalid")) dire("", null);
  });
  /* la case d'accord n'apparaît qu'avec une adresse, et se décoche quand l'adresse s'efface */
  mail.addEventListener("input", () => { const vide = !mail.value.trim(); accord.hidden = vide; if (vide) form.elements.consentement.checked = false; });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (envoyer.getAttribute("aria-disabled") === "true") return;
    const message = champ.value.trim(), email = mail.value.trim();
    if (!message) { dire($t("Ton mot est resté vide : écris-moi une ligne, même toute petite."), champ); return; }
    if (email && !RE.test(email)) { dire($t("Cette adresse ne ressemble pas encore à un e-mail : corrige-la ou laisse le champ vide."), mail); return; }
    dire("", null);
    /* état d'envoi : le bouton garde le focus (aria-disabled plutôt que disabled) et montre le chargeur avec ce qui se passe */
    envoyer.setAttribute("aria-disabled", "true"); form.setAttribute("aria-busy", "true"); enCours(envoyer, $t("Ton mot s'envole…"));
    let r = null, d = {};
    try {
      r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ objet: "mot", message, email, consentement: !!email && form.elements.consentement.checked, site: form.elements.site.value, source: origine(), utm, langue: I18N.LANG }) });
      d = await r.json().catch(() => ({}));
    } catch {}
    envoyer.removeAttribute("aria-disabled"); form.removeAttribute("aria-busy"); envoyer.textContent = LIBELLE;
    if (r && r.ok && d.ok) {
      $m("#mot-merci-texte").textContent = email ? $t("Je le lis tranquillement et je te réponds très vite, promis.") : $t("Je le lis tranquillement, et merci d'avoir pris le temps de me l'écrire.");
      if (question) question.hidden = true;
      form.hidden = true;
      if (merci) { merci.hidden = false; merci.focus(); }
      compter("wrap-mot", { email: email ? "oui" : "non" });
      return;
    }
    /* l'erreur rassure : le texte reste dans le champ ; le message du serveur n'est repris que pour un refus écrit pour la personne */
    dire(r && (r.status === 400 || r.status === 429) && typeof d.erreur === "string" && d.erreur.length < 200 ? d.erreur : $t("Le réseau a calé, mais ton mot t'attend toujours ici : réessaie dans un instant."), null);
  });
})();
