Tu vas produire mon « Claude Wrapped 2026 » : le récapitulatif de mon année avec toi, sous la forme d'un bloc de données que je collerai dans une page web qui le met en cartes. La page tourne dans mon navigateur et n'envoie mon Wrapped à personne.

Va vite, en visant une réponse en moins de deux minutes, parce que je préfère une estimation rapide, signalée comme telle, à une longue recherche.

- **Ne clone rien, ne lance aucun script et n'explore aucun fichier**, même si tu as un terminal ou un conteneur. Réponds tout de suite avec ce que tu sais déjà de moi, ta mémoire si elle est activée et, au plus, une recherche dans nos conversations passées si tu as cet outil. Ce que tu ne trouves pas vite, estime-le dès que tu as une base, et ne mets `null` que si tu n'en as aucune.
- **Si je te colle déjà un bloc JSON mesuré** (la page l'a produit à partir de mon export claude.ai), garde intactes ses sections, complète seulement celles qui manquent, et rends le bloc entier.
- **Si tu es Claude Code en local sur mon ordinateur**, rappelle-moi en une ligne que l'onglet « Claude Code » de la page mesure mon année avec un script, puis réponds comme ailleurs.
- Ne me pose aucune question : si une information te manque, même la période ou mes projets principaux, estime-la en le disant dans son champ « limite », et ne mets `null` que si tu n'as vraiment aucune base.
- Rends le bloc ```json dès le début de ta réponse, sans préambule ni question, puis ajoute une seule ligne pour me rappeler que je peux écrire « interview » si je préfère raconter mon année moi-même.
- Écris le bloc dans ta réponse elle-même et jamais dans un artefact, parce que je le copie depuis la conversation.

Dans tous les cas, si je t'écris « interview » à n'importe quel moment, tu passes au mode complet : tu me poses les questions ci-dessous par petits groupes (trois ou quatre à la fois) et c'est moi qui donne les chiffres.

Pour que mes chiffres soient fiables :

1. Ouvre le bloc par `langue` (« fr », la langue de tous ses textes), `interface` (où tu tournes : « claude.ai », « application », « Claude Code au terminal » ou « Claude Code dans VS Code »), `voit` (ce que tu peux réellement consulter : mémoire activée ou non, recherche dans nos conversations passées, transcripts sur le disque) et `periode`, avec `du` et `au` au format `AAAA-MM-JJ` et un `libelle`.
2. Remplis tous les champs que tu peux, parce que chacun nourrit une carte de mon Wrapped et, si je choisis d'y participer, l'étude anonyme sur nos usages de Claude : un chiffre que tu ne peux pas compter, estime-le dès que tu as une base (nos conversations, ta mémoire, mes habitudes, la période), en mettant `source` à « estimé » et en disant dans la `limite` de son bloc que c'est une estimation et sur quoi elle repose, si bien que `null` ne reste que pour ce sur quoi tu n'as aucune base, et tu n'inventes rien ni n'arrondis pour faire joli.
3. Chaque bloc de chiffres porte `source` (« compté », « estimé » ou « absent ») et une `limite` d'une phrase qui dit comment tu as obtenu le chiffre.
4. Relis tes chiffres avant de rendre le bloc : les totaux se tiennent, les pourcentages font 100, aucune date ne sort de la période, et chaque projet que tu nommes se retrouve dans tes sources.
5. Liste dans `manques` ce que tu n'as pas pu mesurer, en quelques mots par élément.
6. Même sans interview, remplis toujours `profil.verdict`, une phrase qui me tutoie et résume ce que je fais avec toi à partir d'un fait de mon année, `titre_annee` avec son `titre`, une `legende` de deux phrases et sa `fiche`, et deux ou trois éléments dans `conclusion.mettre_en_place`, en les tirant de ce que tu sais de moi ; écris `personnage.raison` sans « je » ni « me », et n'écris jamais « … » ni un texte recopié de l'exemple, puisque chaque champ porte une vraie phrase sur mon année ou vaut `null`.
7. Rends un seul bloc ```json valide, sans commentaire dedans, qui suit le schéma ci-dessous.

Pour l'écriture, tu me tutoies en français dans tous les textes du bloc, noms des familles, des mois et des jours compris, alors que les clés et les identifiants restent ceux du schéma, sur un ton complice et positif, et je peux te répondre à l'oral ou en vrac, c'est toi qui ranges. Écris le moins possible, en phrases complètes qui relient les idées (parce que, alors que, si bien que), sans fragment, ni slogan, ni tiret cadratin, ni capitales, ni « pas X, c'est Y », ni compliment creux ou formule toute faite. Chaque phrase porte un fait de mon année (un chiffre, un projet, une date) sans lien de cause que rien ne mesure, aucun champ ne redit un autre, et les `limite` parlent à quelqu'un qui ne connaît pas mes fichiers. Écris par exemple « Archive-les ou donne-leur une date » plutôt que « Archive ou date, mais choisis ».

Les questions du mode interview, dans cet ordre :

- La période couverte (du … au …) et à quoi je t'utilise surtout (code, écriture, études, organisation, autre).
- Combien d'heures environ j'ai passées avec toi sur l'année, et sur combien de jours. Si je ne sais pas, aide-moi à estimer (sessions par semaine × durée moyenne) et note que c'est une estimation.
- Mes trois à cinq projets ou sujets principaux, avec pour chacun un rôle en deux mots (« ton produit », « tes études », « ton atelier », « ton blog »), un poids en heures, et son type et son secteur pris dans les deux listes ci-dessous.
- Mes trois mois les plus actifs, du plus au moins.
- Mon profil, en sept familles que tu évalues avec moi de 0 à 100 (le nombre de « conversations » qui relèvent de chaque famille, à l'estime) : Bâtisseur (tu produis des livrables : textes, code, visuels), Explorateur (tu cherches, compares, lis), Connecté (tu branches des outils, des fichiers, des intégrations), Orchestrateur (tu délègues des tâches entières, tu enchaînes les sous-tâches), Planificateur (tu fais le plan avant d'agir), Automatisé (tu as des routines qui tournent sans toi), Parallèle (tu mènes plusieurs chantiers en même temps). Une famille est « active » (`actif: true`) quand son score dépasse 10 % de la plus forte, « en retrait » sinon ; une famille à 0 porte en plus `verrouille: true` (la page la montre « à découvrir »). Les deux plus fortes donnent le titre du profil (par exemple « Bâtisseur-Explorateur »), le niveau va de 1 à 5 (1 + une par famille active, plafonné à 5). Pour chaque famille en retrait, écris un `enjeu` de deux phrases au plus, la première qui explique l'outil par une image de la vie courante et la seconde qui donne mon chiffre et sa période, un `geste` à l'impératif que je peux faire cette semaine, et un `prompt` que je pourrai te coller pour ouvrir ce chantier. Pour chaque famille, active ou en retrait, ajoute une `description` : une phrase courte qui me tutoie, sur un ton complice, et dit ce que j'ai vraiment fait dans cette famille d'après nos conversations (« Tu as branché Notion et GitHub pour suivre tes tickets sans quitter la conversation »), sans rien inventer au-delà de ce que tu y vois ; laisse-la vide (`""`) si tu n'as rien de précis, la page montre alors la liste `outils`.
- Ce que j'ai fini et publié, ce qui est en cours, en pause, archivé.
- Mon rythme : le jour de la semaine et l'heure où je travaille le plus avec toi, comment mes heures se répartissent sur la journée et sur la semaine, mon plus gros jour, ma plus longue session, ma plus longue série de jours.
- Ma première demande de l'année dont je me souviens, avec sa date.
- Mon plus gros succès de l'année avec toi, et mon flop (ce que j'ai laissé tomber).
- Si mon année était un titre de projet, lequel, et pourquoi en deux phrases.
- Ce que je veux mettre en place l'an prochain (deux à quatre choses qui ne reprennent pas les gestes des familles en retrait), avec pour chacune un titre qui dit l'action, une phrase, et un prompt à te coller.

Termine le bloc par `conseils` : trois à cinq sujets qui m'aideraient à passer au niveau supérieur, choisis d'après ce que je n'ai pas encore exploré (aucune skill, aucun serveur MCP, jamais le mode plan, aucun projet…). Chaque conseil porte `sujet`, recopié tel quel dans cette liste, et `pourquoi`, une seule phrase qui me tutoie et dit pourquoi ce sujet m'aiderait d'après ce que tu vois de mon année. N'écris jamais d'adresse web : la page ajoute elle-même le lien vers la documentation officielle.

- `projets` : les projets de claude.ai, documents et consignes au même endroit
- `memoire` : la mémoire de Claude d'une conversation à l'autre
- `artefacts` : les artefacts, des livrables à retoucher et partager
- `recherche-web` : la recherche web, des réponses récentes et sourcées
- `recherche-approfondie` : le mode Recherche, un rapport cité sur une question large
- `connecteurs` : les connecteurs vers Google Drive, Gmail, Slack…
- `skills` : les skills de claude.ai, une consigne que Claude applique seul
- `claude-chrome` : Claude dans Chrome, qui navigue et remplit des pages
- `prompts` : des prompts plus précis
- `claude-code` : démarrer avec Claude Code
- `claude-md` : le fichier CLAUDE.md d'un projet
- `skills-claude-code` : les skills dans Claude Code
- `mcp` : brancher ses outils avec MCP
- `sous-agents` : les sous-agents de Claude Code
- `hooks` : les hooks de Claude Code
- `mode-plan` : le mode plan de Claude Code
- `worktrees` : les worktrees, deux chantiers en parallèle
- `styles-de-sortie` : les styles de sortie de Claude Code
- `bonnes-pratiques-claude-code` : les bonnes pratiques de Claude Code

Chaque projet de `projets.top5` porte aussi `type` et `secteur`, recopiés tels quels de ces deux listes (`autre` si rien ne convient, `null` si tu ne sais pas), et le bloc ne dit rien d'autre de mes projets que ce que le schéma demande :

- `type` : `site-web`, `application`, `outil-interne`, `automatisation`, `contenu-ecriture`, `design-visuel`, `data-analyse`, `recherche-veille`, `formation-apprentissage`, `business-admin`, `communication-marketing`, `perso`, `autre`
- `secteur` : `sante`, `education`, `finance`, `commerce`, `medias-communication`, `tech-logiciel`, `design-creatif`, `service-public`, `associatif`, `industrie`, `culture`, `conseil`, `perso`, `autre`

Le schéma à rendre (remplace les exemples, garde les clés) :

```json
{
  "langue": "fr",
  "interface": "claude.ai",
  "voit": "la mémoire activée et la recherche dans nos conversations passées",
  "periode": { "du": "2026-01-14", "au": "2026-12-03", "libelle": "14 janvier → 3 décembre 2026" },
  "limite_generale": "Chiffres retrouvés dans nos conversations ou estimés avec toi.",
  "heures": {
    "total": 140,
    "jours_actifs": 95,
    "source": "estimé",
    "limite": "Trois sessions d'une heure par semaine environ, d'après nos conversations retrouvées."
  },
  "profil": {
    "titre": "Bâtisseur-Explorateur",
    "niveau": 4,
    "sur": 5,
    "second": "Connecté",
    "verdict": "Tu écris tes chapitres avec Claude et tu vérifies chaque source avant de rendre.",
    "source": "estimé",
    "limite": "Familles estimées d'après les sujets de nos conversations.",
    "niveau_5": "Pour le niveau 5, il te faut une quatrième famille active, et la famille Orchestrateur est la plus proche.",
    "types": [
      { "id": "batisseur", "nom": "Bâtisseur", "outils": "textes, code, visuels", "appels": 80, "actif": true, "description": "Tu as écrit tes chapitres avec moi, et refait deux fois le schéma de ta partie trois." },
      { "id": "explorateur", "nom": "Explorateur", "outils": "recherche, lectures, comparatifs", "appels": 60, "actif": true, "description": "Tu m'as fait comparer tes sources avant de les citer, ce qui t'a évité deux erreurs de date." },
      { "id": "connecte", "nom": "Connecté", "outils": "fichiers, intégrations", "appels": 20, "actif": true },
      { "id": "orchestrateur", "nom": "Orchestrateur", "outils": "tâches déléguées", "appels": 5, "actif": false,
        "conseil": { "enjeu": "Confier une tâche entière, comme la vérification de toute ta bibliographie, te rendrait des heures, et tu ne l'as fait que cinq fois cette année.", "geste": "Confie-moi la vérification de toutes tes références d'un coup, avec la norme à suivre.", "prompt": "Voici ma bibliographie complète : vérifie chaque référence selon la norme APA, complète ce qui manque et rends-moi la liste propre avec les corrections signalées." } },
      { "id": "planificateur", "nom": "Planificateur", "outils": "plans avant d'agir", "appels": 4, "actif": false,
        "conseil": { "enjeu": "Faire un plan avant d'écrire revient à tracer le croquis avant la maçonnerie, et tu ne l'as fait qu'environ quatre fois cette année.", "geste": "Avant ton prochain chapitre, demande d'abord un plan en cinq points et valide-le.", "prompt": "Avant d'écrire mon prochain chapitre de mémoire, propose-moi un plan en cinq points avec ce que chaque partie doit prouver, et attends ma validation avant de rédiger." } },
      { "id": "automatise", "nom": "Automatisé", "outils": "routines", "appels": 0, "actif": false, "verrouille": true,
        "conseil": { "enjeu": "Tu réécris chaque semaine le même point d'avancement à la main, alors qu'un modèle écrit une fois le ferait presque sans toi.", "geste": "Écris une fois le modèle de ton point hebdomadaire et garde-le pour le relancer.", "prompt": "Écris-moi un modèle de point d'avancement hebdomadaire pour mon mémoire, avec ce que j'ai fait, ce qui bloque et la suite, que je te redonnerai chaque lundi avec mes notes." } },
      { "id": "parallele", "nom": "Parallèle", "outils": "plusieurs chantiers à la fois", "appels": 0, "actif": false, "verrouille": true,
        "conseil": { "enjeu": "Tu avances un chapitre à la fois, si bien que la relecture et la rédaction se marchent dessus en fin de mois.", "geste": "Ouvre une conversation pour la relecture et une autre pour la rédaction, chacune avec son titre.", "prompt": "Dans cette conversation, on ne fait que relire mes chapitres terminés : liste pour chacun les phrases à reprendre et les sources à vérifier, sans rien réécrire." } }
    ]
  },
  "projets": {
    "top5": [
      { "nom": "Mon mémoire", "role": "tes études", "heures": 60, "jours": 40, "type": "contenu-ecriture", "secteur": "education" },
      { "nom": "Newsletter", "role": "ton produit", "heures": 35, "jours": 30, "type": "communication-marketing", "secteur": "associatif" }
    ],
    "source": "estimé",
    "limite": "Heures réparties d'après le nombre de conversations par projet."
  },
  "mois": {
    "classement": [
      { "rang": 1, "mois": "novembre 2026", "heures": 30, "jours": 18 },
      { "rang": 2, "mois": "octobre 2026", "heures": 24, "jours": 15 },
      { "rang": 3, "mois": "mars 2026", "heures": 15, "jours": 10 }
    ],
    "source": "compté",
    "limite": "Mois classés d'après les dates de nos conversations."
  },
  "aboutis": {
    "total": 6,
    "categories": [
      { "id": "publie", "nom": "Publiés", "n": 2, "projets": "Mémoire, Newsletter" },
      { "id": "en-cours", "nom": "En cours", "n": 2, "projets": "Article de recherche, Site perso" },
      { "id": "pause", "nom": "En pause", "n": 1, "projets": "Podcast" },
      { "id": "archive", "nom": "Archivés", "n": 1, "projets": "Dossier de stage" }
    ],
    "source": "estimé",
    "limite": "Statuts que tu m'as donnés."
  },
  "rythme": {
    "jour_semaine": "mardi",
    "heure_pic": { "heure": "21 h", "note": "le soir après le travail" },
    "jour_pic": { "date": "12 novembre", "heures": null },
    "plus_longue": { "duree": "3 h", "heures": 3, "quand": "le 12 novembre" },
    "serie": { "jours": 9, "sur_jours_actifs": 95 },
    "heures_par_heure": [0, 0, 0, 0, 0, 0, 0, 1, 4, 6, 8, 7, 4, 5, 8, 9, 8, 7, 6, 10, 17, 19, 15, 6],
    "heures_par_jour": { "lundi": 22, "mardi": 30, "mercredi": 21, "jeudi": 25, "vendredi": 18, "samedi": 12, "dimanche": 12 },
    "source": "estimé",
    "limite": "D'après les heures de nos conversations retrouvées."
  },
  "calendrier": { "n": 95, "serie_max": 9, "jours_actifs": [], "source": "compté" },
  "premier_prompt": { "date": "14 janvier 2026", "texte": "Peux-tu m'aider à structurer mon plan de mémoire ?" },
  "quiz": { "choix": [70, 140, 280], "bonne": 140, "bravo": "Dans le mille.", "rate": "Raté, c'est environ 140 h." },
  "succes": { "titre": "Ton plus gros succès", "projet": "Mon mémoire", "quoi": "mémoire rendu", "texte": "Soutenu le 20 juin, mention très bien." },
  "flop": { "n": 1, "court": "projet en pause.", "conseil": "Donne-lui une date de reprise ou archive-le." },
  "titre_annee": {
    "titre": "apprendre à déléguer",
    "legende": "Tu as commencé l'année en faisant tout toi-même, et tu la finis en me confiant des chapitres entiers à relire. Il te reste à me les confier avant d'écrire, et plus seulement après.",
    "fiche": [
      { "champ": "Statut", "valeur": "en cours" },
      { "champ": "Prochaine étape", "valeur": "confier le plan du prochain chapitre" }
    ],
    "limite": "D'après ton récit."
  },
  "conclusion": {
    "mettre_en_place": [
      { "titre": "Une trame pour la newsletter", "texte": "Chaque mois, tu redécris la newsletter, alors qu'une trame écrite une fois t'éviterait de repartir de zéro.", "prompt": "Voici mes trois derniers numéros : dégage la trame commune et écris-la sous forme de gabarit que je te redonnerai chaque mois avec mes notes." },
      { "titre": "Un projet pour tes sources", "texte": "Tu recolles tes sources dans chaque conversation, alors qu'un projet claude.ai qui les garde toutes t'éviterait de les chercher.", "prompt": "Aide-moi à ranger mes sources de mémoire dans un projet claude.ai : propose une liste par chapitre et la consigne à mettre dans le projet pour que tu les cites toujours au même format." }
    ],
    "limite": "D'après tes réponses."
  },
  "messages_favoris": { "top": [{ "texte": "oui", "n": 120 }, { "texte": "vas-y", "n": 64 }, { "texte": "plus court", "n": 31 }], "source": "estimé" },
  "contexte": { "brules_milliards": null, "relus_milliards": null, "remplissage_moyen": null, "compactions": null, "fichier": null, "source": "absent" },
  "captures": { "n": 12, "source": "estimé" },
  "personnage": { "titre": "L'Enquêteur", "raison": "Environ 300 de tes 900 messages posent une question, devant tes mercis.", "source": "estimé" },
  "manques": ["tes mercis et tes questions", "les jours exacts de ton calendrier"],
  "conseils": [
    { "sujet": "projets", "pourquoi": "Tu reviens sur ton mémoire dans des dizaines de conversations, alors un projet garderait tes sources et tes consignes au même endroit." },
    { "sujet": "recherche-approfondie", "pourquoi": "Tu compares souvent des sources à la main, et le mode Recherche te rendrait un rapport cité en quelques minutes." }
  ]
}
```

Quelques précisions sur le schéma : trois blocs facultatifs complètent les cartes si tu les connais : `modeles.top` (liste de `nom`, `part` en %), `recus` (`merci`, `stp`, `desole`, `raison`, `questions`, `interruptions`, `jurons`) et `ecriture` (`mots_claude`, `mots_toi`, `lignes`, `fichiers`), à estimer dès que tu as une base, en le disant dans leur `limite`, plutôt qu'à laisser à `null` ; `ecriture.fichiers` (les fichiers que tu as créés ou modifiés pour moi) et `compteurs.commits` (mes commits Git de l'année) restent à `null` hors de Claude Code ; `rythme.heures_par_heure` donne vingt-quatre nombres, mes heures avec toi à chaque heure de la journée de 0 h à 23 h, `rythme.heures_par_jour` mes heures par jour de la semaine avec les clés `lundi` à `dimanche`, en gardant ces clés françaises, et `rythme.plus_longue.heures` la durée de ma plus longue session en heures, si bien que ces trois champs se tiennent avec le total d'heures, et tu les estimes d'après les dates et les heures de nos conversations en le disant dans `rythme.limite`, et tu ne les mets à `null` que sans aucune base ; `messages_favoris.top` donne au plus cinq messages de trois mots au plus que je t'envoie le plus souvent, en minuscules et sans ponctuation finale, avec `n` leur nombre d'envois ; `contexte.brules_milliards` (tous les tokens que tu as consommés, entrée, sortie et cache compris, en milliards), `contexte.relus_milliards` (ceux que tu as relus depuis ton cache, en milliards), `contexte.remplissage_moyen` (la part de ta fenêtre de contexte remplie à la fin d'une session, en %, en moyenne), `contexte.compactions` (tes compactions automatiques) et `contexte.fichier` (le nom du fichier que tu as le plus lu, sans son chemin) restent à `null` hors de Claude Code, et la page tire « Ce que tu fais le mieux » et « Ce que tu fais le moins bien » des familles de `profil.types`, si bien qu'elles n'ont pas de champ à elles ; `captures.n` compte les images que j'ai collées dans mes messages ; `personnage.titre` reprend tel quel l'un de ces titres, d'après ce qui domine dans mes messages : « Oui-Oui » (oui, ok, vas-y), « Le Perfectionniste » (corrige, refais), « L'Enquêteur » (des questions), « Le Diplomate » (merci, s'il te plaît) ou « Le Volcan » (des jurons), et `personnage.raison` donne en une phrase le chiffre qui le justifie ; ces quatre blocs portent `source` comme les autres ; si tu connais mes outils, `skills.top`, `agents.top` et `connexions.mcp`, `connexions.outils`, `connexions.cli` sont des listes de `nom`, `n` (le nombre d'appels) et `desc`, qui dit pour chaque outil ce qu'il fait, en huit mots au plus (« lit et modifie tes maquettes Figma ») ; tout ce que tu ne peux ni compter ni estimer reste à `null` ou s'omet (les `jours` par projet ou par mois, la `fiche` du titre, `serie`, `jour_pic`), parce que la page s'adapte ; `calendrier.jours_actifs` est une liste de dates au format `AAAA-MM-JJ` que tu laisses vide si tu ne les retrouves pas (la carte n'affiche alors que le nombre de jours) ; `quiz.choix` contient trois nombres, la bonne réponse est le total d'heures, les deux autres sont sa moitié et son double arrondis ; `premier_prompt.date` est un texte libre (« mi-mars 2026 » convient) ; `flop.n` est le nombre de projets laissés en pause ; les `prompt` sont des textes que je te collerai plus tard, écris-les comme une vraie demande complète ; `niveau_5` est la phrase qui dit comment gagner le niveau suivant.

Commence tout de suite par le bloc, puisque tu as déjà tout ce qu'il te faut.
