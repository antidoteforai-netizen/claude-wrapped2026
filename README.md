# Claude Wrapped 2026

**Ce dépôt ne récolte aucune donnée, et ce produit n'est pas en partenariat avec Anthropic**, l'éditeur de Claude : projet personnel, indépendant, en code ouvert. La version hébergée sur opaline.design demande ton e-mail pour t'envoyer ton résultat et compte les visites sans cookie, détail dans « Vie privée et indépendance ».

Ton année avec Claude, en chiffres mesurés et en treize cartes à partager : heures, projets, profil, rythme, skills et serveurs MCP, un flop assumé, des conseils pour ce que tu n'utilises pas encore, et un export PNG ou PDF des cartes au format story. Rien ne quitte ton ordinateur.

Page publique, avec un exemple fictif et le bouton « Je crée mon Wrapped » : [opaline.design/ressources/claudewrapped](https://opaline.design/ressources/claudewrapped/). English summary at the end.

![aperçu de la page](docs/apercu.png)

## Trois façons de faire le tien, selon le Claude que tu utilises

| Tu utilises | Ce qui est mesuré | Comment |
|---|---|---|
| Claude dans l'app, sur le site, sur ton téléphone ou dans Chrome | heures, mois, rythme, première demande, d'après les dates de tes messages | ton export de données, déposé dans la page |
| Claude Code (terminal, VS Code, Cursor, JetBrains) | tout : heures, projets, outils, serveurs MCP, skills, agents, rythme | le script, lancé par le prompt ou à la main |
| N'importe quel Claude, sans fichier | rien n'est mesuré, Claude estime et le dit | le prompt clé en main |

### Avec ton export claude.ai, sans code

1. Dans Claude, demande ton export : Réglages → Confidentialité → Exporter les données. Un zip arrive par e-mail.
2. Ouvre la [page en ligne](https://opaline.design/ressources/claudewrapped/), clique sur « Je crée mon Wrapped » et dépose le zip (ou son `conversations.json`). La page lit les dates de tes messages dans ton navigateur, le fichier ne quitte pas ton appareil, et ta page s'affiche avec tes heures, tes mois, ton rythme et ta première demande.
3. Pour le profil, les projets aboutis, le titre de l'année et le plan, la page te prépare un prompt qui emporte ton bloc mesuré : colle-le dans Claude, puis colle le bloc complet qu'il te rend.

### Avec le prompt, sans fichier

1. Ouvre la page et clique sur « Je crée mon Wrapped ».
2. Copie le prompt (il est aussi dans [`site/prompt-wrap.md`](site/prompt-wrap.md)) et colle-le dans une nouvelle conversation Claude, sur claude.ai, dans l'app ou dans Claude Code.
3. Clé en main par défaut : il te rend un bloc JSON sans te questionner, estimé et annoncé comme tel. Écris-lui « interview » pour répondre toi-même. Colle le bloc dans la boîte, et ta page s'affiche.

Le bloc est gardé dans le stockage local de ton navigateur, sur ton appareil. Il n'est envoyé nulle part, et un clic sur « Revenir à l'exemple » l'efface.

### Avec Claude Code, mesuré sur tes transcripts

```bash
git clone https://github.com/antidoteforai-netizen/claude-wrapped2026 ~/.claude/skills/claude-wrapped2026
python3 ~/.claude/skills/claude-wrapped2026/scripts/analyse.py --annee 2026
cd ~/.claude/skills/claude-wrapped2026/site && python3 -m http.server 5190 --bind 127.0.0.1
```

Puis ouvre `http://127.0.0.1:5190/`. Python 3.9 ou plus, aucune dépendance. Dans une session Claude Code, `/claude-wrapped2026` fait la même chose et te montre le tableau de contrôle avant la mise en forme. Le fichier `AGENTS.md` décrit la marche à suivre pour un agent qui ne lit pas les skills Claude Code.

## Ce qui est mesuré par le script

| Donnée | Source | Limite |
|---|---|---|
| Heures | horodatages des messages, sessions parallèles fusionnées, pauses de plus de 10 min coupées | seulement les transcripts encore sur le disque |
| Projets, mois | tokens par dossier de travail et par mois, chaque réponse comptée une fois même quand le transcript la répète sur plusieurs lignes | les dollars restent à 0 sans grille de prix |
| Profil | sept familles d'outils, noms de la doc Claude Code | les hooks et la mémoire ne se mesurent pas |
| Rythme | jour et heure de pic, plus longue session, série de jours, répartition par heure | heure locale (`--fuseau`) |
| Skills, agents, MCP, CLI | appels d'outils | les commandes hors liste ne sont pas classées |
| Modèles | champ `model` de chaque réponse de Claude, part des échanges | les sous-agents comptent aussi |
| Reçus | merci, s'il te plaît, désolé, questions, interruptions dans tes prompts ; « tu as raison » dans les réponses | recherche de mots en français et en anglais, pas une lecture du sens |
| Mots et code | mots de Claude et des tiens, lignes écrites par les outils Write et Edit, fichiers touchés | les lignes comptent aussi les réécritures |
| Messages favoris | tes messages de trois mots au plus, en minuscules et sans la ponctuation finale, les cinq plus envoyés (deux fois au moins) | la carte attend trois messages qui reviennent |
| Contexte relu | tokens `cache_read` des réponses, fichier le plus ouvert par l'outil Read (son nom seul), compactions automatiques | le nom du fichier, jamais son chemin |
| Images collées | blocs image de tes prompts | sans les images que renvoient les outils |
| Personnage | la catégorie la plus nombreuse : messages courts d'accord, corrections, questions, politesse ou jurons | cinq titres fixes, choisis par le nombre et non par le sens |
| Jours anciens | `~/.claude/history.jsonl`, qui garde tes prompts après la purge des transcripts | il donne les jours et la première demande, pas les heures |

Claude Code purge les transcripts plus anciens que `cleanupPeriodDays` (30 jours par défaut). Pour un vrai Wrapped l'an prochain, passe cette valeur à 400 dans `~/.claude/settings.json` : la page le rappelle, avec un prompt prêt à copier.

## Le fichier de données

Tout est dans `site/data.json` : le script l'écrit, le prompt d'interview en produit un équivalent, et la page le lit. Chaque section est optionnelle : une clé absente masque la section correspondante au lieu de casser la page. Les textes (verdict, titre de l'année, conseils, prompts) sont des brouillons à réécrire à ta façon ; les chiffres ne bougent pas. Le `data.json` du dépôt est un exemple fictif marqué `exemple: true` : avec cette clé, la page se présente comme une vitrine de l'outil tant que personne n'a collé son Wrapped ; sans elle, elle affiche directement l'année décrite.

## Héberger la page ailleurs

Le dossier `site/` est statique : copie-le tel quel sur n'importe quel hébergeur de fichiers. La page ne marche pas en `file://` (elle lit `data.json` et `prompt-wrap.md` en `fetch`), il lui faut un serveur, même local.

## Design

La page est composée sur crème, encre et vert acide, avec des sections à fond fixe qui se superposent au défilement, des titres en Overused Grotesk en minuscules et le texte en Apfel Grotezk (licences libres), et des images tirées de vraies cartes exportées. Le slider des cartes suit le pointeur, les animations respectent `prefers-reduced-motion`, les cartes se parcourent au clavier, et l'export PNG se fait dans le navigateur.

## Vie privée et indépendance

- Le script lit `~/.claude/projects` et écrit un seul fichier, `site/data.json`. Le serveur n'écoute que sur `127.0.0.1`.
- Le Wrapped collé reste dans le stockage local du navigateur et n'est envoyé nulle part, et la page n'a pas de mesure d'audience. La copie de ce dépôt n'envoie rien du tout. La version hébergée sur opaline.design demande un e-mail pour ouvrir le Wrapped, et y envoie ton résultat (tes chiffres clés, tes sujets de conseils et tes cartes, une image par carte avec un PDF qui les rassemble), avec des cases facultatives pour le reste : c'est la balise `<meta name="lead-endpoint">` qui l'active, et elle est absente ici.
- Relis `data.json` avant de partager une carte : le premier prompt de l'année y figure en clair.
- Projet personnel d'[Opaline Mustière](https://opaline.design), sans lien ni partenariat avec Anthropic, qui édite Claude. « Claude » est une marque d'Anthropic.

Licence MIT.

## English

A yearly recap of your time with Claude: hours, projects, profile, rhythm, and story-sized cards to export as PNG or PDF. The page speaks French and English (the FR / EN switcher in the header, or `?lang=en` in the address). Two paths: paste the interview prompt from `site/prompt-wrap-en.md` into a new Claude conversation and paste the JSON it returns into the page, or run `scripts/analyse.py --lang en` on your local Claude Code transcripts. Nothing leaves your machine: the page stores your data in your browser's local storage only, collects nothing, and this is a personal project with no affiliation to Anthropic. MIT licensed.

## Crédits

Les mesures des modèles, des « reçus », des mots écrits et la lecture de `history.jsonl` reprennent des idées de [claude-wrapped](https://github.com/nateherkai/claude-wrapped) de Nate Herk (licence MIT), réécrites ici en Python ; aucun code n'en est copié.
