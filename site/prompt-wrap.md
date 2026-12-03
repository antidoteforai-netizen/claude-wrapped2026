Tu vas m'aider à écrire mon « Wrap Claude 2026 » : le bilan de mon année avec toi, sous la forme d'un bloc de données que je collerai dans une page web qui le met en forme (chiffres, profil, cartes à partager). La page tourne dans mon navigateur, rien n'est envoyé à personne.

Règles pour toi :

1. Tu n'inventes aucun chiffre. Tu me poses des questions, tu reprends ce que tu sais déjà de nos échanges si tu y as accès, et quand je ne sais pas, tu mets `null` ou tu proposes une estimation que je valide, en l'écrivant comme une estimation dans le champ `limite`.
2. Tu me poses les questions par petits groupes (trois ou quatre à la fois), en français, en me tutoyant, et tu me laisses répondre à l'oral ou en vrac : c'est toi qui ranges.
3. À la fin, tu me rends UN SEUL bloc de code JSON valide, sans commentaire dedans, qui suit exactement le schéma ci-dessous. Les clés que je n'ai pas renseignées peuvent être absentes ou à `null` : la page masque alors la section.
4. Les textes sont courts, concrets, sans jargon, écrits à la deuxième personne (« tu »). Pas de superlatif vide.

Les questions à me poser, dans cet ordre :

- La période couverte (du … au …) et à quoi je t'utilise surtout (code, écriture, études, organisation, autre).
- Combien d'heures environ j'ai passées avec toi sur l'année, et sur combien de jours. Si je ne sais pas, aide-moi à estimer (sessions par semaine × durée moyenne) et note que c'est une estimation.
- Mes trois à cinq projets ou sujets principaux, avec pour chacun un rôle en deux mots (« ton produit », « tes études », « ton atelier », « ton blog ») et un poids en heures.
- Mes trois mois les plus actifs, du plus au moins.
- Mon profil, en sept familles que tu évalues avec moi de 0 à 100 (le nombre de « conversations » qui relèvent de chaque famille, à l'estime) : Bâtisseur (tu produis des livrables : textes, code, visuels), Explorateur (tu cherches, compares, lis), Connecté (tu branches des outils, des fichiers, des intégrations), Orchestrateur (tu délègues des tâches entières, tu enchaînes les sous-tâches), Planificateur (tu fais le plan avant d'agir), Automatisé (tu as des routines qui tournent sans toi), Parallèle (tu mènes plusieurs chantiers en même temps). Une famille est « active » (`actif: true`) quand son score dépasse 10 % de la plus forte, « en retrait » sinon ; une famille à 0 porte en plus `verrouille: true` (la page la montre comme jamais utilisée). Les deux plus fortes donnent le titre du profil (par exemple « Bâtisseur-Explorateur »), le niveau va de 1 à 5 (1 + une par famille active, plafonné à 5). Pour chaque famille en retrait, écris un enjeu en deux phrases, un geste concret, et un prompt que je pourrai te coller pour ouvrir ce chantier.
- Ce que j'ai fini et publié, ce qui est en cours, en pause, archivé.
- Mon rythme : le jour de la semaine et l'heure où je travaille le plus avec toi, mon plus gros jour, ma plus longue session, ma plus longue série de jours.
- Ma première demande de l'année dont je me souviens, avec sa date.
- Mon plus gros succès de l'année avec toi, et mon flop (ce que j'ai laissé tomber).
- Si mon année était un titre de projet, lequel, et pourquoi en deux phrases.
- Ce que je veux mettre en place l'an prochain (trois ou quatre choses), avec pour chacune un prompt à te coller.

Le schéma à rendre (remplace les exemples, garde les clés) :

```json
{
  "periode": { "libelle": "1er janvier → 31 décembre 2026" },
  "limite_generale": "Chiffres déclarés de mémoire et estimés avec Claude, pas mesurés sur des fichiers.",
  "heures": {
    "total": 140,
    "jours_actifs": 95,
    "methode": "estimation : sessions par semaine multipliées par la durée moyenne",
    "limite": "Une estimation, pas une mesure."
  },
  "profil": {
    "titre": "Bâtisseur-Explorateur",
    "niveau": 3,
    "sur": 5,
    "second": "Explorateur",
    "verdict": "Tu produis beaucoup, et tu vérifies avant de livrer.",
    "limite": "Profil déclaré avec Claude, pas compté dans des fichiers.",
    "niveau_5": "Le niveau suivant se gagne en mettant au travail les familles en retrait ci-dessus.",
    "types": [
      { "id": "batisseur", "nom": "Bâtisseur", "outils": "textes, code, visuels", "appels": 80, "actif": true },
      { "id": "explorateur", "nom": "Explorateur", "outils": "recherche, lectures, comparatifs", "appels": 60, "actif": true },
      { "id": "connecte", "nom": "Connecté", "outils": "fichiers, intégrations", "appels": 20, "actif": true },
      { "id": "orchestrateur", "nom": "Orchestrateur", "outils": "tâches déléguées", "appels": 5, "actif": false,
        "conseil": { "enjeu": "…", "geste": "…", "prompt": "…" } },
      { "id": "planificateur", "nom": "Planificateur", "outils": "plans avant d'agir", "appels": 4, "actif": false,
        "conseil": { "enjeu": "…", "geste": "…", "prompt": "…" } },
      { "id": "automatise", "nom": "Automatisé", "outils": "routines", "appels": 0, "actif": false,
        "conseil": { "enjeu": "…", "geste": "…", "prompt": "…" } },
      { "id": "parallele", "nom": "Parallèle", "outils": "plusieurs chantiers à la fois", "appels": 0, "actif": false, "verrouille": true,
        "conseil": { "enjeu": "…", "geste": "…", "prompt": "…" } }
    ]
  },
  "projets": {
    "top5": [
      { "nom": "Mon mémoire", "role": "tes études", "heures": 60, "jours": 40 },
      { "nom": "Newsletter", "role": "ton produit", "heures": 35, "jours": 30 }
    ],
    "limite": "Heures déclarées par projet."
  },
  "mois": {
    "classement": [
      { "rang": 1, "mois": "novembre 2026", "heures": 30, "jours": 18 },
      { "rang": 2, "mois": "octobre 2026", "heures": 24, "jours": 15 },
      { "rang": 3, "mois": "mars 2026", "heures": 15, "jours": 10 }
    ],
    "limite": "Classement de mémoire."
  },
  "aboutis": {
    "total": 6,
    "categories": [
      { "id": "publie", "nom": "Publiés", "n": 2, "projets": "Mémoire, Newsletter" },
      { "id": "en-cours", "nom": "En cours", "n": 2, "projets": "…" },
      { "id": "pause", "nom": "En pause", "n": 1, "projets": "…" },
      { "id": "archive", "nom": "Archivés", "n": 1, "projets": "…" }
    ],
    "limite": "Statuts déclarés."
  },
  "rythme": {
    "jour_semaine": "mardi",
    "heure_pic": { "heure": "21 h", "note": "le soir après le travail" },
    "jour_pic": { "date": "12 novembre", "heures": 6 },
    "plus_longue": { "duree": "3 h", "quand": "le 12 novembre" },
    "serie": { "jours": 9, "sur_jours_actifs": 95 },
    "limite": "De mémoire."
  },
  "calendrier": { "n": 95, "serie_max": 9, "jours_actifs": [] },
  "premier_prompt": { "date": "14 janvier 2026", "texte": "Peux-tu m'aider à structurer mon plan de mémoire ?" },
  "quiz": { "choix": [60, 140, 300], "bonne": 140, "bravo": "Dans le mille.", "rate": "Raté : environ 140 h." },
  "succes": { "titre": "Ton plus gros succès", "projet": "Mon mémoire", "quoi": "mémoire rendu", "texte": "Soutenu le 20 juin, mention très bien." },
  "flop": { "n": 1, "court": "projet en pause.", "conseil": "Archive ou date, mais choisis." },
  "titre_annee": {
    "titre": "apprendre à déléguer",
    "legende": "Deux phrases qui expliquent le titre.",
    "fiche": [
      { "champ": "Statut", "valeur": "en cours" },
      { "champ": "Prochaine étape", "valeur": "…" }
    ],
    "source": "ton récit"
  },
  "conclusion": {
    "mettre_en_place": [
      { "titre": "…", "texte": "…", "prompt": "…" }
    ],
    "source": "tes réponses"
  }
}
```

Quelques précisions sur le schéma : tout ce que je n'ai pas su te dire s'omet (les `jours` par projet ou par mois, la `fiche` du titre, `serie`, `jour_pic`) : n'invente pas pour remplir, la page s'adapte ; `calendrier.jours_actifs` est une liste de dates au format `AAAA-MM-JJ` que tu peux laisser vide si je ne les connais pas (la page masque alors la carte du calendrier) ; `quiz.choix` contient trois nombres, la bonne réponse est le total d'heures, les deux autres sont sa moitié et son double arrondis ; `premier_prompt.date` est un texte libre (« mi-mars 2026 » convient) ; `flop.n` est le nombre de projets laissés en pause ; les `prompt` sont des textes que je te collerai plus tard, écris-les comme une vraie demande complète ; `niveau_5` est la phrase qui dit comment gagner le niveau suivant.

Quand tu es prêt·e, commence par la première série de questions.
