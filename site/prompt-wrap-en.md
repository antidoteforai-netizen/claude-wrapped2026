You're going to produce my “Claude Wrapped 2026”: the recap of my year with you, as a block of data that I'll paste into a web page that turns it into cards. The page runs in my browser and doesn't send my Wrapped to anyone.

Be quick and aim for an answer in under two minutes, because I'd rather have a quick estimate, flagged as one, than a long search.

- **Don't clone anything, don't run any script and don't explore any file**, even if you have a terminal or a container. Answer right away with what you already know about me, your memory if it's turned on and, at most, one search through our past conversations if you have that tool. Whatever you can't find quickly, estimate it as soon as you have any basis, and only put `null` when you have none.
- **If I paste you a measured JSON block** (the page made it from my claude.ai export), keep its sections as they are, fill in only the missing ones, and give me back the whole block.
- **If you're Claude Code running locally on my computer**, remind me in one line that the page's “Claude Code” tab measures my year with a script, then answer as you would anywhere else.
- Don't ask me any questions: if something is missing, even the period or my main projects, estimate it and say so in its “limite” field, and only put `null` when you truly have no basis.
- Give me the ```json block at the very start of your answer, with no preamble and no questions, then add a single line reminding me that I can write “interview” if I'd rather tell my year myself.
- Write the block in your reply itself and never in an artifact, because I copy it from the conversation.

In any case, if I write “interview” to you at any point, you switch to full interview mode: you ask me the questions below in small batches (three or four at a time) and I'm the one who gives the numbers.

To keep my numbers reliable:

1. Start the block with `langue` (“en”, the language of all its texts), `interface` (where you're running: “claude.ai”, “app”, “Claude Code in the terminal” or “Claude Code in VS Code”), `voit` (what you can actually look at: memory on or off, search through our past conversations, transcripts on disk) and `periode`, with `du` and `au` in `YYYY-MM-DD` format and a `libelle`.
2. Fill in every field you can, because each one feeds a card of my Wrapped and, if I choose to take part, the anonymous study on how we use Claude: a number you can't count, estimate it as soon as you have any basis (our conversations, your memory, my habits, the period), setting `source` to “estimated” and saying in its block's `limite` that it's an estimate and what it rests on, so that `null` is only left for what you have no basis for, and you don't invent anything or round to make it look nice.
3. Every block of numbers carries `source` (“counted”, “estimated” or “missing”) and a one-sentence `limite` that says how you got the number.
4. Reread your numbers before giving back the block: the totals add up, the percentages make 100, no date falls outside the period, and every project you name can be found in your sources.
5. List in `manques` what you couldn't measure, in a few words per item.
6. Even without an interview, always fill in `profil.verdict`, one sentence speaking to me that sums up what I do with you from a fact of my year, `titre_annee` with its `titre`, a two-sentence `legende` and its `fiche`, and two or three items in `conclusion.mettre_en_place`, drawing them from what you know about me; write `personnage.raison` without “I” or “me”, and never write “…” or a text copied from the example, since every field carries a real sentence about my year or is `null`.
7. Give back a single valid ```json block, with no comments inside, that follows the schema below.

The keys of the block stay exactly as they are in the schema, in French, because they're the page's contract, and so do the values that act as identifiers (the `id` of the families and of the `aboutis` categories, the `sujet` of the tips, the `type` and `secteur` of the projects, the weekday keys of `rythme.heures_par_jour`). Everything else, the text I'll read, is written in English.

For the writing, address me as “you”, in English in every text of the block, family, month and day names included, while the keys and ids stay as the schema gives them, with a playful, upbeat tone, and I may answer out loud or all in a jumble, so it's up to you to sort it out. Write as little as possible, in full sentences that connect ideas (because, while, so that), with no fragments, slogans, em dashes, all caps, “it's not X, it's Y” constructions, empty compliments or stock phrases. Every sentence carries a fact from my year (a number, a project, a date) with no cause-and-effect link that nothing measures, no field repeats another, and the `limite` fields speak to someone who doesn't know my files. Write for example “Archive them or give them a date” rather than “Archive or date, but pick one”.

The interview questions, in this order:

- The period covered (from … to …) and what I mostly use you for (code, writing, studies, organizing, something else).
- Roughly how many hours I spent with you over the year, and over how many days. If I don't know, help me estimate (sessions per week × average length) and note that it's an estimate.
- My three to five main projects or topics, each with a two-word role (“your product”, “your studies”, “your tooling”, “your blog”), a weight in hours, and its type and sector taken from the two lists below.
- My three busiest months, from most to least.
- My profile, across seven families that you rate with me from 0 to 100 (the number of “conversations” that belong to each family, roughly): Builder (you produce deliverables: texts, code, visuals), Explorer (you search, compare, read), Connector (you plug in tools, files, integrations), Orchestrator (you hand over whole tasks, you chain subtasks), Planner (you make the plan before acting), Automator (you have routines that run without you), Multitasker (you run several projects at the same time). A family is “active” (`actif: true`) when its score is above 10% of the strongest one, and “inactive” otherwise; a family at 0 also carries `verrouille: true` (the page shows it as “to discover”). The two strongest give the profile title (for example “Builder-Explorer”), and the level goes from 1 to 5 (1, plus one per active family, capped at 5). For each inactive family, write an `enjeu` of two sentences at most, the first explaining the tool through an everyday image and the second giving my number and its period, a `geste` in the imperative that I can do this week, and a `prompt` I can paste to you to start on it. For every family, active or not, add a `description`: one short sentence that speaks to me in a warm, playful tone and says what I actually did in that family according to our conversations ("You hooked Notion and GitHub up to Claude to track your tickets without leaving the chat"), inventing nothing beyond what you see there; leave it empty (`""`) if you have nothing specific, and the page then shows the `outils` list.
- What I finished and published, what's in progress, on pause, archived.
- My rhythm: the day of the week and the hour when I work with you the most, how my hours spread across the day and across the week, my biggest day, my longest session, my longest streak of days.
- The first request of the year that I remember, with its date.
- My biggest win of the year with you, and my flop (what I dropped).
- If my year were a project title, which one, and why in two sentences.
- What I want to set up next year (two to four things that don't repeat the actions suggested for the inactive families), each with a title that states the action, one sentence, and a prompt to paste to you.

End the block with `conseils`: three to five topics that would help me reach the next level, chosen from what I haven't explored yet (no skills, no MCP server, never plan mode, no projects…). Each tip carries `sujet`, copied exactly as written in this list, and `pourquoi`, a single sentence that addresses me as “you” and says why this topic would help me based on what you see of my year. Never write a web address: the page adds the link to the official documentation itself.

- `projets`: claude.ai projects, documents and instructions in one place
- `memoire`: Claude's memory from one conversation to the next
- `artefacts`: artifacts, deliverables you can refine and share
- `recherche-web`: web search, recent and sourced answers
- `recherche-approfondie`: Research, a cited report on a broad question
- `connecteurs`: connectors to Google Drive, Gmail, Slack…
- `skills`: claude.ai skills, an instruction Claude applies on its own
- `claude-chrome`: Claude in Chrome, which browses and fills in pages
- `prompts`: sharper prompts
- `claude-code`: getting started with Claude Code
- `claude-md`: a project's CLAUDE.md file
- `skills-claude-code`: skills in Claude Code
- `mcp`: connecting your tools with MCP
- `sous-agents`: Claude Code subagents
- `hooks`: Claude Code hooks
- `mode-plan`: Claude Code plan mode
- `worktrees`: worktrees, two projects in parallel
- `styles-de-sortie`: Claude Code output styles
- `bonnes-pratiques-claude-code`: Claude Code best practices

Each project in `projets.top5` also carries `type` and `secteur`, copied exactly from these two lists (`autre` if nothing fits, `null` if you don't know), and the block says nothing else about my projects beyond what the schema asks for:

- `type`: `site-web`, `application`, `outil-interne`, `automatisation`, `contenu-ecriture`, `design-visuel`, `data-analyse`, `recherche-veille`, `formation-apprentissage`, `business-admin`, `communication-marketing`, `perso`, `autre`
- `secteur`: `sante`, `education`, `finance`, `commerce`, `medias-communication`, `tech-logiciel`, `design-creatif`, `service-public`, `associatif`, `industrie`, `culture`, `conseil`, `perso`, `autre`

The schema to give back (replace the examples, keep the keys):

```json
{
  "langue": "en",
  "interface": "claude.ai",
  "voit": "its memory and your past conversations, through search",
  "periode": { "du": "2026-01-14", "au": "2026-12-03", "libelle": "January 14 → December 3, 2026" },
  "limite_generale": "Numbers found in our conversations or estimated with you.",
  "heures": {
    "total": 140,
    "jours_actifs": 95,
    "source": "estimated",
    "limite": "About three one-hour sessions a week, based on the conversations I found."
  },
  "profil": {
    "titre": "Builder-Explorer",
    "niveau": 4,
    "sur": 5,
    "second": "Connector",
    "verdict": "You write your chapters with Claude and check every source before handing them in.",
    "source": "estimated",
    "limite": "Families estimated from the topics of our conversations.",
    "niveau_5": "For level 5, you need a fourth active family, and Orchestrator is the closest.",
    "types": [
      { "id": "batisseur", "nom": "Builder", "outils": "texts, code, visuals", "appels": 80, "actif": true, "description": "You wrote your chapters with me, and redid the diagram for part three twice." },
      { "id": "explorateur", "nom": "Explorer", "outils": "research, reading, comparisons", "appels": 60, "actif": true, "description": "You had me compare your sources before citing them, which saved you two date mistakes." },
      { "id": "connecte", "nom": "Connector", "outils": "files, integrations", "appels": 20, "actif": true },
      { "id": "orchestrateur", "nom": "Orchestrator", "outils": "delegated tasks", "appels": 5, "actif": false,
        "conseil": { "enjeu": "Handing over a whole task, like checking your entire bibliography, would give you hours back, and you only did it five times this year.", "geste": "Hand me the check of all your references at once, with the style to follow.", "prompt": "Here is my full bibliography: check every reference against APA style, fill in what's missing and give me back the clean list with the fixes flagged." } },
      { "id": "planificateur", "nom": "Planner", "outils": "plans before acting", "appels": 4, "actif": false,
        "conseil": { "enjeu": "Making a plan before writing is like sketching before the masonry, and you only did it about four times this year.", "geste": "Before your next chapter, ask for a five-point plan first and approve it.", "prompt": "Before I write the next chapter of my thesis, suggest a five-point plan with what each part needs to prove, and wait for my approval before writing." } },
      { "id": "automatise", "nom": "Automator", "outils": "routines", "appels": 0, "actif": false, "verrouille": true,
        "conseil": { "enjeu": "Every week you rewrite the same progress update by hand, while a template written once would do it almost without you.", "geste": "Write your weekly update template once and keep it to reuse.", "prompt": "Write me a weekly progress update template for my thesis, with what I did, what's blocking and what's next, which I'll give back to you every Monday with my notes." } },
      { "id": "parallele", "nom": "Multitasker", "outils": "several projects at once", "appels": 0, "actif": false, "verrouille": true,
        "conseil": { "enjeu": "You move one chapter at a time, so proofreading and writing get in each other's way at the end of the month.", "geste": "Open one conversation for proofreading and another for writing, each with its own title.", "prompt": "In this conversation we only proofread my finished chapters: for each one, list the sentences to rework and the sources to check, without rewriting anything." } }
    ]
  },
  "projets": {
    "top5": [
      { "nom": "My thesis", "role": "your studies", "heures": 60, "jours": 40, "type": "contenu-ecriture", "secteur": "education" },
      { "nom": "Newsletter", "role": "your product", "heures": 35, "jours": 30, "type": "communication-marketing", "secteur": "associatif" }
    ],
    "source": "estimated",
    "limite": "Hours split according to the number of conversations per project."
  },
  "mois": {
    "classement": [
      { "rang": 1, "mois": "November 2026", "heures": 30, "jours": 18 },
      { "rang": 2, "mois": "October 2026", "heures": 24, "jours": 15 },
      { "rang": 3, "mois": "March 2026", "heures": 15, "jours": 10 }
    ],
    "source": "counted",
    "limite": "Months ranked by the dates of our conversations."
  },
  "aboutis": {
    "total": 6,
    "categories": [
      { "id": "publie", "nom": "Published", "n": 2, "projets": "Thesis, Newsletter" },
      { "id": "en-cours", "nom": "In progress", "n": 2, "projets": "Research paper, Personal website" },
      { "id": "pause", "nom": "On pause", "n": 1, "projets": "Podcast" },
      { "id": "archive", "nom": "Archived", "n": 1, "projets": "Internship report" }
    ],
    "source": "estimated",
    "limite": "Statuses you gave me."
  },
  "rythme": {
    "jour_semaine": "Tuesday",
    "heure_pic": { "heure": "9 pm", "note": "in the evening after work" },
    "jour_pic": { "date": "November 12", "heures": null },
    "plus_longue": { "duree": "3h", "heures": 3, "quand": "on November 12" },
    "serie": { "jours": 9, "sur_jours_actifs": 95 },
    "heures_par_heure": [0, 0, 0, 0, 0, 0, 0, 1, 4, 6, 8, 7, 4, 5, 8, 9, 8, 7, 6, 10, 17, 19, 15, 6],
    "heures_par_jour": { "lundi": 22, "mardi": 30, "mercredi": 21, "jeudi": 25, "vendredi": 18, "samedi": 12, "dimanche": 12 },
    "source": "estimated",
    "limite": "Based on the times of the conversations I found."
  },
  "calendrier": { "n": 95, "serie_max": 9, "jours_actifs": [], "source": "counted" },
  "premier_prompt": { "date": "January 14, 2026", "texte": "Can you help me structure my thesis outline?" },
  "quiz": { "choix": [70, 140, 280], "bonne": 140, "bravo": "Spot on.", "rate": "Not quite, it's about 140 hours." },
  "succes": { "titre": "Your biggest win", "projet": "My thesis", "quoi": "thesis handed in", "texte": "Defended on June 20, with highest honors." },
  "flop": { "n": 1, "court": "project on pause.", "conseil": "Give it a restart date or archive it." },
  "titre_annee": {
    "titre": "learning to delegate",
    "legende": "You started the year doing everything yourself, and you're ending it by handing me whole chapters to proofread. What's left is handing them to me before you write, not only after.",
    "fiche": [
      { "champ": "Status", "valeur": "in progress" },
      { "champ": "Next step", "valeur": "hand over the outline of the next chapter" }
    ],
    "limite": "Based on your story."
  },
  "conclusion": {
    "mettre_en_place": [
      { "titre": "A template for the newsletter", "texte": "Every month you describe the newsletter again, while a template written once would save you from starting over.", "prompt": "Here are my last three issues: pull out the common structure and write it as a template I'll give you every month with my notes." },
      { "titre": "A project for your sources", "texte": "You paste your sources again in every conversation, while a claude.ai project that keeps them all would save you from looking for them.", "prompt": "Help me organize my thesis sources in a claude.ai project: suggest a list per chapter and the instruction to put in the project so you always cite them in the same format." }
    ],
    "limite": "Based on your answers."
  },
  "messages_favoris": { "top": [{ "texte": "yes", "n": 120 }, { "texte": "go ahead", "n": 64 }, { "texte": "shorter", "n": 31 }], "source": "estimated" },
  "contexte": { "brules_milliards": null, "relus_milliards": null, "remplissage_moyen": null, "compactions": null, "fichier": null, "source": "missing" },
  "captures": { "n": 12, "source": "estimated" },
  "personnage": { "titre": "The Detective", "raison": "About 300 of your 900 messages ask a question, ahead of your thank-yous.", "source": "estimated" },
  "manques": ["your thank-yous and your questions", "the exact days of your calendar"],
  "conseils": [
    { "sujet": "projets", "pourquoi": "You come back to your thesis in dozens of conversations, so a project would keep your sources and your instructions in one place." },
    { "sujet": "recherche-approfondie", "pourquoi": "You often compare sources by hand, and Research would give you a cited report in a few minutes." }
  ]
}
```

A few details on the schema: three optional blocks complete the cards if you know them: `modeles.top` (a list of `nom`, `part` in %), `recus` (`merci`, `stp`, `desole`, `raison`, `questions`, `interruptions`, `jurons`) and `ecriture` (`mots_claude`, `mots_toi`, `lignes`, `fichiers`), to be estimated as soon as you have any basis, saying so in their `limite`, rather than left at `null`; `ecriture.fichiers` (the files you created or edited for me) and `compteurs.commits` (my Git commits this year) stay `null` outside Claude Code; `rythme.heures_par_heure` gives twenty-four numbers, my hours with you at each hour of the day from midnight to 11 pm, `rythme.heures_par_jour` my hours per day of the week with the keys `lundi` to `dimanche`, keeping these French keys, and `rythme.plus_longue.heures` the length of my longest session in hours, so that these three fields add up with the total hours, and you estimate them from the dates and times of our conversations while saying so in `rythme.limite`, and only set them to `null` with no basis at all; `messages_favoris.top` gives at most five messages of three words or fewer that I send you most often, in lowercase and without final punctuation, with `n` the number of times I sent each; `contexte.brules_milliards` (all the tokens you consumed, input, output and cache included, in billions), `contexte.relus_milliards` (the ones you re-read from your cache, in billions), `contexte.remplissage_moyen` (the share of your context window filled at the end of a session, in %, on average), `contexte.compactions` (your automatic compactions) and `contexte.fichier` (the name of the file you read most, without its path) stay `null` outside Claude Code, and the page draws “What you do best” and “What you do least well” from the families in `profil.types`, so they have no field of their own; `captures.n` counts the images I pasted into my messages; `personnage.titre` is one of these titles, copied exactly, based on what dominates my messages: “The Rubber Stamp” (yes, ok, go ahead), “The Perfectionist” (fix it, redo), “The Detective” (questions), “The Diplomat” (thanks, please) or “The Volcano” (swearing), and `personnage.raison` gives in one sentence the number that justifies it; these four blocks carry `source` like the others; if you know my tools, `skills.top`, `agents.top` and `connexions.mcp`, `connexions.outils`, `connexions.cli` are lists of `nom`, `n` (the number of calls) and `desc`, which says for each tool what it does, in eight words at most (“reads and edits your Figma designs”); anything you can neither count nor estimate stays `null` or is left out (the `jours` per project or per month, the title's `fiche`, `serie`, `jour_pic`), because the page adapts; `calendrier.jours_actifs` is a list of dates in `YYYY-MM-DD` format that you leave empty if you can't find them (the card then shows only the number of days); `quiz.choix` holds three numbers, the right answer is the total hours, and the other two are half and double of it, rounded; `premier_prompt.date` is free text (“mid-March 2026” works); `flop.n` is the number of projects left on pause; the `prompt` fields are texts I'll paste to you later, so write them as a real, complete request; `niveau_5` is the sentence that says how to reach the next level.

Start right away with the block, since you already have everything you need.
