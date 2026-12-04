"use strict";
/* La langue du Claude Wrapped 2026, en français ou en anglais, avec le même sélecteur « FR EN » que le portfolio (opaline.design) :
   - le choix vit dans localStorage sous la clé du portfolio (reco-lang), si bien qu'il suit la personne d'un site à l'autre sur opaline.design,
     et sinon la page s'ouvre en français, quelle que soit la langue du navigateur (décision d'Opaline du 2026-12-04), alors que ?lang=en
     ou ?lang=fr dans l'adresse l'emporte pour partager un lien ;
   - ce fichier passe avant app.js : il traduit le texte fixe de la page (texte, attributs, balises meta) et donne à app.js la fonction $t,
     qui rend l'anglais d'une phrase française par sa clé (comme le useT du portfolio) et retombe sur le français quand la clé manque ;
   - changer de langue recharge la page, parce que tout le Wrapped se dessine au chargement d'après le bloc.
   Les données collées par la personne ne sont jamais traduites : son bloc reste dans sa langue. */
(() => {
  const CLE = "reco-lang";
  const LANG = (() => {
    try {
      const q = new URLSearchParams(location.search).get("lang");
      if (q === "en" || q === "fr") return q;
      const s = localStorage.getItem(CLE);
      if (s === "en" || s === "fr") return s;
      /* le français par défaut : un navigateur en anglais sans ?lang ni choix gardé voit la page en français, et le sélecteur reste à portée */
      return "fr";
    } catch { return "fr"; }
  })();
  document.documentElement.lang = LANG;

  /* le dictionnaire : la phrase française (telle que la page ou app.js l'écrit) donne sa version anglaise */
  const EN = {
    "Aller au contenu": "Skip to content",
    "Claude Wrapped 2026": "Claude Wrapped 2026",
    "Effacer mon Wrapped": "Delete my Wrapped",
    "Mes cartes": "My cards",
    "Je crée mon Wrapped": "Make my Wrapped",
    "Ton année<br>avec <em>Claude</em>": "Your year<br>with <em>Claude</em>",
    "Fais ton Claude Wrapped 2026, et reçois les conseils qui te feront passer au niveau supérieur.": "Make your Claude Wrapped 2026, and get the tips that will take you to the next level.",
    "Je découvre mon année ↓": "Discover my year ↓",
    "Partager mes cartes": "Share my cards",
    "Je revis mon année depuis le début": "Replay my year from the start",
    "Voir l'exemple d'abord ↓": "See the example first ↓",
    "Tu regardes l'année d'Opaline, et la tienne t'attend juste là.": "You're looking at Opaline's year, and yours is waiting right here.",
    "Gratuit, sans aucun lien avec Anthropic.": "Free, and not affiliated with Anthropic in any way.",
    "Ton Wrapped reste dans ce navigateur. <button class=\"lien\" id=\"effacer\" type=\"button\">Effacer mon Wrapped</button>": "Your Wrapped stays in this browser. <button class=\"lien\" id=\"effacer\" type=\"button\">Delete my Wrapped</button>",
    "Retour sur ton année grâce à une rétrospective entièrement basée sur tes données Claude.": "Look back on your year with a retrospective built entirely from your Claude data.",
    "Comment créer ton <em>Wrapped</em>&nbsp;?": "How do you make your <em>Wrapped</em>?",
    "Deux copier-coller suffisent, et c'est Claude qui se tape les comptes à ta place.": "Two copy-pastes are all it takes, and Claude does the counting for you.",
    "Le prompt": "The prompt",
    "Tu vas produire mon « Claude Wrapped 2026 » : le récapitulatif de mon année avec toi, sous la forme d'un bloc de données…": "You're going to produce my “Claude Wrapped 2026”: the recap of my year with you, as a block of data…",
    "Copier": "Copy",
    "Copie le prompt": "Copy the prompt",
    "Il explique à Claude quoi extraire, sans que tu aies à écrire une ligne.": "It tells Claude what to pull out, without you writing a single line.",
    "Copier le prompt": "Copy the prompt",
    "Tu vas produire mon « Claude Wrapped 2026 »…": "You're going to produce my “Claude Wrapped 2026”…",
    "Colle-le dans Claude": "Paste it into Claude",
    "Dans l'app, sur le site ou dans Claude Code, il fouille ton année et te rend un bloc de données.": "In the app, on the website or in Claude Code, it digs through your year and hands you back a block of data.",
    "Colle sa réponse ici": "Paste its answer here",
    "Afficher mon Wrapped": "Show my Wrapped",
    "Colle sa réponse": "Paste its answer",
    "Tu déposes son bloc dans la boîte, et tu génères le résultat !": "Drop its block into the box, and generate your results!",
    "Coller sa réponse": "Paste its answer",
    "Obtiens ton Wrapped !": "Get your Wrapped!",
    "Tes cartes s'affichent, et tes conseils pour progresser arrivent dans ta boîte mail.": "Your cards appear, and your tips for leveling up land in your inbox.",
    "avec Claude cette année.": "with Claude this year.",
    "Obtiens des conseils pour monter d'un <em>niveau</em>": "Get tips to move up a <em>level</em>",
    "Claude repère tes habitudes de vibe coding et te guide pas à pas pour gagner en efficacité !": "Claude spots your vibe coding habits and guides you step by step to work smarter!",
    "Tes projets les plus <em>avancés</em>": "Your most <em>advanced</em> projects",
    "Tes outils <em>préférés</em>": "Your <em>favorite</em> tools",
    "Tout ce que tu as <em>branché</em>": "Everything you <em>plugged in</em>",
    "Et l'an <em>prochain</em>&nbsp;?": "And <em>next</em> year?",
    "Les habitudes à prendre": "Habits to pick up",
    "Tes objectifs déjà fixés": "Goals you've already set",
    "Les projets qui attendent un objectif": "Projects still waiting for a goal",
    "Les conseils pour la suite": "Tips for what's next",
    "Pour passer au niveau <em>supérieur</em>": "Take it to the <em>next</em> level",
    "Claude a repéré ce que tu n'as pas encore essayé, alors voici par où commencer.": "Claude spotted what you haven't tried yet, so here's where to start.",
    "Tu t'attendais à <em>ça</em>&nbsp;?": "Did you see <em>that</em> coming?",
    "Résumé": "Summary",
    "Télécharger les cartes en PNG": "Download the cards as PNG",
    "Partager": "Share",
    "Tes cartes et les conseils de Claude arrivent aussi dans ta boîte.": "Your cards and Claude's tips also land in your inbox.",
    "Partage tes cartes": "Share your cards",
    "Partager ma carte": "Share my card",
    "Cinq questions pour la suite, si tu veux": "Five questions for what's next, if you like",
    "Tu utilises surtout Claude pour": "You mostly use Claude for",
    "mon travail": "my work",
    "mes études": "my studies",
    "un projet perso": "a personal project",
    "de la création": "creative work",
    "autre chose": "something else",
    "D'ici trois mois, tu voudrais mieux": "Three months from now, you'd like to get better at",
    "écrire mes demandes": "writing my requests",
    "automatiser des tâches": "automating tasks",
    "construire un outil ou un site": "building a tool or a website",
    "organiser mon travail": "organizing my work",
    "Ce qui te freine le plus": "What holds you back the most",
    "le temps": "time",
    "savoir par où commencer": "knowing where to start",
    "des réponses inégales": "inconsistent answers",
    "la confidentialité": "privacy",
    "Pour la suite, tu préférerais": "For what's next, you'd rather have",
    "un guide": "a guide",
    "des modèles de prompts": "prompt templates",
    "un atelier": "a workshop",
    "quelqu'un qui le fait avec moi": "someone who does it with me",
    "Autre chose à me dire ?": "Anything else you'd like to tell me?",
    "Envoyer mes réponses": "Send my answers",
    "Ton Wrapped se <em>trompe</em>&nbsp;?": "Is your Wrapped <em>wrong</em>?",
    "Ça arrive, parce que Claude ne voit que ce que son interface lui montre : claude.ai, l'application sur ordinateur ou sur mobile et Claude Code, dans le terminal ou dans VS Code, n'ont ni le même historique ni la même mémoire, et Claude Code efface ses transcripts au bout de 30 jours par défaut.": "It happens, because Claude only sees what its interface shows it: claude.ai, the desktop or mobile app and Claude Code, in the terminal or in VS Code, don't share the same history or the same memory, and Claude Code deletes its transcripts after 30 days by default.",
    "Si tu codes avec Claude, prends l'onglet « Claude Code » de « Je crée mon Wrapped », et sinon colle le prompt sur claude.ai ou dans l'application, avec la mémoire activée.": "If you code with Claude, use the “Claude Code” tab in “Make my Wrapped”, and otherwise paste the prompt on claude.ai or in the app, with memory turned on.",
    "Si un chiffre cloche, relance le prompt depuis l'autre interface, ou dépose ton export claude.ai, qui mesure tes heures pour de vrai.": "If a number looks off, run the prompt again from the other interface, or drop in your claude.ai export, which measures your hours for real.",
    "Tu peux aussi corriger le bloc avant de le recoller, puisque ce sont tes chiffres.": "You can also fix the block before pasting it again, since these are your numbers.",
    "Des sections attendent tes chiffres": "Some sections are waiting for your numbers",
    "Ces sections restent masquées tant que leurs chiffres manquent, alors copie le prompt d'une section, colle-le dans Claude et recolle sa réponse avec le bouton juste en dessous.": "These sections stay hidden until their numbers come in, so copy a section's prompt, paste it into Claude and paste its answer back with the button just below.",
    "Recoller ma réponse": "Paste my answer back",
    "Claude peut les retrouver en une seule réponse, en deux gestes, et si sa mémoire est coupée, écris-lui « interview » et réponds à ses questions.": "Claude can fill them in with a single answer, in two steps, and if its memory is turned off, write “interview” to it and answer its questions.",
    "Sections à compléter": "Sections to fill in",
    "Copie le prompt": "Copy the prompt",
    "Colle-le dans Claude, là où tu lui parles le plus : il te rend un seul bloc de code, sans te poser de questions.": "Paste it into Claude, wherever you talk to it most: it returns a single code block, without asking you any questions.",
    "Compléter mon Wrapped": "Complete my Wrapped",
    "Prompt copié : colle-le dans Claude, puis colle sa réponse juste en dessous.": "Prompt copied: paste it into Claude, then paste its answer right below.",
    "Ton export a donné les heures, les mois, le rythme et ta première demande, et Claude peut retrouver le reste en une seule réponse ou, si sa mémoire est coupée, en te posant ses questions quand tu lui écris « interview ».": "Your export gave the hours, the months, the rhythm and your first request, and Claude can fill in the rest with a single answer or, if its memory is turned off, by asking you its questions when you write “interview” to it.",
    "Claude peut retrouver ces {n} sections en une seule réponse, en deux gestes, et si sa mémoire est coupée, écris-lui « interview » et réponds à ses questions.": "Claude can fill in these {n} sections with a single answer, in two steps, and if its memory is turned off, write “interview” to it and answer its questions.",
    "Claude peut retrouver cette section en une seule réponse, en deux gestes, et si sa mémoire est coupée, écris-lui « interview » et réponds à ses questions.": "Claude can fill in this section with a single answer, in two steps, and if its memory is turned off, write “interview” to it and answer its questions.",
    "Colle d'abord la réponse de Claude dans ce cadre.": "Paste Claude's answer into this box first.",
    ", sans lien avec Anthropic, qui édite Claude.": ", not affiliated with Anthropic, the maker of Claude.",
    "On revoit ton <em>année</em> ?": "Ready to look back on your <em>year</em>?",
    "Choisis ton chemin selon l'endroit où tu parles le plus à Claude.": "Pick your path based on where you talk to Claude the most.",
    "Avec ton export claude.ai": "With your claude.ai export",
    "La page lit les dates de tes messages dans ton navigateur et en tire tes heures, tes mois et ton rythme.": "The page reads the dates of your messages in your browser and works out your hours, your months and your rhythm.",
    "Tu sais utiliser un lien GitHub ? Fais-toi plaisir !": "Know your way around a GitHub link? Go for it!",
    "C'est cadeau !": "It's on the house!",
    "Voir le dépôt": "See the repository",
    "Pas suffisamment de données dans Claude ?": "Not enough data in Claude?",
    "Voici un prompt qui fait estimer ton année par Claude, en te disant ce qu'il a estimé.": "Here's a prompt that has Claude estimate your year, and tells you what it estimated.",
    "J'ouvre le prompt": "Open the prompt",
    "Partage-le à ton <em>entourage</em>&nbsp;!": "Share it with your <em>crew</em>!",
    "Partager le site": "Share the site",
    "(nouvel onglet)": "(new tab)",
    "E-mail": "Email",
    "Derrière le <em>Wrapped</em>": "Behind the <em>Wrapped</em>",
    "Voir mon portfolio": "See my portfolio",
    "On reste en contact ?": "Want to stay in touch?",
    "Un mot, un commentaire à me faire ?": "Got a thought or a comment for me?",
    "WhatsApp (nouvel onglet)": "WhatsApp (new tab)",
    "Plus de détails dans les <a href=\"https://opaline.design/mentions-legales#wrap\" target=\"_blank\" rel=\"noopener\">mentions légales</a> sur les principes de confidentialité.": "More details in the <a href=\"https://opaline.design/mentions-legales#wrap\" target=\"_blank\" rel=\"noopener\">legal notice</a>, under the privacy principles.",
    "Plus de détails dans les": "More details in the",
    "mentions légales": "legal notice",
    "sur les principes de confidentialité.": ", under the privacy principles.",
    "Un mot, un <em>commentaire</em> à me faire ?": "Got a thought or a <em>comment</em> for me?",
    "Une erreur dans ton Wrapped ou une idée pour la suite : je lis chaque message, et je te réponds si tu laisses ton e-mail.": "Spotted a mistake in your Wrapped, or have an idea for what comes next? I read every message, and I'll reply if you leave your email.",
    "Ton mot": "Your note",
    "Ton e-mail <span class=\"opt\">si tu veux que je te réponde</span>": "Your email <span class=\"opt\">if you'd like a reply</span>",
    "J'accepte aussi qu'Opaline garde mon e-mail chez Brevo pour m'envoyer ses prochaines ressources, et un mot à <a href=\"mailto:bonjour@opaline.design\">bonjour@opaline.design</a> suffit pour le retirer.": "I also agree to let Opaline store my email with Brevo to send me her upcoming resources, and a note to <a href=\"mailto:bonjour@opaline.design\">bonjour@opaline.design</a> is all it takes to remove it.",
    "Envoyer un mot doux": "Send a kind note",
    "Bien reçu, et tu viens de me faire sourire !": "Got it, and you just made me smile!",
    "Vos questions, des <em>réponses</em>": "Your questions, <em>answered</em>",
    "Où vont mes données ?": "Where does my data go?",
    "Tes données ne sont pas vendues, je te rassure ! Le bloc que tu colles reste dans le stockage local de ton navigateur, et « Effacer mon Wrapped » le supprime d'un clic, alors que le prompt se colle dans ton Claude habituel, avec les mêmes règles que tes autres conversations.<span class=\"si-lead\"> Il n'y a pas de compte à créer, et Umami compte les visites et les étapes sans cookie et sans jamais voir ton Wrapped, alors que deux compteurs ne gardent qu'un total, celui des partages du site et celui des Wrapped générés.</span><span class=\"si-lead\"> Avec ton e-mail part seulement ce qu'il faut pour t'envoyer ton résultat : ton adresse, ton prénom si tu le donnes et tes choix datés entrent dans ma liste Brevo, alors que tes chiffres clés, tes sujets de conseils, ton top des messages et les images de tes cartes servent à t'écrire l'e-mail, et l'adresse que tu laisses avec un mot doux y entre aussi pour que je puisse te répondre. Seulement si tu coches l'étude, tes chiffres et tes réponses à ses questions sont rangés avec ton e-mail et étudiés de façon anonyme, pour cette étude seulement : tes heures, ton rythme, tes modèles, ton profil, les outils pris dans une liste d'outils connus, le type et le secteur de tes projets, et ton métier, ta formule, ton ancienneté, ton usage, ton objectif, ton frein et ta préférence, sans le nom de tes projets, ni aucune donnée personnelle, ni tes conversations. Tout est détaillé dans le panneau <button class=\"lien\" type=\"button\" data-confidentialite=\"\">confidentialité</button>.</span>": "Your data is never sold, I promise! The block you paste stays in your browser's local storage, and “Delete my Wrapped” removes it in one click, while the prompt gets pasted into your usual Claude, under the same rules as your other conversations.<span class=\"si-lead\"> There's no account to create, and Umami counts visits and steps without cookies and without ever seeing your Wrapped, while two counters keep only a total, one for site shares and one for Wrapped created.</span><span class=\"si-lead\"> Only what it takes to send you your results leaves with your email: your address, your first name if you give it, and your dated choices go into my Brevo list, while your key numbers, your tip topics, your top messages and the images of your cards are used to write you the email, and the address you leave with a kind note goes in too so I can reply. Only if you tick the study box, your figures and your answers to its questions are stored with your email and studied anonymously, for this study only: your hours, your rhythm, your models, your profile, the tools taken from a list of well-known tools, the type and sector of your projects, and your job, your plan, how long you've used Claude, your use, your goal, your obstacle and your preference, without your projects' names, any personal data or your conversations. It's all laid out in the <button class=\"lien\" type=\"button\" data-confidentialite=\"\">privacy</button> panel.</span>",
    "Il faut un abonnement Claude ?": "Do I need a Claude subscription?",
    "Non, le prompt marche dans une conversation gratuite sur claude.ai, et il suffit de pouvoir coller un texte et copier la réponse.": "No, the prompt works on a free claude.ai account, and all you need is to be able to paste text and copy the answer.",
    "Où je colle le prompt ?": "Where do I paste the prompt?",
    "Là où tu parles le plus à Claude, parce qu'il ne voit que ce que cette interface lui montre. Si tu codes avec lui, prends plutôt l'onglet « Claude Code » de « Je crée mon Wrapped », qui mesure tes sessions pour de vrai. Sinon, colle-le sur claude.ai ou dans l'application, sur ordinateur ou sur mobile, avec la mémoire activée, et il estime ton année à partir de ce qu'il sait de toi. Ensuite, copie toute sa réponse et colle-la dans « Je crée mon Wrapped ».": "Wherever you talk to Claude the most, because it only sees what that interface shows it. If you code with it, use the “Claude Code” tab in “Make my Wrapped” instead, which measures your sessions for real. Otherwise, paste it on claude.ai or in the app, on desktop or mobile, with memory turned on, and it estimates your year from what it knows about you. Then copy its whole answer and paste it into “Make my Wrapped”.",
    "Mon Wrapped se trompe, c'est normal ?": "My Wrapped is wrong, is that normal?",
    "Ça peut arriver, parce que claude.ai, l'application sur ordinateur ou sur mobile et Claude Code, dans le terminal ou dans VS Code, n'ont ni le même historique ni la même mémoire, et Claude Code efface ses transcripts au bout de 30 jours par défaut. Si un chiffre cloche, relance le prompt depuis l'autre interface, dépose ton export claude.ai pour mesurer tes heures, ou corrige le bloc avant de le recoller, puisque ce sont tes chiffres.": "It can happen, because claude.ai, the desktop or mobile app and Claude Code, in the terminal or in VS Code, don't share the same history or the same memory, and Claude Code deletes its transcripts after 30 days by default. If a number looks off, run the prompt again from the other interface, drop in your claude.ai export to measure your hours, or fix the block before pasting it again, since these are your numbers.",
    "Je n'ai pas Claude Code, je peux quand même mesurer ?": "I don't have Claude Code, can I still measure my year?",
    "Oui, avec ton export de données : dans l'application ou sur le site, va dans Réglages, Confidentialité, Exporter les données, et tu reçois un zip par e-mail. Dépose-le dans « Je crée mon Wrapped » et la page mesure dans ton navigateur tes heures, tes mois, ton rythme et ta première demande, sans que le fichier quitte ton appareil. Claude complète ensuite ton profil et les textes avec un prompt que la page te prépare.": "Yes, with your data export: in the app or on the website, go to Settings, Privacy, Export data, and you'll get a zip by email. Drop it into “Make my Wrapped” and the page measures your hours, your months, your rhythm and your first request in your browser, without the file ever leaving your device. Claude then fills in your profile and the texts with a prompt the page prepares for you.",
    "Et si j'utilise Claude Code ?": "What if I use Claude Code?",
    "Prends l'onglet « Claude Code » de « Je crée mon Wrapped » : deux commandes lancent le script du dépôt, qui lit tes transcripts en local et mesure tes heures, tes projets, tes outils et ton rythme au lieu de les estimer. Le script n'envoie rien, et il copie ton bloc pour que tu le colles dans la page. Comme Claude Code efface ses transcripts au bout de 30 jours par défaut, ta page te donne aussi un prompt pour garder les prochains.": "Use the “Claude Code” tab in “Make my Wrapped”: two commands run the repository's script, which reads your transcripts locally and measures your hours, your projects, your tools and your rhythm instead of estimating them. The script sends nothing, and it copies your block so you can paste it into the page. Since Claude Code deletes its transcripts after 30 days by default, your page also gives you a prompt to keep the next ones.",
    "Je dois répondre à des questions ?": "Do I have to answer questions?",
    "Non : par défaut, Claude fait une version clé en main sans te poser de question, et il estime ce qui lui manque en le disant. Si tu préfères raconter ton année toi-même, écris-lui « interview » et il te pose ses questions par petits groupes.": "No: by default, Claude makes a ready-to-use version without asking you anything, and it estimates what it's missing while saying so. If you'd rather tell your year yourself, write “interview” to it and it'll ask you its questions in small batches.",
    "Je peux corriger ce que Claude a écrit ?": "Can I fix what Claude wrote?",
    "Oui, le bloc est du texte : modifie-le avant de le coller et recolle-le autant de fois que tu veux, puisque les textes de Claude restent des brouillons.": "Yes, the block is plain text: edit it before pasting and paste it again as many times as you like, since Claude's texts are only drafts.",
    "C'est un produit Anthropic ?": "Is this an Anthropic product?",
    "Non, c'est un projet personnel d'Opaline Mustière, product designer, en code ouvert sous licence MIT, et « Claude » est une marque d'Anthropic, avec qui ce projet n'a aucun lien.": "No, it's a personal project by Opaline Mustière, a product designer, open source under the MIT license, and “Claude” is a trademark of Anthropic, which this project has no connection with.",
    "Et ChatGPT, Mistral, les autres ?": "What about ChatGPT, Mistral and the others?",
    "Pas pour l'instant, parce que le prompt et le script sont écrits pour Claude, et si l'outil s'ouvre un jour à d'autres assistants, il changera de nom.": "Not for now, because the prompt and the script are written for Claude, and if the tool ever opens up to other assistants, it will change its name.",
    "Crée ton Wrapped": "Make your Wrapped",
    "Mon export": "My export",
    "Dans l'app, sur le site ou sur ton téléphone, il estime ton année à partir de ce qu'il sait de toi, en deux minutes environ, alors que l'onglet « Claude Code » mesure tes sessions pour de vrai. Écris-lui « interview » si tu préfères répondre toi-même.": "In the app, on the website or on your phone, it estimates your year from what it knows about you, in about two minutes, while the “Claude Code” tab measures your sessions for real. Write “interview” to it if you'd rather answer yourself.",
    "Dépose ton export claude.ai": "Drop your claude.ai export",
    "Dans Claude : Réglages, Confidentialité, Exporter les données. Le zip arrive par e-mail, et la page le lit dans ton navigateur sans rien envoyer.": "In Claude: Settings, Privacy, Export data. The zip arrives by email, and the page reads it in your browser without sending anything.",
    "Choisir le fichier": "Choose the file",
    "Copie les commandes": "Copy the commands",
    "Copier les commandes": "Copy the commands",
    "Lance-les dans ton terminal": "Run them in your terminal",
    "Dans le Terminal de ton Mac ou dans celui de VS Code : le script lit tes sessions Claude Code sans rien envoyer, copie ton bloc pour toi et le garde dans /tmp/wrap.json, que tu peux aussi importer ici. Claude Code efface les sessions de plus de 30 jours, si bien que ton année commence à la plus ancienne qui reste.": "In your Mac's Terminal or in VS Code's terminal: the script reads your Claude Code sessions without sending anything, copies your block for you and keeps it in /tmp/wrap.json, which you can also import here. Claude Code deletes sessions older than 30 days, so your year starts at the oldest one left.",
    "Colle ton bloc ici": "Paste your block here",
    "Importer wrap.json": "Import wrap.json",
    "Colle ce que Claude t'a rendu, un bloc entier ou une seule section, et ton Wrapped garde tout le reste.": "Paste what Claude gave you, a whole block or a single section, and your Wrapped keeps everything else.",
    "Besoin d'aide ? Suis le pas à pas": "Need help? Follow the step-by-step guide",
    "Pas d'inquiétude, rien n'est perdu, et on reprend ensemble une étape après l'autre.": "Don't worry, nothing is lost, and we'll go through it together one step at a time.",
    "Où coller le prompt": "Where to paste the prompt",
    "Sur claude.ai, dans ton navigateur": "On claude.ai, in your browser",
    "Ouvre une nouvelle conversation, colle le prompt et envoie-le, puis copie sa réponse avec le bouton Copier sous le bloc de code.": "Open a new conversation, paste the prompt and send it, then copy its answer with the Copy button under the code block.",
    "Dans l'application Claude, sur ordinateur ou sur téléphone": "In the Claude app, on desktop or on your phone",
    "Le même geste, dans une nouvelle conversation, et tu recolles sa réponse ici depuis le même appareil.": "Same move, in a new conversation, and you paste its answer back here from the same device.",
    "Dans Claude Code, au terminal": "In Claude Code, in the terminal",
    "Prends l'onglet « Claude Code » de cette boîte : deux commandes lancent le script qui mesure tes sessions au lieu de les estimer.": "Use the “Claude Code” tab in this box: two commands run the script that measures your sessions instead of estimating them.",
    "Dans VS Code": "In VS Code",
    "Ouvre son terminal et suis le même onglet « Claude Code », qui mesure de la même façon.": "Open its terminal and follow the same “Claude Code” tab, which measures the same way.",
    "Si ton Wrapped se trompe": "If your Wrapped is wrong",
    "Claude ne raconte que ce qu'il voit depuis l'endroit où tu lui parles : ton historique et sa mémoire quand tu les as activés sur claude.ai et dans l'application, ou tes sessions encore sur le disque dans Claude Code, qui efface celles de plus de 30 jours. Relance le prompt là où tu travailles le plus, dépose ton export dans l'onglet « Mon export », ou complète ensuite les sections qui manquent.": "Claude can only report what it sees from where you talk to it: your history and its memory when you've turned them on in claude.ai and the app, or your sessions still on disk in Claude Code, which deletes those older than 30 days. Run the prompt again where you work the most, drop your export into the “My export” tab, or fill in the missing sections afterwards.",
    "En dernier recours, le plan B": "As a last resort, plan B",
    "Ce prompt envoie Claude lire les consignes du Wrapped sur GitHub, si bien qu'il marche même quand la page ne te donne pas le sien.": "This prompt sends Claude to read the Wrapped's instructions on GitHub, so it works even when the page doesn't give you its own.",
    "Copier le prompt du plan B": "Copy the plan B prompt",
    "Le dépôt sur GitHub<span class=\"sr-only\"> (nouvel onglet)</span>": "The repository on GitHub<span class=\"sr-only\"> (new tab)</span>",
    "Tout reste dans ton navigateur.": "Everything stays in your browser.",
    "Ton bloc reste dans ton navigateur : seul ton résultat en sort, pour arriver dans ta boîte mail.": "Your block stays in your browser: only your result leaves it, to land in your inbox.",
    "<span class=\"sans-lead\">Ton bloc est gardé dans le stockage local de ton navigateur et n'est envoyé nulle part.</span><span class=\"si-lead\">Ton bloc est gardé dans le stockage local de ton navigateur, et seuls tes chiffres clés, l'analyse de ton année écrite par Claude, tes sujets de conseils, ton top des messages et les images de tes cartes partent, pour t'arriver par e-mail.</span> Ce projet indépendant n'a aucun lien avec Anthropic, qui édite Claude.": "<span class=\"sans-lead\">Your block is kept in your browser's local storage and sent nowhere.</span><span class=\"si-lead\">Your block is kept in your browser's local storage, and only your key numbers, Claude's analysis of your year, your tip topics, your top messages and images of your cards leave it, to reach you by email.</span> This independent project has no connection with Anthropic, the maker of Claude.",
    "Ton Wrapped est prêt !": "Your Wrapped is ready!",
    "Laisse ton e-mail : tu reçois tes cartes et des conseils sur mesure pour passer au niveau supérieur avec Claude.": "Leave your email: you'll get your cards and tailored tips to take your Claude skills to the next level.",
    "Ton e-mail": "Your email",
    "Et si tu veux": "And if you like",
    "J'accepte de partager mes chiffres pour une étude UX et AX sur nos usages de Claude.": "I agree to share my figures for a UX and AX study on how we use Claude.",
    "Tes résultats sont étudiés de façon anonyme : aucune donnée personnelle ni aucune conversation n'est extraite, et ils ne servent qu'à cette étude, sans jamais être vendus.": "Your results are studied anonymously: no personal data and no conversation is extracted, and they're used for this study only, never sold.",
    "Je veux recevoir les prochaines ressources d'Opaline, dont les résultats de l'étude. Désinscription en un clic.": "I want to get Opaline's upcoming resources, including the study results. Unsubscribe in one click.",
    "Tu confirmes avoir 15 ans ou plus, et ce que je fais de ton e-mail tient en quelques lignes dans <button class=\"lien\" type=\"button\" data-confidentialite=\"\">confidentialité</button>.": "You confirm you're 15 or older, and what I do with your email fits in a few lines under <button class=\"lien\" type=\"button\" data-confidentialite=\"\">privacy</button>.",
    "Recevoir mes cartes et mes conseils": "Get my cards and my tips",
    "Confidentialité": "Privacy",
    "<b>Qui :</b> moi, Opaline Mustière, à <a href=\"mailto:bonjour@opaline.design\">bonjour@opaline.design</a>.": "<b>Who:</b> me, Opaline Mustière, at <a href=\"mailto:bonjour@opaline.design\">bonjour@opaline.design</a>.",
    "<b>Pour quoi :</b> t'ouvrir ton Wrapped et t'envoyer ton résultat, puis, seulement si tu coches leur case, ta participation à une étude UX et AX sur nos usages de Claude, ou mes prochaines ressources, dont les résultats de l'étude. Ton prénom, si tu le donnes, est rangé avec ton e-mail et ne s'affiche nulle part.": "<b>What for:</b> unlocking your Wrapped and sending you your results, then, only if you tick the matching box, including you in a UX and AX study on how we use Claude, or sending you my upcoming resources, including the study results. Your first name, if you give it, is stored with your email and never shown anywhere.",
    "<b>Pour l'étude :</b> tes chiffres, ton rythme, ton profil, les outils connus que tu utilises, le type et le secteur de tes projets et tes réponses aux questions de l'étude (métier, formule, ancienneté, usage, objectif, frein et préférence) sont rangés avec ton e-mail et étudiés de façon anonyme, sans aucune donnée personnelle ni aucune conversation extraite de ton Wrapped, et ils ne sont jamais vendus.": "<b>For the study:</b> your figures, your rhythm, your profile, the well-known tools you use, the type and sector of your projects and your answers to the study questions (job, plan, how long you've used Claude, use, goal, obstacle and preference) are stored with your email and studied anonymously, with no personal data and no conversation taken from your Wrapped, and they're never sold.",
    "Ton résultat et tes cartes partent par e-mail, seulement à l'adresse qui les demande.": "Your results and cards are sent by email, only to the address that asks for them.",
    "<b>Où :</b> chez Brevo, dans l'Union européenne.": "<b>Where:</b> with Brevo, in the European Union.",
    "<b>Combien de temps :</b> le temps de l'étude, 24 mois au plus.": "<b>How long:</b> for the length of the study, 24 months at most.",
    "<b>Tes droits :</b> un mot à bonjour@opaline.design et j'efface tout.": "<b>Your rights:</b> a note to bonjour@opaline.design and I delete everything.",
    "Les mentions légales": "Legal notice",
    "On rebat les cartes ?": "Start over with a fresh deck?",
    "Ton Wrapped sera effacé de ce navigateur, et tu pourras en coller un nouveau quand tu veux.": "Your Wrapped will be deleted from this browser, and you can paste a new one whenever you like.",
    "Garder mon Wrapped": "Keep my Wrapped",
    "Projet personnel d'": "A personal project by ",
    ", en code ouvert sur": ", open source on",
    "et sans lien avec Anthropic, qui édite Claude.": "and not affiliated with Anthropic, the maker of Claude.",
    "Mentions légales et confidentialité": "Legal notice and privacy",
    "Sans cookie, sans publicité": "No cookies, no ads",
    "Claude Wrapped 2026, retour en haut": "Claude Wrapped 2026, back to top",
    "Voir les cartes": "See the cards",
    "Cinq cartes du Claude Wrapped 2026 en éventail : tes manières, ton modèle, le temps passé, les mots, ton profil.": "Five Claude Wrapped 2026 cards fanned out: your manners, your model, time spent, the words, your profile.",
    "Les cinq niveaux du Wrapped": "The five levels of the Wrapped",
    "Captures de tes projets": "Screenshots of your projects",
    "Carte précédente": "Previous card",
    "Cartes du Wrapped": "Wrapped cards",
    "Carte suivante": "Next card",
    "Aller à une carte": "Go to a card",
    "Format du téléchargement": "Download format",
    "Télécharger en PDF": "Download as PDF",
    "Copier le résumé": "Copy the summary",
    "Ou directement sur": "Or straight to",
    "Portrait d'Opaline Mustière": "Portrait of Opaline Mustière",
    "Ne pas remplir": "Do not fill in",
    "Fermer": "Close",
    "Comment créer ton Wrapped": "How to make your Wrapped",
    "Plus d'infos sur l'étape 2": "More about step 2",
    "Toute sa réponse, même avec du texte autour": "Its whole answer, even with text around it",
    "Où trouver mon export": "Where to find my export",
    "Fichier d'export claude.ai": "claude.ai export file",
    "Le bloc que le script a copié pour toi": "The block the script copied for you",
    "Fichier wrap.json": "wrap.json file",
    "Plus d'infos sur tes données": "More about your data",
    "Contact et réseaux": "Contact and social media",
    "M'écrire à bonjour@opaline.design": "Write to me at bonjour@opaline.design",
    "Instagram (nouvel onglet)": "Instagram (new tab)",
    "LinkedIn (nouvel onglet)": "LinkedIn (new tab)",
    "X (nouvel onglet)": "X (new tab)",
    "Recommencer mon Wrapped": "Replay my Wrapped",
    "Aller en haut": "Back to top",
    /* les cartes du 2026-12-04 : tokens brûlés, top des messages, point fort et point faible */
    "Mon top message": "My top messages",
    "J'ai brûlé": "I burned",
    "de tokens.": "tokens.",
    "dont {n} relus depuis mon cache.": "including {n} re-read from my cache.",
    "remplie à {x} % en moyenne": "{x}% full on average",
    "Ce que tu fais le mieux": "What you do best",
    "Ce que tu fais le moins bien": "What you do least well",
    "ton point fort": "your strong suit",
    "ta marge de progrès": "your room to grow",
    "{n} {unite}, ta famille la plus active.": "{n} {unite}, your most active family.",
    "Seulement {n} {unite}, alors c'est là que tu as le plus à gagner.": "Only {n} {unite}, so that's where you have the most to gain.",
    "Tu n'y as pas encore touché, alors c'est là que tu as le plus à gagner.": "You haven't touched it yet, so that's where you have the most to gain.",
    "Le premier pas :": "First step:",
    /* retouches du 2026-12-04 (après-midi) : la section « C'est dans ta boîte mail ! », l'astuce, le compteur des générés, les raccourcis, la FAQ et les messages revus */
    "C'est dans ta <em>boîte&nbsp;mail</em>&nbsp;!": "It's in your <em>inbox</em>!",
    "Découvre ton résultat dès maintenant": "See your results right now",
    "Astuce": "Tip",
    "Déjà {n} Claude Wrapped 2026 générés !": "Already {n} Claude Wrapped 2026 created!",
    "Raccourcis": "Shortcuts",
    "en_US": "fr_FR",
    "C'est quoi, le Claude Wrapped 2026 ?": "What is Claude Wrapped 2026?",
    "Le Claude Wrapped 2026 est un outil gratuit qui fait le récapitulatif de ton année avec Claude en cartes à partager : tes heures, tes projets, tes outils, ton rythme et ton profil. Tu colles un prompt dans Claude, tu déposes ton export claude.ai ou tu lances un script pour Claude Code, puis tu reçois des conseils pour passer au niveau supérieur. Opaline Mustière, product designer, l'a créé en code ouvert sous licence MIT, sans aucun lien avec Anthropic.": "Claude Wrapped 2026 is a free tool that recaps your year with Claude as shareable cards: your hours, your projects, your tools, your rhythm and your profile. You paste a prompt into Claude, drop in your claude.ai export or run a script for Claude Code, then you get tips to take it to the next level. Opaline Mustière, product designer, built it as open source under the MIT license, with no link to Anthropic.",
    "Fais ton Claude Wrapped 2026, ton année avec Claude en cartes à partager, et reçois des conseils pour progresser. Gratuit, sans lien avec Anthropic.": "Make your Claude Wrapped 2026, your year with Claude in shareable cards, and get tips to level up. Free, and not affiliated with Anthropic.",
    "fr_FR": "en_US",
    "Claude Wrapped 2026 : ton année avec Claude": "Claude Wrapped 2026: your year with Claude",
    "Fais ton Claude Wrapped 2026 et reçois les conseils qui te feront passer au niveau supérieur.": "Make your Claude Wrapped 2026 and get the tips that will take you to the next level.",
    "Le hero du Claude Wrapped 2026 : ton année avec Claude, sur fond bleu, avec une carte d'exemple.": "The Claude Wrapped 2026 hero: your year with Claude, on a blue background, with a sample card.",
    "Claude Wrapped 2026 : ton année avec Claude en cartes à partager": "Claude Wrapped 2026: your year with Claude in shareable cards",
    "Copié": "Copied",
    "Prompt « {nom} » copié : colle-le dans Claude.": "“{nom}” prompt copied: paste it into Claude.",
    "Copie refusée par ton navigateur, mais pas de panique : sélectionne le texte ci-dessous et copie-le.": "Your browser blocked the copy, but don't panic: select the text below and copy it.",
    "appels": "calls",
    "appel": "call",
    "Dans mon bloc « Claude Wrapped 2026 », la section « {section} » manque ou n'a pas de chiffres. Pose-moi les questions nécessaires pour la remplir, par petits groupes, sans inventer : ce que je ne sais pas reste absent ou est annoncé comme une estimation. Puis rends-moi uniquement cette section, en un seul bloc de code JSON dont les clés de premier niveau sont celles de mon bloc (ici : {cles}), que je recollerai tel quel dans la page.": "In my “Claude Wrapped 2026” block, the “{section}” section is missing or has no numbers. Ask me the questions you need to fill it in, a few at a time, without making anything up: what I don't know stays missing or is flagged as an estimate. Then give me back only that section, as a single JSON code block whose top-level keys are the ones from my block (here: {cles}), which I'll paste back into the page as is.",
    "Rien de grave, il me manque juste le bloc de Claude : sous son bloc de code, le bouton Copier prend tout ce qu'il faut, et tu peux le recoller ici même avec du texte autour.": "No big deal, I'm just missing Claude's block: under its code block, the Copy button grabs everything you need, and you can paste it right here even with text around it.",
    "Ce morceau complète un Wrapped déjà affiché, alors colle d'abord le bloc complet que Claude t'a rendu au début.": "This piece completes a Wrapped that's already showing, so first paste the full block Claude gave you at the start.",
    "Rien de grave, ce fichier ne s'ouvre simplement pas comme un export claude.ai : prends le zip reçu par e-mail après « Exporter les données », ou le fichier conversations.json qu'il contient.": "No big deal, this file doesn't look like a claude.ai export: use the zip you got by email after “Export data”, or the conversations.json file inside it.",
    "Rien de grave, ce zip ne contient pas tes conversations : prends celui que Claude t'a envoyé par e-mail après « Exporter les données ».": "No big deal, this zip doesn't hold your conversations: use the one Claude emailed you after “Export data”.",
    "Rien de grave, je ne trouve aucun message daté dans ce fichier, alors prends plutôt l'onglet « Le prompt », qui marche dans n'importe quel Claude.": "No big deal, I can't find any dated messages in this file, so use the “The prompt” tab instead, which works in any Claude.",
    "Rien de grave, ton navigateur ne sait pas ouvrir ce zip : dézippe-le d'un double clic, puis dépose le fichier conversations.json qu'il contient.": "No big deal, your browser can't open this zip: unzip it with a double-click, then drop in the conversations.json file it holds.",
    "Pour passer au niveau supérieur": "Take it to the next level",
    "conseils : trois à cinq objets { sujet, pourquoi }, où sujet est pris tel quel dans cette liste ({liste}) et pourquoi dit en une phrase, en me tutoyant, pourquoi ce sujet m'aiderait d'après ce que je n'ai pas encore exploré, sans aucune adresse web": "conseils: three to five { sujet, pourquoi } objects, where sujet is copied exactly from this list ({liste}) and pourquoi says in one sentence, addressing me as you, why that topic would help me based on what I haven't explored yet, with no web address",
    "{n} jours actifs de juillet à décembre": "{n} active days from July to December",
    "Les cinq niveaux": "The five levels",
    "On regarde ton année ?": "Ready to see your year?",
    "Premier prompt": "First prompt",
    "Tu as passé": "You spent",
    "heures avec Claude.": "hours with Claude.",
    "{n} h mesurées, le reste estimé.": "{n}h measured, the rest estimated.",
    "Ton Claude de l'année :": "Your Claude of the year:",
    "Claude t'a écrit": "Claude wrote you",
    "mots.": "words.",
    "Pas un seul merci cette année.": "Not a single thank-you this year.",
    "Ton record, c'est {n} jours d'affilée.": "Your record is {n} days in a row.",
    "Ton plus gros succès": "Your biggest win",
    "jours actifs": "active days",
    "{nom} arrive en tête.": "{nom} comes out on top.",
    "Ton plus gros jour, c'était {quand}.": "Your biggest day was {quand}.",
    "mesurées": "measured",
    "ce jour-là": "that day",
    "d'une traite": "in one go",
    "projets en pause.": "projects on pause.",
    "projet en pause.": "project on pause.",
    "Archive-les ou donne-leur une date.": "Archive them or give them a date.",
    "Archive-le ou donne-lui une date.": "Archive it or give it a date.",
    "de tes tokens pour l'atelier, {n} % pour le produit.": "of your tokens on tooling, {n}% on the product.",
    "Ton année avec Claude": "Your year with Claude",
    "avec Claude": "with Claude",
    "publiés": "published",
    "publié": "published",
    "jour actif": "active day",
    "n° 1": "#1",
    "cette année": "this year",
    "Voir l'exemple": "See the example",
    "Ton année{quand}, mesurée dans ton navigateur à partir de ton export.": "Your year{quand}, measured in your browser from your export.",
    "Ton année{quand}, comptée par {qui}.": "Your year{quand}, counted by {qui}.",
    "Claude Code sur ta machine": "Claude Code on your machine",
    "Claude a estimé ton année{quand} à partir de ce qu'il sait de toi.": "Claude estimated your year{quand} based on what it knows about you.",
    "Ton année{quand}.": "Your year{quand}.",
    "Les cartes": "The cards",
    "Voir l'année d'Opaline ↓": "See Opaline's year ↓",
    "Ton Wrapped vient de ton export claude.ai, qui donne les dates de tous tes messages.": "Your Wrapped comes from your claude.ai export, which gives the dates of all your messages.",
    "Ce qu'il n'a pas pu mesurer :": "What it couldn't measure:",
    "avec Claude, d'après les dates de tes messages.": "with Claude, based on the dates of your messages.",
    "estimées sur l'année, entre {basse} et {haute}, dont {mesure} mesurées sur les transcripts qui restent.": "estimated for the year, between {basse} and {haute}, including {mesure} measured from the remaining transcripts.",
    "jours avec Claude, un carré par jour": "days with Claude, one square per day",
    "{n} jours actifs, de {du} à {au} {annee}": "{n} active days, from {du} to {au} {annee}",
    "Garder tes transcripts": "Keep your transcripts",
    "Copier le prompt qui garde tes transcripts": "Copy the prompt to keep your transcripts",
    "niveau {n} sur {sur}": "level {n} of {sur}",
    "second profil": "second profile",
    "famille active dans ton profil": "active family in your profile",
    "famille pas encore active": "family not active yet",
    "<b>{prompts} prompts pour {appels} appels d'outils</b>, soit environ {ratio} appels par prompt.": "<b>{prompts} prompts for {appels} tool calls</b>, about {ratio} calls per prompt.",
    "{n} jours actifs": "{n} active days",
    "{n} $ estimés": "${n} estimated",
    "Capture de {nom}": "Screenshot of {nom}",
    "{a} % de tes tokens vont à l'outillage{la} et {p} % au produit{lp}. ": "{a}% of your tokens go to tooling{la} and {p}% to the product{lp}. ",
    "Atelier et livrables": "Tooling and deliverables",
    "Copier le prompt qui trie l'atelier": "Copy the prompt to sort tooling from product",
    "skills installés": "skills installed",
    "cas de garde-fous": "guardrail cases",
    "actions refusées": "actions refused",
    "décisions écrites": "decisions written down",
    "nuits de l'agent de nuit": "night-agent runs",
    "idées mises de côté": "ideas set aside",
    "Tes compteurs": "Your counters",
    "Serveurs MCP": "MCP servers",
    "Outils intégrés": "Built-in tools",
    "Ligne de commande": "Command line",
    "{n} appels MCP au total.": "{n} MCP calls in total.",
    "Échéance : {e}": "Deadline: {e}",
    "Ce que ça t'apporte : {s}": "What it gives you: {s}",
    "Pour t'y mettre,": "To get started,",
    "Lire la doc officielle": "Read the official docs",
    " : {titre} (nouvel onglet)": ": {titre} (new tab)",
    "carte": "card",
    "Carte {i} sur {n}": "Card {i} of {n}",
    "L'image n'a pas pu se fabriquer dans ce navigateur, alors ouvre la page dans Chrome ou dans Safari à jour, et relance.": "The image couldn't be generated in this browser, so open the page in an up-to-date Chrome or Safari and try again.",
    "Carte {i} sur {n}…": "Card {i} of {n}…",
    "Tes {n} cartes sont dans tes téléchargements, et s'il en manque, autorise les téléchargements multiples puis relance.": "Your {n} cards are in your downloads, and if some are missing, allow multiple downloads and try again.",
    "Page {i} sur {n}…": "Page {i} of {n}…",
    "Assemblage du PDF…": "Putting the PDF together…",
    "Ton PDF de {n} pages est dans tes téléchargements.": "Your {n}-page PDF is in your downloads.",
    "Résumé copié, il n'attend plus que d'être collé.": "Summary copied, it's just waiting to be pasted.",
    "Copie impossible dans ce navigateur, alors télécharge plutôt tes cartes en PNG.": "Copying doesn't work in this browser, so download your cards as PNG instead.",
    "Ta carte se prépare…": "Your card is getting ready…",
    "Mon Claude Wrapped 2026": "My Claude Wrapped 2026",
    "Mon année avec Claude, en cartes. Fais la tienne ici : {url}": "My year with Claude, in cards. Make yours here: {url}",
    "Ta carte est partie, et si on te répond avec la sienne, comparez vos titres.": "Your card is on its way, and if they reply with theirs, compare your titles.",
    "Lien copié ! Il ouvre le site et pas ton Wrapped, alors joins ta carte en image pour qu'on la voie.": "Link copied! It opens the site, not your Wrapped, so attach your card as an image for them to see it.",
    "Ton navigateur a bloqué la copie, alors copie cette adresse : {url}": "Your browser blocked the copy, so copy this address: {url}",
    "Copier le lien": "Copy the link",
    "Coche au moins une réponse avant d'envoyer, et le reste est facultatif.": "Pick at least one answer before sending, and the rest is optional.",
    "Envoi…": "Sending…",
    "Merci, tes réponses m'aident à choisir la prochaine ressource.": "Thanks, your answers help me pick the next resource.",
    "L'envoi n'a pas abouti, mais tes réponses t'attendent ici : réessaie dans un instant.": "It didn't go through, but your answers are still here: try again in a moment.",
    "Les chiffres de cet exemple viennent des transcripts Claude Code et du registre de projets d'Opaline, lus sur sa machine.": "The numbers in this example come from Opaline's Claude Code transcripts and project log, read on her machine.",
    "Voir l'aide pas à pas": "See the step-by-step help",
    "Complète ton Wrapped": "Complete your Wrapped",
    "Mettre à jour mon Wrapped": "Update my Wrapped",
    "Ton navigateur a bloqué la copie, alors le texte est sélectionné : copie-le avec ton clavier.": "Your browser blocked the copy, so the text is selected: copy it with your keyboard.",
    "Copié, et la dernière commande copiera ton bloc à son tour.": "Copied, and the last command will copy your block in turn.",
    "Copié : colle-le dans une nouvelle conversation, puis recolle ici le bloc que Claude te rend.": "Copied: paste it into a new conversation, then paste the block Claude gives you back here.",
    "Le prompt arrive…": "The prompt is on its way…",
    "Le prompt ne s'est pas chargé, sûrement une connexion qui a calé : réessaie dans un instant, ou prends le prompt du plan B dans l'aide, qui fait le même travail.": "The prompt didn't load, probably a connection hiccup: try again in a moment, or use the plan B prompt in the help section, which does the same job.",
    "Prompt copié : colle-le dans une nouvelle conversation avec Claude, puis reviens coller sa réponse ici.": "Prompt copied: paste it into a new conversation with Claude, then come back and paste its answer here.",
    "Ton navigateur a bloqué la copie, alors le prompt est sélectionné juste en dessous : copie-le avec ton clavier.": "Your browser blocked the copy, so the prompt is selected just below: copy it with your keyboard.",
    "Le prompt, à copier": "The prompt, to copy",
    "(sans titre)": "(untitled)",
    "Mesuré dans ton navigateur à partir des seules dates de tes messages, si bien que le temps passé à lire sans écrire ne compte pas.": "Measured in your browser from the dates of your messages only, so time spent reading without writing doesn't count.",
    "ton export claude.ai": "your claude.ai export",
    "les dates de tous tes messages": "the dates of all your messages",
    "Une séance d'un seul message compte cinq minutes.": "A session with a single message counts as five minutes.",
    "Conversations classées par nombre de messages, et heures réparties au prorata.": "Conversations ranked by number of messages, with hours split proportionally.",
    "Heures mesurées par mois d'après les dates des messages.": "Hours measured by month from the message dates.",
    "avec {n} h cumulées": "with {n}h in total",
    "Heures locales de ton appareil.": "Local time on your device.",
    "Dans le mille.": "Spot on.",
    "Raté, c'était {n} h.": "Not quite, it was {n}h.",
    "Lecture en cours, dans ton navigateur…": "Reading it in your browser…",
    "Bien lu, ton année arrive…": "Got it, your year is on its way…",
    "Merci, ton entourage va adorer !": "Thanks, your crew is going to love it!",
    "Lien copié, il n'attend plus que tes amis !": "Link copied, it's just waiting for your friends!",
    "Ton navigateur a bloqué la copie, alors voici le lien : {url}": "Your browser blocked the copy, so here's the link: {url}",
    "Choisis ton fichier, et ton Wrapped s'affiche tout seul.": "Choose your file, and your Wrapped shows up on its own.",
    "Colle d'abord ce que Claude t'a rendu juste au-dessus, et ton Wrapped se met à jour aussitôt.": "First paste what Claude gave you just above, and your Wrapped updates right away.",
    "Colle d'abord la réponse de Claude juste au-dessus, et ton Wrapped s'affiche aussitôt.": "First paste Claude's answer just above, and your Wrapped shows up right away.",
    "Bien reçu, ton Wrapped se met à jour…": "Got it, your Wrapped is updating…",
    "Bien reçu, ton année arrive…": "Got it, your year is on its way…",
    "Tu as collé la sortie du terminal, alors que ton bloc t'attend dans /tmp/wrap.json : recopie-le avec la commande ci-dessous, ou importe le fichier.": "You pasted the terminal output, but your block is waiting in /tmp/wrap.json: copy it again with the command below, or import the file.",
    "Copier la commande": "Copy the command",
    "Copié : colle-la dans ton terminal, puis reviens coller ton bloc ici.": "Copied: paste it into your terminal, then come back and paste your block here.",
    "Tes cartes sont prêtes !": "Your cards are ready!",
    "Tes {h} heures avec Claude t'attendent, alors laisse ton e-mail : tu reçois tes cartes et des conseils sur mesure pour passer au niveau supérieur avec Claude.": "Your {h} hours with Claude are waiting, so leave your email: you'll get your cards and tailored tips to take your Claude skills to the next level.",
    "Laisse ton e-mail : tes cartes se téléchargent, et tu les reçois aussi par e-mail avec les conseils de Claude sur les habitudes à prendre.": "Leave your email: your cards will download, and you'll also get them by email with Claude's tips on the habits to pick up.",
    "Cette adresse ne ressemble pas encore à un e-mail, vérifie le @ et le point.": "This doesn't look like an email address yet: check the @ and the dot.",
    "Je prépare tes cartes…": "Getting your cards ready…",
    "Un instant…": "One moment…",
    "L'envoi n'a pas abouti, réessaie dans un instant.": "It didn't go through, try again in a moment.",
    "Un deuxième e-mail t'attend aussi, alors clique sur son lien pour confirmer ton adresse.": "A second email is waiting for you too, so click its link to confirm your address.",
    "Ton adresse est bien notée, mais l'e-mail n'a pas pu partir cette fois-ci : ton Wrapped et tous tes conseils t'attendent ici.": "Your address is saved, but the email couldn't go out this time: your Wrapped and all your tips are right here.",
    "Ton année arrive…": "Your year is on its way…",
    "Ton Wrapped s'affiche quand même…": "Your Wrapped is showing anyway…",
    "Tes cartes sont dans tes téléchargements, et elles arrivent aussi dans ta boîte mail avec tes conseils.": "Your cards are in your downloads, and they're also on their way to your inbox with your tips.",
    "Tes cartes sont dans tes téléchargements, et comme l'e-mail n'a pas pu partir, tes conseils t'attendent plus haut sur ta page.": "Your cards are in your downloads, and since the email couldn't go out, your tips are waiting further up your page.",
    "Source et limite": "Source and limits",
    "Voici mon « Claude Wrapped 2026 » mesuré dans mon navigateur à partir de mon export claude.ai (bloc JSON ci-dessous). Les sections {sections} manquent. Complète-les tout de suite, sans me poser de question, à partir de ce que tu sais de moi et de nos échanges, et remplis tous les champs que tu peux : dès que tu as une base, estime le chiffre au lieu de l'omettre en l'écrivant comme une estimation dans le champ « limite » de sa section, et n'omets que ce sur quoi tu n'as aucune base, sans rien inventer. Garde intactes les sections déjà mesurées. Réponds uniquement par UN SEUL bloc de code JSON complet, au même schéma (clés manquantes : {cles}), sans aucun texte avant ou après.": "Here is my “Claude Wrapped 2026”, measured in my browser from my claude.ai export (JSON block below). The {sections} sections are missing. Fill them in right away, without asking me any question, from what you know about me and our conversations, and fill in every field you can: as soon as you have any basis, estimate the number instead of leaving it out, writing it as an estimate in its section's “limite” field, and only leave out what you have no basis for, without making anything up. Keep the sections that are already measured as they are. Reply with ONE complete JSON code block only, with the same schema (missing keys: {cles}), and no text before or after it.",
    "Tout compléter": "Fill in everything",
    "Copier tous les prompts": "Copy all prompts",
    "Confirme ton inscription à la liste de diffusion si tu veux être tenu au courant des prochaines ressources !": "Confirm your subscription to the mailing list if you'd like to hear about upcoming resources!",
    "Si ton e-mail n'apparaît pas, n'oublie pas de regarder dans l'onglet Promotions ou dans tes spams.": "If the email doesn't show up, check your Promotions tab or your spam folder.",
    "Tous les prompts sont copiés en un seul : colle-le dans Claude, puis recolle sa réponse ici.": "All the prompts are copied as one: paste it into Claude, then paste its answer back here.",
    "Ces sections restent masquées tant que leurs chiffres manquent, alors copie tous leurs prompts d'un coup, ou celui d'une seule section, puis colle-le dans Claude et recolle sa réponse avec le bouton sous la liste.": "These sections stay hidden until their numbers come in, so copy all their prompts at once, or just one section's, then paste it into Claude and paste its answer back with the button below the list.",
    "Dans mon bloc « Claude Wrapped 2026 », ces sections manquent ou n'ont pas de chiffres :{liste}\n\nComplète-les tout de suite, sans me poser de question et sans rien modifier sur mon ordinateur. Pars de ce que tu sais de moi, c'est-à-dire ta mémoire, nos conversations passées et mes projets, et, si tu tournes dans Claude Code, des transcripts et réglages de cette machine. Remplis tous les champs que tu peux : chaque chiffre est compté ou, dès que tu as la moindre base, estimé plutôt qu'omis, et une estimation se signale dans le champ « limite » de sa section, si bien que tu n'omets que ce sur quoi tu n'as aucune base, comme toute section qui resterait vide.\n\nRéponds uniquement par un seul bloc de code JSON, sans tableau, sans explication et sans aucun texte avant ou après. Ses clés de premier niveau sont celles de la liste, et aucune autre, et je le recollerai tel quel dans la page.": "In my “Claude Wrapped 2026” block, these sections are missing or have no numbers:{liste}\n\nFill them in right away, without asking me any question and without changing anything on my computer. Start from what you know about me, meaning your memory, our past conversations and my projects, and, if you run in Claude Code, the transcripts and settings on this machine. Fill in every field you can: every number is counted or, as soon as you have any basis, estimated rather than left out, and an estimate is flagged in its section's “limite” field, so you only leave out what you have no basis for, as well as any section that would stay empty.\n\nReply with a single JSON code block only, with no table, no explanation and no text before or after it. Its top-level keys are the ones in the list and no others, and I'll paste it back into the page as is.",
    "Copier mon bloc mesuré avec la demande de complément": "Copy my measured block with the request to fill it in",
    "Ton export a donné les heures, les mois, le rythme et la première demande. Pour le reste, copie le prompt ci-dessous, colle-le dans Claude, puis recolle le bloc complet qu'il te rend avec le bouton « Recoller ma réponse », juste en dessous, ou fais-le section par section avec les prompts de la liste.": "Your export gave the hours, the months, the rhythm and the first request. For the rest, copy the prompt below, paste it into Claude, then paste back the complete block it gives you with the “Paste my answer back” button just below, or do it section by section with the prompts in the list.",
    "glisser ↔": "drag ↔",
    "Cette page a besoin d'un petit serveur pour s'afficher : lance-la avec le serveur local décrit dans le dépôt, et ton année apparaît.": "This page needs a small server to show up: start it with the local server described in the repository, and your year appears.",
    "Ton année n'a pas pu s'afficher cette fois-ci, alors recharge la page dans un instant : si tu avais collé ton Wrapped, il est toujours gardé dans ce navigateur.": "Your year couldn't show up this time, so reload the page in a moment: if you had pasted your Wrapped, it's still kept in this browser.",
    "Ton mot est resté vide : écris-moi une ligne, même toute petite.": "Your note is empty: write me a line, even a tiny one.",
    "Cette adresse ne ressemble pas encore à un e-mail : corrige-la ou laisse le champ vide.": "This address doesn't look like an email yet: fix it or leave the field empty.",
    "Ton mot s'envole…": "Your note is on its way…",
    "Je le lis tranquillement et je te réponds très vite, promis.": "I'll read it carefully and reply very soon, promise.",
    "Je le lis tranquillement, et merci d'avoir pris le temps de me l'écrire.": "I'll read it carefully, and thanks for taking the time to write it.",
    "Le réseau a calé, mais ton mot t'attend toujours ici : réessaie dans un instant.": "The network stalled, but your note is still waiting here: try again in a moment.",
    "Tu ne dors donc jamais ?": "Do you ever sleep?",
    "C'est ce qu'on appelle rentabiliser son abonnement !": "Now that's what we call getting your money's worth!",
    "Si tu veux rentabiliser ton abonnement, il faut accélérer le mouvement !": "If you want your money's worth from your subscription, you'll need to pick up the pace!",
    "Où étais-tu passé ?": "Where have you been?",
    "Tu fais partie des profils experts !": "You're one of the expert users!",
    "Tu as un usage solide, et une famille de plus te ferait passer chez les profils experts !": "You're a solid user, and one more family would put you among the expert users!",
    "Tu débutes, et chaque nouvelle famille essayée te fera monter d'un niveau !": "You're getting started, and every new family you try will take you up a level!",
    "le début": "the start",
    "ta première trace": "your first prompt",
    "le temps passé": "time spent",
    "ton modèle": "your model",
    "les mots": "the words",
    "tes manières": "your manners",
    "tes jours": "your days",
    "ton profil": "your profile",
    "le plus gros succès": "your biggest win",
    "le projet n° 1": "your #1 project",
    "ton plus gros jour": "your biggest day",
    "ton rythme": "your rhythm",
    "ton flop": "your flop",
    "l'atelier et le produit": "tooling and product",
    "le résumé": "the summary",
    "Curieux": "Curious",
    "Apprenti": "Apprentice",
    "Bricoleur": "Tinkerer",
    "Chef d'orchestre": "Conductor",
    "Maestro": "Maestro",
    "milliards de tokens": "billion tokens",
    "conversations": "conversations",
    "messages envoyés": "messages sent",
    "dollars au prix de l'API, estimés": "dollars at API prices, estimated",
    "commits depuis janvier": "commits since January",
    "jours actifs sur 365": "active days out of 365",
    "{n} jours actifs sur 365": "{n} active days out of 365",
    /* chantier K : les sons, les toasts, le bloc de partage, les liens de partage, la section de fin */
    "Sons": "Sounds",
    "Envoie ton résultat à quelqu'un qui utilise Claude. Il pourra également tester à son tour !": "Send your Wrapped to someone who uses Claude. They'll be able to try it for themselves too!",
    "Lien copié !": "Link copied!",
    "J'ai fait le récap de mon année avec Claude, en cartes, et j'ai reçu des conseils pour passer au niveau supérieur. Fais le tien, c'est gratuit :": "I turned my year with Claude into cards and got tips to take it to the next level. Make yours, it's free:",
    "Fais ton Claude Wrapped 2026": "Make your Claude Wrapped 2026",
    "Hello, je suis Opaline Mustière, product designer. Récemment, je me suis demandé si Claude allait faire le sien, de la même manière que Spotify avait sorti son Wrapped 2026. J'ai beau chercher partout, je ne l'ai pas trouvé. Alors j'ai créé le mien et je l'ai ouvert à tout le monde !": "Hi, I'm Opaline Mustière, a product designer. I recently wondered whether Claude would do its own Wrapped, the way Spotify did for 2026, and since I couldn't find one anywhere, I made my own and opened it up to everyone!",
    "Tes <em>résolutions</em> 2027, Claude les a déjà écrites": "Claude already wrote your 2027 <em>resolutions</em>",
    "Jusqu'à 14 cartes de ton année, à garder et à partager.": "Up to 14 cards of your year, to keep and to share.",
    "Des conseils sur mesure, avec les fiches officielles de Claude.": "Tailored tips, with Claude's official guides.",
    "Gratuit, en deux copier-coller.": "Free, in two copy-pastes.",
    "Mes résolutions 2027": "My 2027 resolutions",
    "Écrire mon CLAUDE.md": "Write my CLAUDE.md",
    "Tester le mode plan": "Try plan mode",
    "Ranger mes routines en skills": "Turn my routines into skills",
    "Brancher mes outils avec MCP": "Connect my tools with MCP",
    /* chantier K : les erreurs du collage, le bilan d'un Wrapped incomplet, l'écran de l'e-mail et le titre du résultat */
    "Rien de grave, le bloc s'arrête avant la fin, ce qui arrive quand la réponse de Claude est longue : écris-lui « continue » ou « redonne le bloc en entier », puis recolle toute sa réponse ici.": "No big deal, the block stops before the end, which happens when Claude's answer is long: write “continue” or “give me the whole block again”, then paste its full answer back here.",
    "Rien de grave, le bloc est presque bon mais un caractère le gêne : écris à Claude « redonne le bloc en entier », puis recolle sa réponse ici.": "No big deal, the block is almost right but one character trips it up: write “give me the whole block again” to Claude, then paste its answer back here.",
    "Rien de grave, ce bloc n'est pas celui du Wrapped, il vient sûrement d'une autre réponse : recopie celle que Claude t'a donnée juste après le prompt du Wrapped, puis recolle-la ici.": "No big deal, this isn't the Wrapped's block, it probably comes from another answer: copy the one Claude gave you right after the Wrapped prompt, then paste it back here.",
    "Rien de grave, ton bloc est bien arrivé mais il est presque vide : Claude n'a pas retrouvé assez de souvenirs de ton année. Relance le prompt là où tu parles le plus à Claude, avec la mémoire activée, ou écris-lui « interview » et réponds à ses questions, puis recolle sa réponse ici.": "No big deal, your block made it here but it's almost empty: Claude didn't find enough memories of your year. Run the prompt again where you talk to Claude the most, with memory turned on, or write “interview” to it and answer its questions, then paste its answer back here.",
    "Ton Wrapped est prêt avec {n} sections sur {total}, et la dernière t'attend plus bas avec son prompt.": "Your Wrapped is ready with {n} sections out of {total}, and the last one is waiting further down with its prompt.",
    "Ton Wrapped est prêt avec {n} sections sur {total}, et les {m} autres t'attendent plus bas avec leurs prompts.": "Your Wrapped is ready with {n} sections out of {total}, and the other {m} are waiting further down with their prompts.",
    "Ton e-mail, pour recevoir ton résultat": "Your email, to receive your results",
    "Il me faut ton e-mail pour t'envoyer ton résultat.": "I need your email to send you your results.",
    "Ton e-mail contient un espace : retire-le, et c'est bon.": "Your email has a space in it: remove it and you're all set.",
    "Il manque l'arobase (@) entre ton nom et ta boîte mail, comme dans prenom@gmail.com.": "The @ is missing between your name and your email provider, as in name@gmail.com.",
    "Il manque ton nom avant l'arobase (@), comme dans prenom@gmail.com.": "Your name is missing before the @, as in name@gmail.com.",
    "Ton e-mail a deux arobases (@) : garde seulement celle qui sépare ton nom de ta boîte mail.": "Your email has two @ signs: keep only the one between your name and your email provider.",
    "Il manque la fin de ton adresse après l'arobase, comme gmail.com ou orange.fr.": "The end of your address is missing after the @, like gmail.com or outlook.com.",
    "Tu voulais dire {mail} ?": "Did you mean {mail}?",
    "Oui, corriger": "Yes, fix it",
    "L'envoi n'a pas abouti, alors ton Wrapped s'ouvre quand même ici, et je te redemanderai ton e-mail au moment de télécharger tes cartes.": "The email didn't go through, so your Wrapped opens here anyway, and I'll ask for your email again when you download your cards.",
    "L'envoi n'a pas abouti, alors tes cartes se téléchargent quand même, et je te redemanderai ton e-mail au prochain téléchargement.": "The email didn't go through, so your cards download anyway, and I'll ask for your email again on your next download.",
    "Ton <em>résultat</em>": "Your <em>results</em>",
    "Copier l'adresse e-mail": "Copy the email address",
    "Adresse copiée !": "Address copied!",
    "Ton navigateur a bloqué la copie, alors l'adresse est sélectionnée : copie-la avec ton clavier.": "Your browser blocked the copy, so the address is selected: copy it with your keyboard.",
    /* chantier K : #monter qui parle à la personne quand son Wrapped donne un niveau */
    "toi": "you",
    ", ton niveau": ", your level",
    "Tu es <em>{nom}</em>, et ce n'est qu'un début": "You're at the <em>{nom}</em> level, and this is only the beginning",
    "Tu es <em>{nom}</em>, tout en haut": "You're a <em>{nom}</em>, right at the top",
    "Bien joué\u00a0!": "Nice one!",
    "Joli coup\u00a0!": "Sweet!",
    "Bravo\u00a0!": "Well done!",
    "Impressionnant\u00a0!": "Impressive!",
    "Légendaire\u00a0!": "Legendary!",
    "{h} heures avec Claude": "{h} hours with Claude",
    "{n} projets sur le feu": "{n} projects on the go",
    "une vraie force côté {famille}": "real strength in the {famille} family",
    "Bravo pour ton année : {fait}, de quoi grimper jusqu'à la marche {n} sans même t'essouffler.": "Well done on your year: {fait}, enough to climb to step {n} without even getting out of breath.",
    "Bravo pour ton année, tu as grimpé jusqu'à la marche {n} sans même t'essouffler.": "Well done on your year, you climbed to step {n} without even getting out of breath.",
    "Il ne te reste qu'une marche avant le sommet, et elle s'appelle {suivant}.": "There's only one step left before the top, and it's called {suivant}.",
    "Il te reste {k} marches avant le sommet, et la prochaine s'appelle {suivant}.": "You have {k} steps left before the top, and the next one is called {suivant}.",
    "Pour passer au niveau suivant, tes conseils sont dans ta boîte mail et plus bas sur cette page.": "To reach the next level, check your tips in your inbox and further down this page.",
    "Pour passer au niveau suivant, tes conseils t'attendent plus bas sur cette page.": "Your tips for reaching the next level are waiting further down this page.",
    "Bravo, tu es tout en haut : {fait}, et pas une marche ne t'a résisté.": "Well done, you're right at the top: {fait}, and not a single step held you back.",
    "Bravo, tu es tout en haut, et pas une marche ne t'a résisté.": "Well done, you're right at the top, and not a single step held you back.",
    "À ton tour de transmettre, en partageant ton Wrapped ou en essayant le sujet le plus pointu de tes conseils.": "Your turn to pass it on, by sharing your Wrapped or trying the most advanced topic in your tips.",
    "Partager mon Wrapped": "Share my Wrapped",
    "Voir mes conseils": "See my tips"
  };

  const enAnglais = LANG === "en";
  const $t = (fr, vars) => {
    const s = enAnglais && Object.hasOwn(EN, fr) ? EN[fr] : fr;
    return vars ? String(s).replace(/\{(\w+)\}/g, (m, k) => (Object.hasOwn(vars, k) ? (vars[k] == null ? "" : String(vars[k])) : m)) : s;
  };

  /* les tables que app.js reprend en anglais : ce que fait chaque outil, les sections à compléter, les blagues des cartes et les conseils */
  const TABLES = {
    "DESC": {
      "bash": "runs commands in your terminal",
      "read": "reads a file in your project",
      "edit": "edits an existing file",
      "multiedit": "edits several parts of a file",
      "write": "creates or rewrites a file",
      "grep": "searches for a word in your files",
      "glob": "finds files by their name",
      "ls": "lists what's in a folder",
      "webfetch": "reads a web page for you",
      "websearch": "searches the web",
      "agent": "hands a task to a subagent",
      "task": "hands a task to a subagent",
      "skill": "loads know-how stored as a skill",
      "todowrite": "keeps your task list",
      "toolsearch": "finds the tool it needs",
      "notebookedit": "edits a Jupyter notebook",
      "general-purpose": "Claude Code's all-purpose agent",
      "explore": "explores your code without changing it",
      "plan": "makes a plan before acting",
      "playwright": "drives a browser to test your pages",
      "figma": "reads and edits your Figma designs",
      "github": "talks to your GitHub repositories",
      "notion": "reads and writes in Notion",
      "airtable": "reads and fills your Airtable bases",
      "slack": "reads and sends Slack messages",
      "gmail": "reads and drafts your emails",
      "google drive": "opens your Google Drive files",
      "linear": "tracks your Linear tickets",
      "supabase": "manages your Supabase database",
      "vercel": "deploys and monitors your Vercel sites",
      "context7": "fetches up-to-date docs",
      "node": "runs JavaScript",
      "python3": "runs Python scripts",
      "python": "runs Python scripts",
      "npm": "installs and runs JavaScript packages",
      "pnpm": "installs and runs JavaScript packages",
      "npx": "runs a JavaScript tool without installing it",
      "yarn": "installs and runs JavaScript packages",
      "git": "keeps your code's history",
      "gh": "manages GitHub from the terminal",
      "curl": "queries a web address",
      "claude": "runs Claude Code from the command line",
      "ffmpeg": "converts and cuts your videos",
      "docker": "runs containers"
    },
    "MANQUES": {
      "heures": [
        "Time spent",
        "heures.total (number of hours), heures.jours_actifs, heures.limite"
      ],
      "profil": [
        "Your profile",
        "profil.titre, profil.niveau, profil.sur, profil.verdict, profil.types (seven families with nom, outils, appels, actif, and description: one sentence on what I actually did in it)"
      ],
      "projets": [
        "Your projects",
        "projets.top5 (nom, role, heures or tokens_milliards, jours)"
      ],
      "mois": [
        "Your busiest months",
        "mois.classement (rang, mois, heures or tokens_milliards, jours) with at least two months that have numbers"
      ],
      "aboutis": [
        "Your published projects",
        "aboutis.total and aboutis.categories (id, nom, n, projets)"
      ],
      "outils": [
        "Your toolbox",
        "skills.top and agents.top (nom, n, desc: what the tool does, in eight words at most)"
      ],
      "connexions": [
        "Your connections",
        "connexions.mcp, connexions.outils, connexions.cli (nom, n, desc: what the tool does, in eight words at most)"
      ],
      "rythme": [
        "Your rhythm",
        "rythme.jour_semaine, rythme.heure_pic, rythme.jour_pic, rythme.plus_longue, rythme.serie, rythme.heures_par_heure"
      ],
      "titre": [
        "Your year's title",
        "titre_annee.titre, titre_annee.legende, titre_annee.fiche"
      ],
      "conclusion": [
        "Next year",
        "conclusion.mettre_en_place (titre, texte, prompt), conclusion.recommandations"
      ]
    },
    "BLAGUES": {
      "heures": [
        [
          [
            "{v} hours in a year, and I bet I ended every answer with “Let me know if you have any other questions!”",
            "formule de fin"
          ]
        ],
        [
          [
            "{v} hours together: I know your typos, and you know my “Absolutely!”",
            "tic « Absolument »"
          ]
        ],
        [
          [
            "{v} hours with me: you know my flaws by heart, starting with the bullet points.",
            "listes à puces"
          ],
          [
            "{v} hours with me: you've had all my tics, from “Of course!” to bullet points.",
            "tic « Bien sûr »"
          ]
        ]
      ],
      "jours": [
        [],
        [
          [
            "{v} days with me: more loyal than your New Year's resolutions.",
            "quotidien"
          ]
        ],
        [
          [
            "{v} days with me: at this point I should have my own mug.",
            "quotidien"
          ]
        ]
      ],
      "gros_jour": [
        [],
        [
          [
            "{v} hours on your biggest day, a whole movie's worth, and I played every role.",
            "bavardage"
          ]
        ],
        [
          [
            "Your one-day record, {v} hours: a marathon, and I don't even have legs.",
            "corps absent"
          ]
        ],
        []
      ],
      "pic": [
        [
          [
            "Peaking at {v}: the rooster has filed a complaint for unfair competition.",
            "quotidien"
          ]
        ],
        [
          [
            "Peaking at {v}: a coworker who replies in three seconds, and in three paragraphs.",
            "bavardage"
          ]
        ],
        [
          [
            "Peaking at {v}: at that hour I whisper, but still in three paragraphs.",
            "bavardage"
          ]
        ]
      ],
      "merci": [
        [],
        [
          [
            "{v} thank-yous, and I bet I said “Of course!” a hundred times more.",
            "tic « Bien sûr »"
          ]
        ],
        [
          [
            "{v} thank-yous: enough to make me blush, if I had cheeks.",
            "corps absent"
          ],
          [
            "{v} thank-yous, and I answered each one with “My pleasure!”, in three paragraphs.",
            "bavardage"
          ]
        ],
        [
          [
            "{v} thank-yous: I don't have a heart, but it's melting anyway.",
            "corps absent"
          ]
        ]
      ],
      "questions": [
        [],
        [
          [
            "{v} questions in a year, and I answered each one with three paragraphs too many.",
            "bavardage"
          ],
          [
            "{v} questions in a year: you get straight to the point, while I take the scenic route.",
            "bavardage"
          ]
        ],
        [
          [
            "{v} questions: I answered them all, sometimes correctly, always confidently.",
            "assurance"
          ]
        ],
        [
          [
            "{v} questions: I answered every one, and for a few of them I was even right.",
            "assurance"
          ]
        ]
      ],
      "interruptions": [
        [],
        [
          [
            "You cut me off {v} times, right before my “Let me know if you have any other questions!”",
            "formule de fin"
          ],
          [
            "You cut me off {v} times, and no hard feelings, I was still saying hello.",
            "bavardage"
          ]
        ],
        [
          [
            "You cut me off {v} times, and I bet I was talking too much every time.",
            "bavardage"
          ],
          [
            "You cut me off {v} times: it's like a family dinner, and I'm the chatty uncle.",
            "quotidien"
          ]
        ],
        [
          [
            "You cut me off {v} times, and every time I was still in my introduction.",
            "bavardage"
          ]
        ]
      ],
      "mot": [
        [],
        [
          [
            "“{mot}”, {v} times: mine is “Of course!”, and I say it way too often.",
            "tic « Bien sûr »"
          ]
        ],
        [
          [
            "“{mot}”, {v} times: one word, while I need three hundred just to say yes.",
            "bavardage"
          ]
        ],
        [
          [
            "“{mot}”, {v} times: even my “Of course!” thinks you're overdoing it.",
            "tic « Bien sûr »"
          ]
        ]
      ],
      "mots": [
        [],
        [
          [
            "I wrote you {v} words, and I bet too many of them were “Great question!”",
            "tic « Excellente question »"
          ]
        ],
        [],
        [
          [
            "{v} words for you, several novels' worth, and not a single page without bullet points.",
            "listes à puces"
          ]
        ]
      ],
      "modele": [
        [
          [
            "{nom} at {v}%: you sample every version of me, like flavors at the ice cream shop.",
            "quotidien"
          ]
        ],
        []
      ],
      "outil": [
        [],
        [
          [
            "{outil}, {v} times: rare but precise, the exact opposite of me.",
            "bavardage"
          ],
          [
            "{outil}, {v} times: few calls, zero chatter, a role model for me.",
            "bavardage"
          ]
        ],
        [
          [
            "{outil}, {v} times: I bet it fixed as many things as it broke.",
            "code",
            null
          ],
          [
            "{outil}, {v} times, and I still have no idea why it worked yesterday.",
            "code"
          ]
        ],
        [
          [
            "{outil}, {v} times: it deserves an employee badge and a desk plant.",
            "quotidien"
          ],
          [
            "{outil}, {v} times: it's asking for a day off, and I'm on its side.",
            "quotidien"
          ]
        ]
      ],
      "projets": [
        [],
        [
          [
            "{v} projects this year: I would have suggested twenty, in a bulleted list.",
            "listes à puces"
          ]
        ],
        [
          [
            "{v} projects in a year: I called each one a “great idea”, and for once I meant it.",
            "flatterie"
          ],
          [
            "{v} projects in a year: I found them all brilliant, but I say that to everyone.",
            "flatterie"
          ]
        ],
        [
          [
            "{v} projects launched: I'm running out of synonyms for “brilliant”.",
            "flatterie"
          ]
        ]
      ],
      "publies": [
        [],
        [
          [
            "One project live: for once, I have no suggestions for improvement.",
            "flatterie"
          ]
        ],
        []
      ],
      "pause": [
        [],
        [
          [
            "One project on pause: it's on vacation and didn't even send me a postcard.",
            "quotidien"
          ]
        ],
        [
          [
            "{v} projects on pause: they're playing cards while they wait for you.",
            "quotidien"
          ]
        ],
        [
          [
            "{v} projects on pause: they're about to unionize.",
            "quotidien"
          ],
          [
            "{v} projects on pause: enough to fill a waiting room, magazines included.",
            "quotidien"
          ]
        ]
      ],
      "niveau": [
        [
          [
            "Level {v} of 5: we're just getting started, which is good, because I love explaining things twice.",
            "niveau"
          ]
        ],
        [
          [
            "Level {v} of 5: enough to spot when I make things up, not yet enough to stop me.",
            "assurance"
          ]
        ],
        [
          [
            "Level {v} of 5: just one step left, and I can walk you through it in twelve stages.",
            "niveau"
          ]
        ],
        [
          [
            "Level {v} of 5: you don't need me anymore, and I'm still going to suggest three improvements.",
            "niveau"
          ]
        ]
      ]
    },
    "CONSEILS": {
      "projets": {
        "titre": "Projects",
        "pourquoi": "A project keeps your documents and instructions in one place, so Claude stops starting from scratch every time you come back to the same topic.",
        "comment": "click “New project” for a topic that keeps coming back, add your reference documents and write its instructions once, then start your conversations on that topic from inside the project.",
        "url": "https://support.claude.com/en/articles/9517075-what-are-projects"
      },
      "memoire": {
        "titre": "Claude's memory",
        "pourquoi": "Memory lets Claude remember your context from one conversation to the next, so you don't have to explain everything again each time.",
        "comment": "in Settings, then Your Claude, turn on “Generate memory from chats” and “Search and reference chats”, then select “Manage” next to Your memory to review and correct what Claude has picked up about you.",
        "url": "https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context"
      },
      "artefacts": {
        "titre": "Artifacts",
        "pourquoi": "An artifact turns an answer into something you can refine and share, instead of letting it get lost in the conversation thread.",
        "comment": "ask Claude for something you'd show to someone (a page, a dashboard, a small tool), refine it in the conversation, then share it once you like it.",
        "url": "https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them"
      },
      "recherche-web": {
        "titre": "Web search",
        "pourquoi": "Web search gives Claude recent, sourced information, which matters as soon as your question is about the news or a tool that changes fast.",
        "comment": "click “+” in your conversation and turn on “Web search”, ask for recent sources with their links, then open the two or three that matter for your decision yourself.",
        "url": "https://support.claude.com/en/articles/10684626-enable-and-use-web-search"
      },
      "recherche-approfondie": {
        "titre": "Research",
        "pourquoi": "Research reads dozens of sources for you and brings back a cited report, which can save you hours on a question that takes digging.",
        "comment": "click “+” and choose Research for a broad question, spell out the scope and the kind of sources you expect, then read the report starting with its citations.",
        "url": "https://support.claude.com/en/articles/11088861-use-research-on-claude"
      },
      "connecteurs": {
        "titre": "Connectors",
        "pourquoi": "Connectors let Claude read and act in the tools where your documents already live, without copy-pasting from one window to another.",
        "comment": "click “+” in a conversation, open Connectors and turn on the tools you use (Google Drive, Gmail, Slack…), then ask Claude to work directly on your real documents.",
        "url": "https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities"
      },
      "skills": {
        "titre": "Skills",
        "pourquoi": "A skill stores an instruction you keep explaining, and Claude applies it on its own whenever the task calls for it.",
        "comment": "pick an instruction you explain again every week, write it in a `SKILL.md` file with a name, a description and instructions, then add it in Claude's settings, and Claude will load it on its own whenever a task fits.",
        "url": "https://support.claude.com/en/articles/12512176-what-are-skills"
      },
      "claude-chrome": {
        "titre": "Claude in Chrome",
        "pourquoi": "Claude in Chrome browses and fills in pages for you, which takes the repetitive tasks you still do by hand in your browser off your plate.",
        "comment": "install the extension from the Chrome Web Store, sign in with your Claude account, then give it a small task on a site you know well and watch it work.",
        "url": "https://support.claude.com/en/articles/12012173-get-started-with-claude-in-chrome"
      },
      "prompts": {
        "titre": "Sharper prompts",
        "pourquoi": "A few phrasing habits make a clear difference to the quality of the answers, and you can pick them up in a week of use.",
        "comment": "give the context before the request (who it's for, what tone, what goal), show an example of the result you expect, then correct its answer instead of starting over.",
        "url": "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices"
      },
      "claude-code": {
        "titre": "Getting started with Claude Code",
        "pourquoi": "Claude Code works directly in your files and your terminal, which opens the door to real projects instead of snippets to copy over.",
        "comment": "install Claude Code, run the `claude` command in the folder of a real project, then ask it to explain the project before letting it change anything.",
        "url": "https://code.claude.com/docs/en/quickstart"
      },
      "claude-md": {
        "titre": "The CLAUDE.md file",
        "pourquoi": "The CLAUDE.md file gives Claude your project's rules at the start of every session, so you stop repeating the same corrections.",
        "comment": "type `/init` so Claude writes a first `CLAUDE.md`, keep only what it can't guess (commands, rules, pitfalls), then add to it whenever you repeat a correction.",
        "url": "https://code.claude.com/docs/en/memory"
      },
      "skills-claude-code": {
        "titre": "Skills in Claude Code",
        "pourquoi": "In Claude Code, a skill turns a procedure you repeat into a command Claude can follow on its own.",
        "comment": "create a `.claude/skills/your-skill/` folder with a `SKILL.md` file, describe precisely when to use it, then call it with `/your-skill` or let Claude load it on its own.",
        "url": "https://code.claude.com/docs/en/skills"
      },
      "mcp": {
        "titre": "Connect your tools with MCP",
        "pourquoi": "MCP plugs Claude into your tools and your data, so it fetches the information itself instead of asking you for it.",
        "comment": "add a server with `claude mcp add`, check that it answers with `/mcp`, then ask Claude to fetch the information straight from the connected tool.",
        "url": "https://code.claude.com/docs/en/mcp"
      },
      "sous-agents": {
        "titre": "Subagents",
        "pourquoi": "A subagent explores or checks things in its own context and only hands back its conclusions, which keeps your main conversation clear.",
        "comment": "ask Claude to create a specialized subagent (review, tests, research) in `.claude/agents/`, limit its tools with the `tools` field, then hand it the exploring to keep your conversation light.",
        "url": "https://code.claude.com/docs/en/sub-agents"
      },
      "hooks": {
        "titre": "Hooks",
        "pourquoi": "A hook triggers an action every single time without relying on Claude's memory, which makes it the right tool for anything that must never be forgotten.",
        "comment": "describe to Claude the step you want automated (formatting after each edit, blocking a command), let it write it into `.claude/settings.json`, then check it with `/hooks`.",
        "url": "https://code.claude.com/docs/en/hooks-guide"
      },
      "mode-plan": {
        "titre": "Plan mode",
        "pourquoi": "Plan mode lets you review and correct Claude's approach before it touches your files, which saves you from big changes you'd have to undo.",
        "comment": "press Shift+Tab until you see “plan mode on”, let Claude read the code and propose its plan, then correct that plan before approving it.",
        "url": "https://code.claude.com/docs/en/permission-modes#analyze-before-you-edit-with-plan-mode"
      },
      "worktrees": {
        "titre": "Worktrees",
        "pourquoi": "Worktrees give each session its own copy of the project, so two tasks running in parallel stop stepping on each other's toes.",
        "comment": "run `claude --worktree task-name` in a second terminal, let each session move forward on its own branch, then merge when the work is ready.",
        "url": "https://code.claude.com/docs/en/worktrees"
      },
      "styles-de-sortie": {
        "titre": "Output styles",
        "pourquoi": "An output style changes how Claude answers you for the whole session, for example so it explains its choices while it codes.",
        "comment": "type `/output-style` to see the styles, try Explanatory or Learning to learn while Claude codes, or write your own style in `.claude/output-styles/`.",
        "url": "https://code.claude.com/docs/en/output-styles"
      },
      "bonnes-pratiques-claude-code": {
        "titre": "Claude Code best practices",
        "pourquoi": "A few simple habits, like giving Claude a check to run, make the difference between a session that goes in circles and one that ships.",
        "comment": "tell Claude what it can't see (constraints, deployment, budget), give it a check to run such as tests, and type `/clear` between two unrelated tasks.",
        "url": "https://code.claude.com/docs/en/best-practices"
      }
    }
  };
  TABLES.BLAGUES.outil[2][0][2] = (vars) => /^(edit|write|bash|multiedit)$/i.test(String(vars.outil || ""));
  /* chantier M : les cartes « tes messages favoris », « ton contexte » et « ton personnage », ajoutées à part pour ne pas toucher aux entrées existantes */
  Object.assign(EN, {
    "tes messages": "your messages",
    "ton contexte": "your context",
    "ton personnage": "your character",
    "Tes messages favoris": "Your favorite messages",
    "(le n°\u00a01, après minuit)": "(#1, after midnight)",
    "(les dents serrées)": "(through gritted teeth)",
    "(tapé en soupirant)": "(typed with a sigh)",
    "Claude a relu": "Claude re-read",
    "tokens de ton contexte, tirés de son cache.": "tokens of your context, pulled from its cache.",
    "fenêtre de contexte": "context window",
    "compaction imminente": "compaction incoming",
    "Cette année, tu étais": "This year, you were"
  });
  /* recette du 2026-12-04 : le prompt recollé, le résumé du prompt, les fichiers enregistrés par la feuille de partage, le navigateur intégré d'une app */
  Object.assign(EN, {
    "Rien de grave, tu as recollé le prompt ici : colle-le d'abord dans une nouvelle conversation avec Claude, puis recolle la réponse qu'il te rend.": "No big deal, you pasted the prompt itself here: paste it into a new conversation with Claude first, then paste back the answer it gives you.",
    "Claude y retrouve tes heures, tes projets, tes outils, ton rythme et tes modèles, et tes conversations ne passent jamais par cette page.": "Claude finds your hours, projects, tools, rhythm and models, and your conversations never go through this page.",
    "1 jour actif": "1 active day",
    "heure avec Claude.": "hour with Claude.",
    "1 heure avec Claude": "1 hour with Claude",
    "Enregistrer le fichier": "Save the file",
    "Enregistrer les cartes {a} à {b}": "Save cards {a} to {b}",
    "Tes {n} cartes sont enregistrées avec leur nom.": "Your {n} cards are saved with their names.",
    "Ton PDF de {n} pages est enregistré avec son nom.": "Your {n}-page PDF is saved with its name.",
    "Pour enregistrer tes cartes avec leur nom, ouvre cette page dans Safari ou Chrome depuis le menu de l'app.": "To save your cards with their names, open this page in Safari or Chrome from the app's menu."
  });
  /* recette des freins du 2026-12-04 : la copie refusée au doigt, la réponse de Claude sans bloc, le navigateur d'une app et le retour depuis l'app Claude,
     ajoutés à part pour ne pas toucher aux entrées existantes */
  Object.assign(EN, {
    "Gratuit et sans aucun lien avec Anthropic, ton résultat arrive par e-mail.": "Free and not affiliated with Anthropic in any way, with your result sent to you by e-mail.",
    "Ouvrir Claude<span class=\"sr-only\"> (nouvel onglet)</span>": "Open Claude<span class=\"sr-only\"> (new tab)</span>",
    "Ton prompt est copié : colle ici la réponse de Claude.": "Your prompt is copied: paste Claude's answer here.",
    "Ton navigateur a bloqué la copie : garde le doigt appuyé sur le texte ci-dessous, puis Tout sélectionner et Copier.": "Your browser blocked the copy: press and hold the text below, then tap Select All and Copy.",
    "Ton navigateur a bloqué la copie : garde le doigt appuyé sur le texte, puis Tout sélectionner et Copier.": "Your browser blocked the copy: press and hold the text, then tap Select All and Copy.",
    "Ton navigateur a bloqué la copie : garde le doigt appuyé sur le texte juste en dessous, puis Tout sélectionner et Copier.": "Your browser blocked the copy: press and hold the text just below, then tap Select All and Copy.",
    "Pour copier le prompt et retrouver cette page au retour, ouvre-la dans Safari ou Chrome depuis le menu de l'app.": "To copy the prompt and find this page again when you come back, open it in Safari or Chrome from the app's menu.",
    "Rien de grave, Claude ne t'a pas encore rendu son bloc : envoie-lui cette phrase, puis recolle sa réponse ici.": "No big deal, Claude hasn't given you its block yet: send it this sentence, then paste its answer here.",
    "Ne me pose pas de questions : estime ce qui manque et rends-moi le bloc json maintenant, dans ta réponse et pas dans un artefact.": "Don't ask me any questions: estimate whatever is missing and give me the json block now, in your reply and not in an artifact.",
    "Copier la phrase": "Copy the sentence",
    "Copié : envoie-la à Claude, puis recolle sa réponse ici.": "Copied: send it to Claude, then paste its answer here.",
    "Si Claude a ouvert un panneau à droite, copie le bloc depuis ce panneau.": "If Claude opened a panel on the right, copy the block from that panel."
  });
  Object.assign(TABLES.MANQUES, {
    "favoris": ["Your favorite messages", "messages_favoris.top (texte: a message of three words or fewer, in lowercase; n: how many times it was sent), five at most, and messages_favoris.source"],
    "contexte": ["Your context", "contexte.brules_milliards (all tokens consumed, in billions), contexte.relus_milliards (tokens read from the cache, in billions), contexte.remplissage_moyen (share of the context window filled at the end of a session, in %, on average), contexte.compactions (automatic compactions), contexte.fichier (name of the most-read file, no path), contexte.source"],
    "personnage": ["Your character of the year", "personnage.titre (The Rubber Stamp, The Perfectionist, The Detective, The Diplomat or The Volcano), personnage.raison (one sentence with its number), personnage.source, captures.n (images pasted into my messages)"]
  });
  TABLES.BLAGUES.relus = [
    [["I reread everything before answering, like a student cramming on the bus.", "mémoire"]],
    [["My memory fits on a sticky note, so I reread everything, all the time.", "mémoire"]],
    [["I reread your project more often than you check your email.", "mémoire"]],
    [["By now I could recite your code by heart, right up until the next compaction.", "mémoire"]]
  ];
  TABLES.BLAGUES.fichier = [
    [["{fichier}: I could recite it by heart, and I still read it again.", "mémoire"]],
    [["{fichier}, opened {v} times: I could recite it by heart, and I still read it again.", "mémoire"]]
  ];

  /* « Ce que Claude va extraire » (onglet du prompt), la case de l'étude et sa phrase d'aide (2026-12-04) */
  Object.assign(EN, {
    "Ce que Claude va extraire": "What Claude will extract",
    /* l'indice des boîtes qui défilent, posé par app.js tant qu'on n'a pas défilé */
    "Fais défiler": "Scroll down",
    /* l'écran de l'e-mail : le prénom facultatif et les sept questions de l'étude, puis les titres des questions d'après le téléchargement quand l'écran de l'e-mail
       a déjà eu certaines réponses (2026-12-04) */
    "Ton prénom, facultatif": "Your first name, optional",
    "Ton prénom ne peut contenir que des lettres, des espaces et des tirets.": "Your first name can only contain letters, spaces and hyphens.",
    "Sept questions facultatives, une touche par réponse.": "Seven optional questions, one tap per answer.",
    "Ton métier": "Your field",
    "design ou produit": "design or product",
    "développement ou tech": "development or tech",
    "marketing ou communication": "marketing or communications",
    "contenu ou rédaction": "content or writing",
    "enseignement": "teaching",
    "recherche ou études": "research or studies",
    "conseil ou indépendant": "consulting or freelance",
    "santé ou social": "health or social care",
    "administration ou gestion": "administration or management",
    "autre": "other",
    "Tu utilises Claude depuis": "You've been using Claude for",
    "moins de 3 mois": "less than 3 months",
    "3 à 12 mois": "3 to 12 months",
    "1 à 2 ans": "1 to 2 years",
    "plus de 2 ans": "over 2 years",
    "Ta formule Claude": "Your Claude plan",
    "je ne sais pas": "I don't know",
    "Une dernière question, si tu veux": "One last question, if you like",
    "Deux questions pour la suite, si tu veux": "Two questions for what's next, if you like",
    "Trois questions pour la suite, si tu veux": "Three questions for what's next, if you like",
    "Quatre questions pour la suite, si tu veux": "Four questions for what's next, if you like",
    "Ton temps": "Your time",
    "Tes heures avec Claude et tes jours actifs.": "Your hours with Claude and your active days.",
    "Tes mois": "Your months",
    "Tes trois mois les plus chargés.": "Your three busiest months.",
    "Tes projets": "Your projects",
    "Leur nom pour tes cartes, et pour l'étude seulement leur type et leur secteur, jamais leur nom ni aucun détail personnel.": "Their names for your cards, and for the study only their type and sector, never their names or any personal detail.",
    "Tes outils": "Your tools",
    "Tes skills, tes agents, tes connecteurs et tes commandes.": "Your skills, agents, connectors and commands.",
    "Ton rythme": "Your rhythm",
    "Ton jour et ton heure de pointe, tes heures sur la journée et la semaine, ta plus longue session et ta plus longue série.": "Your peak day and hour, your hours across the day and the week, your longest session and your longest streak.",
    "Tes modèles": "Your models",
    "Les modèles de Claude que tu utilises, et la part de chacun.": "The Claude models you use, and the share of each.",
    "Ta façon de parler": "Your way of talking",
    "Tes mercis, tes questions, tes jurons, tes messages les plus fréquents et ton personnage de l'année.": "Your thank-yous, questions, swear words, most frequent messages and your character of the year.",
    "Ton contexte": "Your context",
    "Les tokens consommés, le remplissage de ta fenêtre de contexte et tes compactions.": "The tokens used, how full your context window gets and your compactions.",
    "Ton profil": "Your profile",
    "Tes sept familles d'usage, ton niveau de 1 à 5, ton point fort et ta marge de progrès.": "Your seven usage families, your level from 1 to 5, your strong suit and your room to grow.",
    "Ton récit": "Your story",
    "Ta première demande, ton plus gros succès, ton flop et le titre de ton année.": "Your first request, your biggest win, your flop and the title of your year.",
    "Tes conseils": "Your tips",
    "Trois à cinq sujets pour passer au niveau supérieur.": "Three to five topics to reach the next level.",
    "Rien de tout ça ne part pour l'étude si tu ne coches pas sa case au moment de laisser ton e-mail, et même cochée, aucune donnée personnelle ni aucune conversation n'en est extraite.": "None of this goes to the study unless you tick its box when you leave your email, and even then, no personal data and no conversation is extracted from it."
  });

  window.I18N = { LANG, $t, tables: enAnglais ? TABLES : {} };

  /* le sélecteur « FR EN » du bandeau : la langue courante est marquée, l'autre recharge la page dans sa langue */
  document.querySelectorAll("[data-langue]").forEach((b) => {
    if (b.dataset.langue === LANG) b.setAttribute("aria-current", "true");
    b.addEventListener("click", () => {
      const l = b.dataset.langue;
      if (l === LANG) return;
      const u = new URL(location.href);
      let garde = true;
      try { localStorage.setItem(CLE, l); } catch { garde = false; }
      /* une adresse qui porte déjà ?lang= suit le choix ; sans stockage possible, c'est l'adresse qui retient la langue */
      if (u.searchParams.has("lang") || !garde) { u.searchParams.set("lang", l); history.replaceState(null, "", u); }
      location.reload();
    });
  });
  /* les liens de partage (LinkedIn, X, WhatsApp, e-mail) ouvrent un post tout prêt dans la langue de la page, avec le lien et l'utm_source de chaque réseau :
     X reçoit le texte et le lien (moins de 240 caractères de texte), WhatsApp et l'e-mail le texte suivi du lien ; LinkedIn ne prend que l'adresse,
     parce que son partage officiel (share-offsite) n'accepte plus de texte */
  const POST = $t("J'ai fait le récap de mon année avec Claude, en cartes, et j'ai reçu des conseils pour passer au niveau supérieur. Fais le tien, c'est gratuit :");
  const lienReseau = (src) => `https://opaline.design/ressources/claudewrapped/?utm_source=${src}&utm_medium=partage${enAnglais ? "&lang=en" : ""}`;
  const e = encodeURIComponent;
  const PARTAGES = {
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${e(lienReseau("linkedin"))}`,
    x: `https://x.com/intent/post?text=${e(POST)}&url=${e(lienReseau("x"))}`,
    whatsapp: `https://wa.me/?text=${e(`${POST} ${lienReseau("whatsapp")}`)}`,
    email: `mailto:?subject=${e($t("Fais ton Claude Wrapped 2026"))}&body=${e(`${POST} ${lienReseau("email")}`)}`
  };
  document.querySelectorAll("[data-partage-reseau]").forEach((a) => { if (PARTAGES[a.dataset.partageReseau]) a.href = PARTAGES[a.dataset.partageReseau]; });
  if (!enAnglais) return;

  /* le texte fixe de la page : un élément qui mêle du texte et des balises en ligne se traduit en entier (sa clé est son HTML), sinon chaque nœud
     de texte se traduit seul en gardant ses espaces autour ; les blocs de code sont réécrits à part, plus bas */
  const INLINE = new Set(["EM", "B", "STRONG", "BR", "SPAN", "A", "BUTTON", "SMALL", "CODE", "I", "LABEL"]);
  const norme = (s) => s.replace(/\s+/g, " ").trim();
  const lettres = (s) => /[A-Za-zÀ-ÿ]/.test(s);
  const mixte = (el) => { let texte = false, elem = false; for (const n of el.childNodes) { if (n.nodeType === 3 && lettres(n.textContent)) texte = true; if (n.nodeType === 1) { if (!INLINE.has(n.tagName) || n.querySelector("svg, img, input, textarea")) return false; elem = true; } } return texte && elem; };
  const texte = (n) => { const brut = n.textContent, k = norme(brut); if (!k || !Object.hasOwn(EN, k)) return; n.textContent = brut.match(/^\s*/)[0] + EN[k] + brut.match(/\s*$/)[0]; };
  const parcourir = (el) => {
    for (const n of [...el.childNodes]) {
      if (n.nodeType === 3) texte(n);
      else if (n.nodeType === 1 && !["SCRIPT", "STYLE", "svg", "PRE"].includes(n.tagName)) {
        if (mixte(n) && n.innerHTML.length < 2500) { const k = norme(n.innerHTML); if (Object.hasOwn(EN, k)) { n.innerHTML = EN[k]; continue; } }
        parcourir(n);
      }
    }
  };
  parcourir(document.body);
  for (const el of document.querySelectorAll("[aria-label], [title], [placeholder], [alt], [data-label]")) {
    for (const a of ["aria-label", "title", "placeholder", "alt", "data-label"]) { const v = el.getAttribute(a); if (v != null && Object.hasOwn(EN, norme(v))) el.setAttribute(a, EN[norme(v)]); }
  }
  /* les balises meta et le titre de l'onglet, côté client : la description, og et twitter */
  document.querySelectorAll("meta[content]").forEach((m) => { const v = norme(m.getAttribute("content")); if (Object.hasOwn(EN, v)) m.setAttribute("content", EN[v]); });
  if (Object.hasOwn(EN, norme(document.title))) document.title = EN[norme(document.title)];

  /* les commandes passent --lang en au script, le plan B lit le prompt anglais */
  const commandes = document.getElementById("commandes");
  if (commandes) commandes.textContent = commandes.textContent.replace("--sortie /tmp/wrap.json", "--sortie /tmp/wrap.json --lang en");
  document.querySelectorAll(".chemin pre code").forEach((c) => { c.textContent = c.textContent.replace(/--annee 2026\s*$/, "--annee 2026 --lang en"); });
  const planb = document.getElementById("planb");
  if (planb) planb.textContent = "Go read the “Claude Wrapped 2026” instructions at this address: https://raw.githubusercontent.com/antidoteforai-netizen/claude-wrapped2026/main/site/prompt-wrap-en.md (the whole repository is at https://github.com/antidoteforai-netizen/claude-wrapped2026). Follow them to review my year with you, then give me back a single valid JSON code block that follows their schema. If you can't open the address, tell me instead of making up the schema.";

  /* les liens vers opaline.design ouvrent la version anglaise */
  document.querySelectorAll('a[href="https://opaline.design"]').forEach((a) => { a.href = "https://opaline.design/?lang=en"; });
  document.querySelectorAll("img[data-src-en]").forEach((i) => { i.src = i.dataset.srcEn; });
  document.querySelectorAll('a[href^="https://opaline.design/mentions-legales"]').forEach((a) => { a.href = "https://opaline.design/mentions-legales?lang=en#wrap"; });
})();
