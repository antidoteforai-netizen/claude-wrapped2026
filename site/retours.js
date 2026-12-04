"use strict";
/* Les retours de la page (chantier K) : des toasts et des sons, chargés entre i18n.js et app.js, qui s'en sert par window.Retours.
   - Les toasts reprennent le comportement du composant Toast de Morphin (morphin.dev, licence MIT, © 2026 Ivan Oliinyk), réécrit ici sans son code :
     une pile en bas de l'écran où le toast neuf monte en fondu, avec un flou croisé et une légère mise à l'échelle, où les plus anciens reculent d'un cran
     (plus petits, plus pâles, un peu flous) et se déplient au survol, où le minuteur s'arrête tant que la pile est survolée, où un glissé du doigt ferme
     un toast et où la sortie va plus vite que l'entrée. Sous mouvement réduit, le toast apparaît sans aucun mouvement.
   - Les sons suivent l'idée de la palette « bubble » de Cuelume (github.com/danielwh2/cuelume, licence MIT, © 2026 Daniel Belyi), celle que Morphin
     branche sur ses composants : chaque son est une seule bulle synthétisée en direct avec Web Audio, sans aucun fichier, qui monte quand ça réussit et
     descend quand ça coince. Les recettes ci-dessous sont écrites pour cette page, à volume bas, et rien ne joue avant un premier geste de la personne. */
(() => {
  const $t = (window.I18N && window.I18N.$t) || ((s) => s);
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- les sons ---------- */
  const AC = window.AudioContext || window.webkitAudioContext;
  const CLE = "wrap-sons", VOLUME = 0.14;
  /* le choix de la personne (gardé dans ce navigateur), sinon les sons jouent, sauf sous mouvement réduit */
  let actifs = (() => { try { const v = localStorage.getItem(CLE); if (v === "1" || v === "0") return v === "1"; } catch {} return !reduit; })();
  let ctx = null, sortie = null, geste = false;
  const bruits = new WeakMap();
  const contexte = () => {
    if (!AC) return null;
    if (!ctx) { try { ctx = new AC(); sortie = ctx.createGain(); sortie.gain.value = VOLUME; sortie.connect(ctx.destination); } catch { ctx = null; } }
    return ctx;
  };
  /* une note sinusoïdale qui glisse de f vers « vers », avec une attaque courte et une chute exponentielle */
  const ton = (c, out, t, { f, vers = f, glisse = 0.04, attaque = 0.003, duree = 0.2, crete = 0.4, decale = 0 }) => {
    const o = c.createOscillator(), g = c.createGain(), t0 = t + decale;
    o.type = "sine"; o.frequency.setValueAtTime(f, t0);
    if (vers !== f) o.frequency.exponentialRampToValueAtTime(vers, t0 + glisse);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(crete, t0 + attaque); g.gain.exponentialRampToValueAtTime(0.0001, t0 + attaque + duree);
    o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + attaque + duree + 0.03);
  };
  /* un souffle de bruit filtré : le « pop » d'une bulle qui éclate, ou le fizz d'un envoi */
  const souffle = (c, out, t, { f = 2000, vers = f, filtre = "lowpass", q = 0.9, attaque = 0.001, duree = 0.006, crete = 0.2, decale = 0 }) => {
    let b = bruits.get(c);
    if (!b) { b = c.createBuffer(1, Math.round(c.sampleRate * 0.4), c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; bruits.set(c, b); }
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), t0 = t + decale;
    s.buffer = b; fl.type = filtre; fl.Q.value = q; fl.frequency.setValueAtTime(f, t0);
    if (vers !== f) fl.frequency.exponentialRampToValueAtTime(vers, t0 + attaque + duree);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(crete, t0 + attaque); g.gain.exponentialRampToValueAtTime(0.0001, t0 + attaque + duree);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t0); s.stop(t0 + attaque + duree + 0.03);
  };
  const SONS = {
    /* la copie d'un prompt : une goutte, une petite pichenette vers le haut */
    copie: (c, o, t) => { ton(c, o, t, { f: 720, vers: 1080, glisse: 0.012, attaque: 0.001, duree: 0.09, crete: 0.42 }); souffle(c, o, t, { f: 2800, duree: 0.004, crete: 0.16 }); },
    /* un collage valide : une goutte qui tombe dans l'eau et la bulle ronde qu'elle laisse */
    collage: (c, o, t) => { ton(c, o, t, { f: 1400, vers: 700, glisse: 0.012, attaque: 0.001, duree: 0.03, crete: 0.26 }); ton(c, o, t, { f: 392, vers: 587.33, glisse: 0.06, attaque: 0.012, duree: 0.3, crete: 0.42 }); },
    /* l'apparition du wrap, la petite célébration : quatre bulles qui montent do, mi, sol, do, puis une étincelle */
    wrap: (c, o, t) => {
      [[523.25, 0, 0.36], [659.25, 0.08, 0.32], [783.99, 0.16, 0.3], [1046.5, 0.26, 0.28]].forEach(([f, decale, crete]) => ton(c, o, t, { f: f * 0.8, vers: f, glisse: 0.04, attaque: 0.004, duree: 0.42, crete, decale }));
      ton(c, o, t, { f: 2093, attaque: 0.02, duree: 0.5, crete: 0.05, decale: 0.3 });
    },
    /* la fin d'un téléchargement : une bulle qui monte d'une quinte, do vers sol */
    telechargement: (c, o, t) => { ton(c, o, t, { f: 523.25, vers: 783.99, glisse: 0.08, duree: 0.34, crete: 0.46 }); ton(c, o, t, { f: 1046.5, vers: 1567.98, glisse: 0.08, duree: 0.14, crete: 0.1 }); },
    /* le partage : une bulle qui file vers le haut à travers un peu d'écume */
    partage: (c, o, t) => { ton(c, o, t, { f: 300, vers: 1400, glisse: 0.09, attaque: 0.01, duree: 0.13, crete: 0.36 }); souffle(c, o, t, { filtre: "bandpass", f: 1500, vers: 3000, q: 1, attaque: 0.02, duree: 0.09, crete: 0.16 }); },
    /* l'apparition d'un toast : une bulle qui affleure, très courte */
    toast: (c, o, t) => { ton(c, o, t, { f: 600, vers: 900, glisse: 0.04, attaque: 0.008, duree: 0.07, crete: 0.28 }); },
    /* une erreur douce : une note qui descend d'une quarte, fa vers do, comme un « oh oh » */
    erreur: (c, o, t) => { ton(c, o, t, { f: 349.23, vers: 261.63, glisse: 0.14, attaque: 0.004, duree: 0.24, crete: 0.4 }); souffle(c, o, t, { f: 900, duree: 0.004, crete: 0.18 }); },
    /* le bouton des sons qu'on rallume : un bouchon qui saute */
    bascule: (c, o, t) => { souffle(c, o, t, { f: 900, duree: 0.008, crete: 0.3 }); ton(c, o, t, { f: 330, vers: 660, glisse: 0.06, duree: 0.08, crete: 0.3 }); }
  };
  /* joue un son tout de suite, ou pas du tout : un contexte encore suspendu qui ne repart pas aussitôt ne le jouera jamais en retard */
  const son = (nom, sansGeste = false) => {
    if (!actifs || !SONS[nom] || (!geste && !sansGeste)) return;
    const c = contexte(); if (!c) return;
    const jouer = () => { try { SONS[nom](c, sortie, c.currentTime + 0.01); } catch {} };
    if (c.state === "running") return jouer();
    const t0 = performance.now();
    c.resume().then(() => { if (performance.now() - t0 < 250) jouer(); }).catch(() => {});
  };
  /* le premier geste (clic, doigt, touche) ouvre le son ; il est retenu le temps de la visite, pour la célébration qui suit le rechargement */
  const debloquer = () => {
    geste = true;
    try { sessionStorage.setItem("wrap-geste", "1"); } catch {}
    if (!actifs) return;
    const c = contexte(); if (c && c.state === "suspended") c.resume().catch(() => {});
  };
  ["pointerdown", "pointerup", "keydown"].forEach((ty) => addEventListener(ty, debloquer, { capture: true, passive: true }));
  /* l'apparition du wrap arrive après un rechargement : elle ne joue que si la personne a déjà fait un geste dans cette visite et si le navigateur
     laisse le son partir sans nouveau geste ; sinon elle reste muette, jamais en retard */
  const celebrer = () => {
    if (!actifs) return;
    let avant = false; try { avant = sessionStorage.getItem("wrap-geste") === "1"; } catch {}
    if (!avant) return;
    try { if (navigator.getAutoplayPolicy && navigator.getAutoplayPolicy("audiocontext") === "disallowed") return; } catch {}
    son("wrap", true);
  };
  /* le bouton « sons » du bandeau, à côté du sélecteur de langue : aria-pressed dit s'ils jouent, et le choix reste dans ce navigateur */
  const bouton = document.getElementById("sons");
  if (bouton) {
    if (!AC) bouton.hidden = true;
    const peindre = () => bouton.setAttribute("aria-pressed", String(actifs));
    peindre();
    bouton.addEventListener("click", () => {
      actifs = !actifs; peindre();
      try { localStorage.setItem(CLE, actifs ? "1" : "0"); } catch {}
      if (actifs) { geste = true; son("bascule"); } else if (ctx && ctx.state === "running") ctx.suspend().catch(() => {});
    });
  }

  /* ---------- les toasts ---------- */
  const zone = document.getElementById("toasts");
  const LIMITE = 3, MAX = 5, ECART = 8;
  const ICONES = {
    succes: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 12.5l3.6 3.6L17.5 8.5"/></svg>',
    erreur: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 7v6.5M12 17v.01"/></svg>'
  };
  let pile = [], n = 0, ouvert = false;
  /* une boîte modale rend le reste de la page inerte et passe devant tout : la pile la suit dedans tant qu'elle est ouverte, puis revient dans la page */
  const hote = () => { const m = [...document.querySelectorAll("dialog[open]")].reverse().find((d) => { try { return d.matches(":modal"); } catch { return true; } }); return m || document.body; };
  const placer = () => { if (!zone) return; const h = hote(); if (zone.parentElement !== h) h.appendChild(zone); };
  document.addEventListener("close", (e) => { if (e.target && e.target.tagName === "DIALOG") placer(); }, true);
  const enPause = () => ouvert || document.hidden;
  const demarrer = (t) => { clearTimeout(t.minuteur); if (t.etat === "attente" || t.sortant || enPause()) return; t.debut = performance.now(); t.minuteur = setTimeout(() => fermerT(t), t.reste); };
  const suspendre = (t) => { if (!t.minuteur) return; clearTimeout(t.minuteur); t.minuteur = 0; t.reste = Math.max(1200, t.reste - (performance.now() - t.debut)); };
  /* le temps de lecture suit la longueur du texte : cinq secondes au moins, dix au plus */
  const armer = (t, o) => { t.reste = o.duree || Math.min(10000, Math.max(5000, 2500 + t.el.textContent.length * 45)); demarrer(t); };
  /* la pile : le plus récent devant, les deux suivants reculent d'un cran chacun, les autres attendent hors de vue ; dépliée, chacun prend sa place au-dessus du précédent */
  const ranger = () => {
    if (!zone) return;
    let y = 0;
    pile.forEach((t, i) => {
      const s = t.el.style;
      s.setProperty("--i", String(Math.min(i, LIMITE))); s.setProperty("--y", `${-y}px`); s.zIndex = String(40 - i);
      t.el.toggleAttribute("data-derriere", i > 0); t.el.classList.toggle("loin", i >= LIMITE);
      if (i < LIMITE) y += t.el.scrollHeight + ECART;
    });
    zone.style.setProperty("--h0", `${pile[0] ? pile[0].el.scrollHeight : 0}px`);
    zone.style.setProperty("--ht", `${Math.max(0, y - ECART)}px`);
    zone.style.setProperty("--n", String(Math.min(pile.length, LIMITE)));
    eviterBientot();
  };
  /* au téléphone, la pile ne couvre jamais un bouton marqué data-evite-toast (l'envoi du mot doux) ni le champ où l'on écrit : quand elle tomberait dessus
     en bas de l'écran, elle passe en haut, sous le bandeau (.toasts.haut), et redescend dès que la voie est libre ; dans une boîte ouverte, rien ne change
     (recette des freins du 2026-12-04, le toast « Ton Wrapped est prêt » posé sur le bouton du mot doux à 390 px) */
  const etroit = matchMedia("(max-width: 600px)");
  let rafE = 0, ecartBas = 16;
  const eviter = () => {
    rafE = 0;
    if (!zone) return;
    let haut = false;
    if (pile.length && zone.parentElement === document.body && etroit.matches) {
      /* la hauteur visée de la pile, et non celle de la zone, qui s'anime encore quand un toast vient d'arriver */
      const zr = zone.getBoundingClientRect(), h = pile[0].el.offsetHeight + (Math.min(pile.length, LIMITE) - 1) * 10;
      /* l'écart réel au bas de l'écran (zone de sécurité comprise) se mesure quand la pile est en bas, et sert ensuite à savoir si elle peut y revenir */
      if (!zone.classList.contains("haut")) ecartBas = innerHeight - zr.bottom;
      const basB = innerHeight - ecartBas, basH = basB - h - ECART, hautH = 56 + 12, hautB = hautH + h + ECART;
      const cibles = [...document.querySelectorAll("[data-evite-toast]")], actif = document.activeElement;
      if (actif && actif.matches("input, textarea, select") && !zone.contains(actif)) cibles.push(actif);
      const couvre = (a, b) => cibles.some((el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > a && r.top < b && r.right > zr.left && r.left < zr.right; });
      haut = couvre(basH, basB) && !couvre(hautH, hautB);
    }
    zone.classList.toggle("haut", haut);
  };
  const eviterBientot = () => { if (!rafE) rafE = requestAnimationFrame(eviter); };
  const remplir = (t, o) => {
    if (o.etat) t.etat = o.etat;
    t.el.dataset.etat = t.etat;
    t.el.querySelector(".toast-ico").innerHTML = t.etat === "attente" ? o.ico || "" : ICONES[t.etat] || ICONES.succes;
    if (o.texte != null) t.el.querySelector(".toast-texte").textContent = o.texte;
  };
  const fermerT = (t, sens = 0) => {
    if (!t || t.sortant) return;
    t.sortant = true; clearTimeout(t.minuteur);
    if (sens) t.el.style.setProperty("--dx", `${sens * 110}%`);
    t.el.classList.add("sort");
    pile = pile.filter((x) => x !== t);
    if (!pile.length) { ouvert = false; zone.classList.remove("ouvert"); }
    ranger();
    setTimeout(() => t.el.remove(), reduit ? 0 : 240);
  };
  /* glisser un toast de côté le ferme, un appui aussi ; entre les deux, il revient à sa place */
  const glisser = (t) => {
    let x0 = 0, dx = 0, id = null;
    t.el.addEventListener("pointerdown", (e) => { if (e.button !== 0 || t.sortant) return; id = e.pointerId; x0 = e.clientX; dx = 0; });
    t.el.addEventListener("pointermove", (e) => {
      if (e.pointerId !== id) return;
      dx = e.clientX - x0;
      if (Math.abs(dx) > 6 && !t.el.classList.contains("tire")) { t.el.classList.add("tire"); try { t.el.setPointerCapture(id); } catch {} }
      if (t.el.classList.contains("tire")) t.el.style.setProperty("--dx", `${dx}px`);
    });
    const fin = (e) => {
      if (e.pointerId !== id) return;
      id = null; t.el.classList.remove("tire");
      /* un simple appui ferme aussi le toast : au doigt, il ne cache jamais longtemps le bouton qui est dessous */
      if (Math.abs(dx) > 64) fermerT(t, Math.sign(dx)); else if (Math.abs(dx) < 6) fermerT(t); else t.el.style.removeProperty("--dx");
    };
    t.el.addEventListener("pointerup", fin); t.el.addEventListener("pointercancel", fin);
  };
  /* toast({ texte, etat: "succes" | "erreur" | "attente", ico, son, duree }, id) : avec l'id d'un toast encore là, il le change sur place
     (le chargement qui devient une réussite), sinon il en crée un ; rend son id */
  const toast = (o = {}, id = 0) => {
    if (!zone) return 0;
    placer();
    const deja = id && pile.find((x) => x.id === id);
    if (deja) {
      const avant = deja.etat;
      remplir(deja, o);
      if (avant !== deja.etat) { deja.el.classList.remove("change"); void deja.el.offsetWidth; deja.el.classList.add("change"); }
      if (deja.etat !== "attente") { if (avant === "attente" || o.son) son(o.son || "toast"); armer(deja, o); }
      ranger();
      return deja.id;
    }
    const t = { id: ++n, etat: o.etat || "succes", reste: 0, minuteur: 0, debut: 0 };
    t.el = document.createElement("div"); t.el.className = "toast";
    t.el.innerHTML = '<span class="toast-ico" aria-hidden="true"></span><p class="toast-texte"></p>';
    remplir(t, o);
    if (!reduit) t.el.classList.add("entre");
    zone.appendChild(t.el); pile.unshift(t); glisser(t);
    ranger();
    if (!reduit) requestAnimationFrame(() => requestAnimationFrame(() => t.el.classList.remove("entre")));
    if (t.etat !== "attente") { son(o.son || (t.etat === "erreur" ? "erreur" : "toast")); armer(t, o); }
    pile.slice(MAX).forEach((x) => fermerT(x));
    return t.id;
  };
  const fermer = (id) => fermerT(pile.find((x) => x.id === id));
  if (zone) {
    /* survolée à la souris ou parcourue au clavier, la pile se déplie et ses minuteurs s'arrêtent */
    const deplier = (oui) => { if (ouvert === oui || (oui && !pile.length)) return; ouvert = oui; zone.classList.toggle("ouvert", oui); pile.forEach(oui ? suspendre : demarrer); };
    zone.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") deplier(true); });
    zone.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") deplier(false); });
    zone.addEventListener("focusin", () => deplier(true));
    zone.addEventListener("focusout", (e) => { if (!zone.contains(e.relatedTarget)) deplier(false); });
    document.addEventListener("visibilitychange", () => pile.forEach(document.hidden ? suspendre : demarrer));
    addEventListener("resize", ranger);
    addEventListener("scroll", () => { if (pile.length) eviterBientot(); }, { passive: true });
    document.addEventListener("focusin", eviterBientot); document.addEventListener("focusout", eviterBientot);
  }

  window.Retours = { toast, fermer, son, celebrer, sons: SONS, volume: VOLUME, $t };
})();
