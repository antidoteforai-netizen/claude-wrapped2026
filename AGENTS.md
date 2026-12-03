# Consignes pour un agent (Codex, ou tout agent qui ne lit pas SKILL.md)

Tu produis un « Wrapped » de l'année de la personne avec son assistant de code, à partir de ses transcripts locaux, et tu n'envoies rien hors de la machine.

## Règles

- Aucun chiffre inventé : chaque valeur vient d'un fichier lu, et chaque valeur introuvable est marquée « non mesurable » avec la raison.
- Rien ne quitte l'ordinateur : pas de déploiement, pas de publication, serveur sur `127.0.0.1` seulement.
- Les textes (verdict, titre, conseils) sont des brouillons que la personne corrige dans `site/data.json`.

## Marche à suivre avec Claude Code

1. `python3 scripts/analyse.py --annee 2026` écrit `site/data.json`.
2. `cd site && python3 -m http.server 5190 --bind 127.0.0.1`, puis ouvrir `http://127.0.0.1:5190/`.
3. Montrer le tableau de contrôle (heures, méthode, projet n° 1, profil, champs non mesurables) avant toute mise en forme.

## Adapter à Codex

Les sessions de Codex ne sont pas rangées dans `~/.claude/projects` et n'ont pas le format JSONL de Claude Code. Pour adapter :

1. Trouve où Codex garde ses sessions sur cette machine (regarde son dossier de configuration dans le dossier personnel) et lis un fichier réel avant d'écrire un parseur : ne code jamais d'après une convention supposée.
2. Écris `scripts/analyse-codex.py` qui produit **le même `site/data.json`** (même schéma, mêmes clés) : c'est le seul contrat avec la page. Les familles d'outils gardent les mêmes identifiants (`batisseur`, `explorateur`, `connecte`, `orchestrateur`, `planificateur`, `automatise`, `parallele`) ; marque « non mesurable » celles que Codex ne distingue pas.
3. Remplace, dans `site/data.json`, les mentions de `cleanupPeriodDays` par la règle de rétention réelle de Codex, si elle existe.
4. Tout ce qui n'a pas d'équivalent (skills, sous-agents, mode plan) reste à 0 avec une limite qui l'explique, plutôt qu'une estimation.

Les conventions de dossier de skills propres à Codex ne sont pas vérifiées ici : si Codex lit un `AGENTS.md` à la racine du projet, ce fichier suffit ; sinon colle son contenu dans la conversation.
