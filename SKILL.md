---
name: claude-wrapped2026
description: Génère un « Wrapped » annuel de l'usage de Claude Code (heures, projets, profil, rythme, skills, MCP, conseils et cartes à partager) à partir des transcripts locaux, sans rien envoyer hors de la machine. Use when the user asks for a Claude Wrapped, a yearly recap of their Claude Code usage, "/claude-wrapped2026", or stats about their sessions. Do not use to publish anything.
---

# claude-wrapped2026

Un Wrapped de l'année avec Claude Code, calculé sur cette machine à partir de `~/.claude/projects/**/*.jsonl`, et rendu dans une page locale avec douze cartes à exporter en PNG ou en PDF.

## Règles

1. **Aucun chiffre inventé.** Tout vient du script ; quand une donnée manque, le fichier le dit (« non mesurable ») et la page l'affiche tel quel.
2. **Rien ne sort de la machine.** Ni les transcripts, ni les prompts, ni les chiffres. Le serveur écoute sur `127.0.0.1` seulement, et le skill ne déploie ni ne publie rien.
3. **Les textes sont des brouillons.** Verdict, titre de l'année, conseils : la personne les corrige dans `site/data.json`, les chiffres ne bougent pas.
4. **Dire la limite de la purge.** Claude Code supprime les transcripts plus anciens que `cleanupPeriodDays` (30 jours par défaut) : le wrap ne couvre que ce qui reste, et la page le rappelle.

## Marche à suivre

1. Lancer l'analyse : `python3 scripts/analyse.py --annee 2026` (options : `--projets` pour un autre dossier, `--fuseau Europe/Paris`, `--sortie`, `--lang en` pour un bloc en anglais, `--sans-copie` pour ne pas toucher au presse-papiers). Le script écrit `site/data.json` et affiche une ligne de contrôle (nombre de transcripts, heures, jours, projet n° 1).
2. Servir la page : `cd site && python3 -m http.server 5190 --bind 127.0.0.1`, puis ouvrir `http://127.0.0.1:5190/`. La page ne marche pas en `file://` (elle lit `data.json` en `fetch`).
3. Montrer à la personne le tableau de contrôle avant toute mise en forme : heures, méthode, projet n° 1, profil, et chaque champ « non mesurable » avec sa raison.
4. Si la personne a un registre de projets (statuts, objectifs, revenus), compléter `aboutis`, `conclusion.objectifs_fixes` et `compteurs` à la main ou par un script à elle : le schéma est dans `site/data.json`.
5. Exporter depuis la section « Tes cartes à partager » : PNG 1080 × 1920 carte par carte, ou PDF une carte par page via la boîte d'impression.

## Ce que le script mesure, et comment

- **Heures** : messages horodatés, sessions parallèles et sous-agents fusionnés, pauses de plus de 10 minutes coupées.
- **Profil** : sept familles d'outils nommées comme dans la doc de Claude Code (Bâtisseur, Explorateur, Connecté, Orchestrateur, Planificateur, Automatisé, Parallèle). Une famille est active au-dessus de 10 % de la plus forte. Niveau : 1 + une par famille active, +1 au-delà de 15 appels d'outils par prompt, plafonné à 5.
- **Projets et mois** : tokens (`message.usage`) par dossier de travail et par mois.
- **Rythme** : jour de pic, heure de pic, plus longue session d'une traite, série de jours consécutifs, répartition par heure.
- **Boîte à outils** : skills, sous-agents, serveurs MCP, outils intégrés, commandes de terminal.
- **Cartes du chantier M** : les messages favoris (trois mots au plus, cinq au plus), les tokens relus depuis le cache avec le fichier le plus lu (son nom seul), les images collées et le personnage de l'année (Oui-Oui, Le Perfectionniste, L'Enquêteur, Le Diplomate ou Le Volcan, d'après la catégorie de messages la plus nombreuse).
- **Non mesurables sans autre source** : les dollars (pas de grille de prix), les statuts « publié » ou « archivé », les objectifs, les heures par projet quand plusieurs projets partagent une session.

## Pour chaque famille à 0 appel

La page affiche l'enjeu en mots simples, le geste à faire, et un bouton qui copie un prompt prêt à coller dans une nouvelle session pour ouvrir ce chantier. Ne pas retirer ces blocs : c'est la partie du wrap qui sert à progresser.
