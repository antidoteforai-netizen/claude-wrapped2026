#!/usr/bin/env python3
"""claude-wrapped2026 : lit les transcripts locaux de Claude Code et écrit site/data.json.

Tout se passe sur cette machine : rien n'est envoyé nulle part.
Règle : aucun chiffre inventé. Quand une donnée manque, le champ le dit.

Usage : python3 scripts/analyse.py [--annee 2026] [--projets ~/.claude/projects] [--sortie site/data.json] [--lang en] [--sans-copie]
"""
# Règles d'écriture de tout texte que ce script pose sur la page (les mêmes que la règle 4 de prompt-wrap.md) :
# tutoiement ; idées reliées dans une même phrase (parce que, alors que, si bien que) plutôt qu'une suite de fragments ;
# un fait mesuré dans chaque phrase, avec sa période (« dans tes sessions conservées ») ; ni opposition « pas X, c'est Y »,
# ni liste de trois, ni tiret cadratin, ni capitale, ni slogan ; aucun texte ne redit un autre texte de la page ;
# une donnée que le script ne mesure pas s'omet (clé absente ou None) : elle ne s'écrit jamais 0, « non mesurable »
# ni « à écrire par toi » dans un champ que la page affiche.
import argparse, collections, datetime as dt, glob, json, os, re, shutil, subprocess, sys
from zoneinfo import ZoneInfo

ap = argparse.ArgumentParser()
ap.add_argument("--annee", type=int, default=dt.date.today().year)
ap.add_argument("--projets", default=os.path.expanduser("~/.claude/projects"))
ap.add_argument("--sortie", default=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "site", "data.json"))
ap.add_argument("--fuseau", default="Europe/Paris")
ap.add_argument("--pause", type=int, default=600, help="pause en secondes qui coupe une session (10 min)")
ap.add_argument("--lang", choices=["fr", "en"], default="fr", help="langue des textes du bloc (fr par défaut, en pour la page anglaise)")
ap.add_argument("--sans-copie", action="store_true", help="n'écrit pas le bloc dans le presse-papiers (il reste seulement dans --sortie)")
A = ap.parse_args()
TZ = ZoneInfo(A.fuseau)
EN = A.lang == "en"
# L(français, anglais) : le texte du bloc dans la langue choisie ; les clés du bloc et les identifiants (familles, sujets) ne changent jamais
L = lambda fr_, en_: en_ if EN else fr_
MOIS = L(["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
         ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"])
JOURS = L(["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"])
# les clés de rythme.heures_par_jour restent ces identifiants français dans les deux langues, comme les identifiants des familles
JOURS_ID = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"]
FAMILLES = [("batisseur", L("Bâtisseur", "Builder"), "Edit, Write, Bash", {"Edit", "Write", "Bash", "MultiEdit", "NotebookEdit"}),
            ("explorateur", L("Explorateur", "Explorer"), "Read, Grep, Glob, WebFetch, WebSearch", {"Read", "Grep", "Glob", "WebFetch", "WebSearch", "LS"}),
            ("connecte", L("Connecté", "Connector"), L("serveurs MCP", "MCP servers"), None),
            ("orchestrateur", L("Orchestrateur", "Orchestrator"), "Agent, Skill", {"Agent", "Task", "Skill"}),
            ("planificateur", L("Planificateur", "Planner"), L("mode plan, tâches", "plan mode, tasks"), {"EnterPlanMode", "ExitPlanMode", "TaskCreate", "TaskUpdate", "TodoWrite"}),
            ("automatise", L("Automatisé", "Automator"), "Cron, ScheduleWakeup, Monitor", {"CronCreate", "CronList", "ScheduleWakeup", "Monitor", "Workflow"}),
            ("parallele", L("Parallèle", "Multitasker"), "worktrees", {"EnterWorktree", "ExitWorktree"})]

def parse(t):
    return dt.datetime.fromisoformat(t.replace("Z", "+00:00"))

fichiers = glob.glob(os.path.join(A.projets, "**", "*.jsonl"), recursive=True)
sessions, tools, skills, agents, mcp, cli, exts = [], collections.Counter(), collections.Counter(), collections.Counter(), collections.Counter(), collections.Counter(), collections.Counter()
tok_proj, tok_jour, writes, prompts, premier = collections.Counter(), collections.Counter(), set(), 0, None
# repris de claude-wrapped (nateherkai) : modèles, « reçus », mots et lignes écrits, fichiers touchés
mod_msg, mod_tok, recus = collections.Counter(), collections.Counter(), collections.Counter()
mots_claude, mots_toi, lignes, touches = 0, 0, 0, set()
RECUS = {"merci": r"\b(merci|thanks?|thank you)\b", "stp": r"\b(s'il (te|vous) pla[iî]t|stp|svp|please)\b", "desole": r"\b(d[ée]sol[ée]e?s?|sorry)\b", "jurons": r"\b(putain|merde|bordel|fuck|shit|wtf)\b"}
RAISON = re.compile(r"(you'?re absolutely right|tu as (tout à fait |parfaitement |entièrement )?raison|vous avez (tout à fait |parfaitement )?raison)", re.I)
CLI = {"node", "npm", "pnpm", "npx", "yarn", "bun", "python", "python3", "pip", "gh", "git", "vercel", "curl", "ffmpeg", "docker", "cargo", "go", "make", "claude", "base", "rtk", "jq"}
# une réponse de Claude s'écrit en plusieurs lignes du transcript (une par bloc de contenu) qui répètent le même usage : chaque message (message.id)
# ne compte qu'une fois, en ajoutant seulement ce qui dépasse ce qui a déjà été compté pour lui
USAGE = ("input_tokens", "output_tokens", "cache_read_input_tokens", "cache_creation_input_tokens")
deja_compte = {}
# messages favoris, contexte relu, fichier le plus lu, images collées et compactions automatiques (cartes du chantier M)
courts, lus, images, cache_relu, compactions = collections.Counter(), collections.Counter(), 0, 0, 0
# la fenêtre de contexte en fin de session (retouche du 2026-12-04) : pour chaque session principale, la taille du contexte envoyé au dernier tour
# (input + cache relu + cache écrit, les valeurs entières du champ usage), rapportée à la fenêtre du modèle : un million de tokens si un tour de la
# session l'a dépassé, sinon deux cent mille ; la moyenne de ces parts donne le remplissage moyen, et rien n'est inventé si aucune session n'en a
remplissages = []
# le personnage de l'année : les « oui » et les « vas-y » (messages courts), les demandes de correction (dans les douze premiers mots)
OUI = {"oui", "ouais", "ouaip", "ok", "okay", "oki", "d'accord", "dac", "yes", "yep", "yeah", "ye", "yup", "sure", "parfait", "perfect", "super", "top", "nickel", "great",
       "cool", "valide", "validé", "go", "vas-y", "vasy", "continue", "continuer", "suite", "next", "push", "lance", "fonce", "proceed", "allez"}
FIX = re.compile(r"\b(corrige[rsz]?|fix(e[sd])?|refais|r[ée]essaie|retry|try again|toujours pas|still (not|broken)|marche pas|fonctionne pas|doesn'?t work|not working|bug(g[ée]e?s?)?|cass[ée]e?s?|broken)\b", re.I)
oui_n, fix_n = 0, 0
for f in fichiers:
    sub = "/subagents/" in f
    ts, cwd = [], None
    ctx_fin, ctx_max = 0, 0
    for line in open(f, errors="ignore"):
        try:
            o = json.loads(line)
        except Exception:
            continue
        if o.get("type") == "system" and o.get("subtype") == "compact_boundary" and str(o.get("timestamp", "")).startswith(str(A.annee)):
            if (o.get("compactMetadata") or {}).get("trigger") == "auto":
                compactions += 1
            continue
        if o.get("type") not in ("user", "assistant") or not o.get("timestamp"):
            continue
        try:
            t = parse(o["timestamp"])
        except Exception:
            continue
        if t.year != A.annee:
            continue
        ts.append(t)
        cwd = cwd or o.get("cwd")
        m = o.get("message") or {}
        c = m.get("content")
        if o["type"] == "user" and not sub and not o.get("isMeta") and not o.get("isSidechain"):
            # les images collées dans le prompt (un bloc image au premier niveau, jamais celles que renvoie un outil)
            if isinstance(c, list):
                images += sum(1 for x in c if isinstance(x, dict) and x.get("type") == "image")
            txt = c if isinstance(c, str) else " ".join(x.get("text", "") for x in c if isinstance(x, dict) and x.get("type") == "text") if isinstance(c, list) else ""
            if txt.strip() and not txt.lstrip().startswith("<") and not (isinstance(c, list) and any(isinstance(x, dict) and x.get("type") == "tool_result" for x in c)):
                prompts += 1
                mots_toi += len(txt.split())
                # un message court : trois mots au plus, en minuscules, sans la ponctuation finale, ni commande, ni adresse, ni note entre crochets
                court_ = re.sub(r"[\s.!?…,;:]+$", "", re.sub(r"\s+", " ", txt.strip().lower()))
                if court_ and len(court_.split()) <= 3 and not court_.startswith(("/", "[", "!")) and not re.search(r"https?://|www\.", court_):
                    courts[court_] += 1
                    if OUI & set(re.split(r"[\s,]+", court_)):
                        oui_n += 1
                if FIX.search(" ".join(txt.split()[:12])):
                    fix_n += 1
                for k, rx in RECUS.items():
                    if re.search(rx, txt, re.I):
                        recus[k] += 1
                if "?" in txt:
                    recus["questions"] += 1
                if "[Request interrupted by user" in txt:
                    recus["interruptions"] += 1
                if premier is None or t < premier[0]:
                    premier = (t, txt.strip().split("\n")[0][:160], cwd)
        if o["type"] == "assistant":
            u = m.get("usage") or {}
            ctx_tour = sum((u.get(k) or 0) for k in ("input_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"))
            if ctx_tour > 0 and not sub:
                ctx_fin, ctx_max = ctx_tour, max(ctx_max, ctx_tour)
            mid = m.get("id") or o.get("uuid") or id(o)
            nouveau = mid not in deja_compte
            vu = deja_compte.setdefault(mid, {})
            n = 0
            for k in USAGE:
                v = u.get(k) or 0
                d = max(0, v - vu.get(k, 0))
                vu[k] = max(v, vu.get(k, 0))
                n += d
                if k == "cache_read_input_tokens":
                    cache_relu += d
            proj = os.path.basename((cwd or "").rstrip("/")) or L("(sans dossier)", "(no folder)")
            tok_proj[proj] += n
            tok_jour[t.astimezone(TZ).date().isoformat()] += n
            mdl = m.get("model") or ""
            if mdl and not mdl.startswith("<"):
                mod_msg[mdl] += 1 if nouveau else 0
                mod_tok[mdl] += n
            for x in (c or []) if isinstance(c, list) else []:
                if isinstance(x, dict) and x.get("type") == "text" and not sub:
                    mots_claude += len(x.get("text", "").split())
                    if RAISON.search(x.get("text", "")):
                        recus["raison"] += 1
            for x in (c or []) if isinstance(c, list) else []:
                if not (isinstance(x, dict) and x.get("type") == "tool_use"):
                    continue
                name, inp = x.get("name", ""), x.get("input") or {}
                tools[name] += 1
                if name == "Skill":
                    skills[inp.get("skill", "?")] += 1
                if name in ("Agent", "Task"):
                    agents[inp.get("subagent_type", "general-purpose")] += 1
                if name.startswith("mcp__"):
                    mcp[name.split("__")[1].replace("claude_ai_", "")] += 1
                if name == "Write" and inp.get("file_path"):
                    writes.add(inp["file_path"])
                # le fichier le plus lu : seulement son nom de base, jamais le chemin
                if name == "Read" and inp.get("file_path"):
                    lus[os.path.basename(str(inp["file_path"]).rstrip("/"))] += 1
                if name in ("Write", "Edit", "MultiEdit") and inp.get("file_path"):
                    touches.add(inp["file_path"])
                    if name == "Write":
                        lignes += (inp.get("content") or "").count("\n") + 1
                    elif name == "Edit":
                        lignes += (inp.get("new_string") or "").count("\n") + 1
                    else:
                        lignes += sum((e.get("new_string") or "").count("\n") + 1 for e in inp.get("edits") or [] if isinstance(e, dict))
                if name == "Bash":
                    cmd = re.sub(r"^(cd\s+\S+\s*(&&|;)\s*)+", "", (inp.get("command") or "").strip())
                    w = cmd.split()
                    if w and w[0] in CLI:
                        cli[w[0]] += 1
    if ts:
        sessions.append((sorted(ts), sub, cwd))
    if ctx_fin > 0 and not sub:
        remplissages.append(min(1.0, ctx_fin / (1_000_000 if ctx_max > 200_000 else 200_000)))

if not sessions:
    sys.exit(L(f"Aucun transcript de {A.annee} dans {A.projets}.", f"No {A.annee} transcript in {A.projets}."))
for w in writes:
    exts[os.path.splitext(w)[1].lower() or "(aucune)"] += 1

# segments actifs fusionnés entre sessions parallèles, pauses > A.pause coupées
seg = []
for ts, _, _ in sessions:
    a = prev = ts[0]
    for t in ts[1:]:
        if (t - prev).total_seconds() > A.pause:
            seg.append((a, prev)); a = t
        prev = t
    seg.append((a, prev))
seg.sort(); fus = []
for a, b in seg:
    if fus and a <= fus[-1][1]:
        fus[-1] = (fus[-1][0], max(fus[-1][1], b))
    else:
        fus.append((a, b))
total_h = sum((b - a).total_seconds() for a, b in fus) / 3600
par_jour, par_heure, par_dow = collections.defaultdict(float), collections.defaultdict(float), collections.defaultdict(float)
for a, b in fus:
    t = a
    while t < b:
        loc = t.astimezone(TZ)
        nxt = min(b, loc.replace(minute=0, second=0, microsecond=0) + dt.timedelta(hours=1))
        d = (nxt - t).total_seconds() / 3600
        par_jour[loc.date().isoformat()] += d; par_heure[loc.hour] += d; par_dow[loc.weekday()] += d
        t = nxt
plus_long = max(fus, key=lambda s: s[1] - s[0])
# historique des prompts (~/.claude/history.jsonl) : il survit à la purge des transcripts, donc il rend les jours anciens et la vraie première demande
hist_jours = set()
hist = os.path.join(os.path.dirname(A.projets.rstrip("/")), "history.jsonl")
if os.path.isfile(hist):
    for line in open(hist, errors="ignore"):
        try:
            o = json.loads(line)
            t = dt.datetime.fromtimestamp(int(o.get("timestamp", 0)) / 1000, tz=dt.timezone.utc)
        except Exception:
            continue
        if t.year != A.annee:
            continue
        hist_jours.add(t.astimezone(TZ).date().isoformat())
        txt = str(o.get("display") or "").strip()
        if txt and not txt.startswith("/") and (premier is None or t < premier[0]):
            premier = (t, txt.split("\n")[0][:160], o.get("project"))
jours = sorted(set(par_jour) | set(tok_jour) | hist_jours)
best = cur = 1; fin = jours[0]
for a, b in zip(jours, jours[1:]):
    cur = cur + 1 if (dt.date.fromisoformat(b) - dt.date.fromisoformat(a)).days == 1 else 1
    if cur > best: best, fin = cur, b
fmt = lambda iso: L(f"{int(iso[8:10])} {MOIS[int(iso[5:7]) - 1]}", f"{MOIS[int(iso[5:7]) - 1]} {int(iso[8:10])}")
fr = lambda n: f"{n:,.0f}" if EN else f"{n:,.0f}".replace(",", "\u00a0")
# « 9 pm », « 12 am » : l'heure à l'anglaise ; « 21 h » en français
heure_txt = lambda h: L(f"{h} h", f"{h % 12 or 12} {'am' if h < 12 else 'pm'}")
jour_pic = max(par_jour, key=par_jour.get)
heure_pic = max(par_heure, key=par_heure.get)
jour_tok = max(tok_jour, key=tok_jour.get)
total_tok = sum(tok_proj.values())
top5 = tok_proj.most_common(5)
mois_tok = collections.Counter()
for j, n in tok_jour.items():
    mois_tok[j[:7]] += n
mois_jours = collections.Counter(j[:7] for j in jours)

# familles de profil
fam = []
for fid, nom, outils, names in FAMILLES:
    n = sum(mcp.values()) if names is None else sum(tools[x] for x in names)
    fam.append({"id": fid, "nom": nom, "outils": outils, "appels": n})
mx = max(f["appels"] for f in fam) or 1
for f in fam:
    f["actif"] = f["appels"] >= 0.1 * mx
    f["verrouille"] = f["appels"] == 0
actifs = [f for f in fam if f["actif"]]
niveau = min(5, 1 + len(actifs))  # même règle que prompt-wrap.md : 1, plus un par famille active, jusqu'à 5
seuil = -(-mx // 10)  # 10 % de la famille la plus forte, arrondi au-dessus
appels = sum(tools.values())
CONSEILS = {
    "orchestrateur": ("Un sous-agent est un collègue à qui tu confies une tâche entière sans encombrer ta conversation.", "Confie ta prochaine tâche longue à un sous-agent, et choisis un agent spécialisé quand il en existe un.", "Explique-moi en mots simples ce qu'un sous-agent et un skill changent dans Claude Code, liste mes agents et skills disponibles (dossiers .claude/agents et .claude/skills, et les globaux), et pour chacun la situation exacte où l'appeler. Propose un plan en trois étapes avec un « Fini quand : » vérifiable, puis attends mon accord."),
    "planificateur": ("Le mode plan est le croquis qu'on fait avant la maçonnerie.", "Ouvre le mode plan avant ton prochain chantier de plus d'une heure, et fais valider ton « Fini quand : » avant la première ligne de code.", "Explique-moi en mots simples ce que le mode plan de Claude Code change par rapport à coder tout de suite. Choisis mon prochain chantier de plus d'une heure, entre en mode plan, écris le plan en étapes courtes avec un « Fini quand : » vérifiable, et attends ma validation avant de toucher au code."),
    "automatise": ("Une boucle marche comme un minuteur de cuisine qui te rappelle pendant que tu fais autre chose.", "Confie à /loop ou à /schedule la tâche que tu relances le plus souvent à la main.", "Explique-moi en mots simples la différence entre /loop et /schedule dans Claude Code. Liste les trois gestes que je refais le plus souvent à la main d'après mes sessions récentes, dis lequel des deux mécanismes convient à chacun, avec le risque s'il tourne sans moi, et mets en place seulement le premier après mon accord."),
    "parallele": ("Un worktree est une deuxième copie du chantier dans une pièce à part, si bien que deux sessions avancent sans se marcher dessus.", "Lance claude --worktree dès qu'une deuxième session touche le même dépôt.", "Je veux apprendre à travailler avec les worktrees dans Claude Code. Explique-moi en mots simples ce qu'est un worktree Git, ce que change l'option claude --worktree, et les pièges (branches à fusionner, dépendances). Vérifie git worktree list dans mon dépôt, propose un exercice de dix minutes dans un dossier jetable avec un « Fini quand : » vérifiable, puis guide-moi quand je dis go."),
    "explorateur": ("Explorer revient à faire lire la carte à Claude avant qu'il creuse.", "Demande à Claude de lire le projet et de chercher ce qui existe avant d'écrire.", "Avant tout chantier, demande-moi le fichier d'entrée du projet, lis-le, puis cherche dans le code ce qui existe déjà avant d'écrire une ligne. Montre-moi ce que tu as trouvé et attends mon accord."),
    "batisseur": ("Bâtir, ici, veut dire laisser Claude écrire et lancer le code lui-même.", "Laisse Claude écrire et exécuter un petit chantier, avec un test qui vérifie le résultat.", "Montre-moi comment te laisser écrire et exécuter du code en sécurité dans Claude Code : quelles permissions accorder, comment vérifier par des tests, et un premier petit chantier pour essayer."),
    "connecte": ("Un serveur MCP est une prise sur laquelle Claude branche ton navigateur, tes notes ou tes données.", "Branche un premier serveur MCP utile à ton projet principal, le navigateur ou tes notes.", "Explique-moi ce qu'est un serveur MCP dans Claude Code, liste ceux qui me seraient utiles d'après mes projets, et guide-moi pour en brancher un seul, le plus utile, avec une vérification à la fin."),
}
CONSEILS_EN = {
    "orchestrateur": ("A subagent is a coworker you hand a whole task to without cluttering your conversation.", "Hand your next long task to a subagent, and pick a specialized agent when one exists.", "Explain to me in plain words what a subagent and a skill change in Claude Code, list my available agents and skills (the .claude/agents and .claude/skills folders, plus the global ones), and for each one the exact situation to call it in. Suggest a three-step plan with a checkable “Done when:”, then wait for my go-ahead."),
    "planificateur": ("Plan mode is the sketch you make before the masonry.", "Open plan mode before your next project that takes more than an hour, and get your “Done when:” approved before the first line of code.", "Explain to me in plain words what Claude Code's plan mode changes compared with coding right away. Pick my next project that takes more than an hour, enter plan mode, write the plan in short steps with a checkable “Done when:”, and wait for my approval before touching the code."),
    "automatise": ("A loop works like a kitchen timer that reminds you while you do something else.", "Hand the task you restart by hand most often to /loop or /schedule.", "Explain to me in plain words the difference between /loop and /schedule in Claude Code. List the three things I redo by hand most often according to my recent sessions, say which of the two mechanisms fits each one, with the risk if it runs without me, and set up only the first one after my go-ahead."),
    "parallele": ("A worktree is a second copy of the project in a separate room, so two sessions move forward without stepping on each other.", "Run claude --worktree as soon as a second session touches the same repository.", "I want to learn to work with worktrees in Claude Code. Explain to me in plain words what a Git worktree is, what the claude --worktree option changes, and the pitfalls (branches to merge, dependencies). Check git worktree list in my repository, suggest a ten-minute exercise in a throwaway folder with a checkable “Done when:”, then guide me when I say go."),
    "explorateur": ("Exploring means having Claude read the map before it starts digging.", "Ask Claude to read the project and look for what already exists before writing.", "Before any project, ask me for the project's entry file, read it, then search the code for what already exists before writing a single line. Show me what you found and wait for my go-ahead."),
    "batisseur": ("Building, here, means letting Claude write and run the code itself.", "Let Claude write and run a small project, with a test that checks the result.", "Show me how to safely let you write and run code in Claude Code: which permissions to grant, how to check with tests, and a first small project to try it on."),
    "connecte": ("An MCP server is a plug Claude uses to connect your browser, your notes or your data.", "Connect a first MCP server that's useful for your main project, the browser or your notes.", "Explain to me what an MCP server is in Claude Code, list the ones that would be useful to me based on my projects, and guide me through connecting just one, the most useful, with a check at the end."),
}
if EN:
    CONSEILS = CONSEILS_EN
for f in fam:
    if not f["actif"]:
        e, g, pr = CONSEILS[f["id"]]
        chiffre = (L(f"Dans tes sessions conservées, cette famille ne pèse que {fr(f['appels'])} appels d'outils sur {fr(appels)}.", f"In your saved sessions, this family only accounts for {fr(f['appels'])} tool calls out of {fr(appels)}.")
                   if f["appels"] else L("Claude ne l'a jamais utilisée dans tes sessions conservées.", "Claude never used it in your saved sessions."))
        f["conseil"] = {"enjeu": f"{e} {chiffre}", "geste": g, "prompt": pr}
# le verdict décrit les deux familles les plus fortes, le niveau suivant nomme la famille en retrait la plus proche de son seuil
# relu au skill humanizer (2026-12-04) : un geste concret par famille, sans paire de verbes plaquée, et les deux familles reliées par « et »
FAIT = {"batisseur": "laisses Claude écrire et lancer ton code", "explorateur": "lui fais lire ton projet avant qu'il écrive",
        "connecte": "le branches sur tes outils avec des serveurs MCP", "orchestrateur": "lui confies des tâches entières",
        "planificateur": "prépares un plan avant d'agir", "automatise": "laisses des routines tourner sans toi",
        "parallele": "mènes plusieurs chantiers en même temps"}
FAIT_EN = {"batisseur": "let Claude write and run your code", "explorateur": "have it read your project before it writes",
           "connecte": "plug it into your tools with MCP servers", "orchestrateur": "hand it whole tasks",
           "planificateur": "make a plan before acting", "automatise": "let routines run without you",
           "parallele": "run several projects at the same time"}
tri = sorted(actifs, key=lambda f: -f["appels"])
verdict = (("You " + " and ".join(FAIT_EN[f["id"]] for f in tri[:2]) + ".") if EN else ("Tu " + " et tu ".join(FAIT[f["id"]] for f in tri[:2]) + ".")) if tri else ""
retrait = sorted((f for f in fam if not f["actif"]), key=lambda f: -f["appels"])
niveau_5 = (L(f"Pour passer au niveau {niveau + 1}, il te faut une famille active de plus, et la famille {retrait[0]['nom']} "
              f"est la plus proche, à {fr(retrait[0]['appels'])} appels sur les {fr(seuil)} qu'il lui faut.",
              f"To reach level {niveau + 1}, you need one more active family, and {retrait[0]['nom']} "
              f"is the closest, at {fr(retrait[0]['appels'])} calls out of the {fr(seuil)} it needs.")
            if niveau < 5 and retrait else L("Tu es au niveau 5, le plus haut du wrap.", "You're at level 5, the highest in the wrap."))
titre_profil = "-".join(f["nom"] for f in tri[:2]) or L("Curieux", "Curious")
second = tri[2]["nom"] if len(tri) > 2 else None

# conseils pour passer au niveau supérieur : des sujets pris dans la liste fermée de prompt-wrap.md (les clés de api/conseils-liens.js du site),
# proposés d'après ce que les transcripts ne montrent pas, chacun avec un « pourquoi » d'une phrase que Claude peut réécrire, sans aucune adresse web
dossiers = {cwd for _, _, cwd in sessions if cwd and os.path.isdir(cwd)}
def a_un_claude_md(d):
    while d and d not in ("/", os.path.expanduser("~")):
        if os.path.isfile(os.path.join(d, "CLAUDE.md")) or os.path.isfile(os.path.join(d, ".claude", "CLAUDE.md")):
            return True
        d = os.path.dirname(d)
    return False
sans_claude_md = [d for d in dossiers if not a_un_claude_md(d)]
pistes = []
if not skills:
    pistes.append(("skills-claude-code", L("Aucune skill n'apparaît dans tes sessions conservées, alors qu'une skill transformerait une procédure que tu répètes en commande que Claude suit seul.", "No skill shows up in your saved sessions, while a skill would turn a procedure you repeat into a command Claude follows on its own.")))
if not mcp:
    pistes.append(("mcp", L(f"Aucun serveur MCP ne sert dans tes {fr(prompts)} prompts conservés, si bien que Claude ne va jamais chercher l'information lui-même dans tes outils.", f"No MCP server is used in your {fr(prompts)} saved prompts, so Claude never fetches information from your tools by itself.")))
if not sum(tools[x] for x in ("EnterPlanMode", "ExitPlanMode")):
    pistes.append(("mode-plan", L("Tu n'as jamais ouvert le mode plan dans tes sessions conservées, alors qu'il te laisserait corriger la démarche de Claude avant qu'il touche à tes fichiers.", "You never opened plan mode in your saved sessions, while it would let you correct Claude's approach before it touches your files.")))
if not agents:
    pistes.append(("sous-agents", L("Aucun sous-agent ne travaille dans tes sessions conservées, alors qu'il explorerait pour toi sans encombrer ta conversation principale.", "No subagent works in your saved sessions, while one would explore for you without cluttering your main conversation.")))
if sans_claude_md:
    pistes.append(("claude-md", L(f"{len(sans_claude_md)} de tes dossiers de travail n'ont pas de fichier CLAUDE.md, si bien que Claude y redécouvre tes règles à chaque session.", f"{len(sans_claude_md)} of your working folders have no CLAUDE.md file, so Claude rediscovers your rules there every session.")))
if not sum(tools[x] for x in ("EnterWorktree", "ExitWorktree")) and len(dossiers) > 1:
    pistes.append(("worktrees", L(f"Tu travailles dans {len(dossiers)} dossiers sans aucun worktree, alors que chaque session aurait sa propre copie et ne marcherait plus sur l'autre.", f"You work in {len(dossiers)} folders without a single worktree, while each session could have its own copy and stop stepping on the other.")))
for sujet, pourquoi in (("bonnes-pratiques-claude-code", L(f"Tes {fr(prompts)} prompts de l'année passent par Claude Code, et quelques habitudes, comme lui donner un test à lancer, t'épargneraient des allers-retours.", f"Your {fr(prompts)} prompts this year go through Claude Code, and a few habits, like giving it a test to run, would save you some back-and-forth.")),
                        ("hooks", L("Les hooks ne laissent aucune trace dans tes transcripts, alors vérifie s'il te manque un geste automatique, comme formater après chaque modification.", "Hooks leave no trace in your transcripts, so check whether you're missing an automatic step, like formatting after each edit."))):
    if len(pistes) >= 3:
        break
    pistes.append((sujet, pourquoi))
conseils = [{"sujet": s, "pourquoi": p} for s, p in pistes[:5]]

commits = 0
depots = set()
for _, _, cwd in sessions:
    d = cwd
    while d and d != "/" and d not in depots:
        if os.path.isdir(os.path.join(d, ".git")):
            depots.add(d); break
        d = os.path.dirname(d)
for d in depots:
    try:
        commits += int(subprocess.run(["git", "-C", d, "rev-list", "--count", f"--since={A.annee}-01-01", "HEAD"], capture_output=True, text=True, timeout=20).stdout.strip() or 0)
    except Exception:
        pass

n1 = top5[0] if top5 else ("(aucun)", 0)
part1 = round(100 * n1[1] / total_tok) if total_tok else 0
periode = L(f"{fmt(jours[0])} → {fmt(jours[-1])} {A.annee}", f"{fmt(jours[0])} → {fmt(jours[-1])}, {A.annee}")
limite = L("Claude Code efface les transcripts plus anciens que son réglage cleanupPeriodDays, 30 jours par défaut, si bien que ce Wrapped ne voit que ce qui reste sur le disque.",
           "Claude Code deletes transcripts older than its cleanupPeriodDays setting, 30 days by default, so this Wrapped only sees what's left on disk.")
pr_purge = L("Mon réglage cleanupPeriodDays dans ~/.claude/settings.json purge mes transcripts Claude Code. Explique-moi en une phrase ce que je perds, ouvre le fichier, passe la valeur à 400 sans toucher au reste, montre-moi le diff avant d'écrire, et dis-moi comment vérifier dans quinze jours que les anciens transcripts sont toujours là.",
             "My cleanupPeriodDays setting in ~/.claude/settings.json purges my Claude Code transcripts. Explain in one sentence what I'm losing, open the file, set the value to 400 without touching anything else, show me the diff before writing, and tell me how to check in two weeks that the old transcripts are still there.")
# ce que fait chaque outil, en huit mots au plus : la description du front matter des skills et des agents installés
# (~/.claude/skills/<nom>/SKILL.md, ~/.claude/agents/<nom>.md, puis les dossiers .claude des projets ouverts dans les sessions),
# coupée à 70 caractères, sinon ce petit dictionnaire des outils connus, sinon rien
DESC = {
    "bash": "lance des commandes dans ton terminal", "read": "lit un fichier de ton projet", "edit": "modifie un fichier existant", "multiedit": "modifie plusieurs passages d'un fichier",
    "write": "crée ou réécrit un fichier", "grep": "cherche un mot dans tes fichiers", "glob": "retrouve des fichiers par leur nom", "ls": "liste le contenu d'un dossier",
    "webfetch": "lit une page web pour toi", "websearch": "cherche sur le web", "agent": "confie une tâche à un sous-agent", "task": "confie une tâche à un sous-agent",
    "skill": "charge un savoir-faire rangé en skill", "todowrite": "tient ta liste de tâches", "toolsearch": "trouve l'outil qu'il lui faut", "notebookedit": "modifie un notebook Jupyter",
    "general-purpose": "l'agent à tout faire de Claude Code", "explore": "explore ton code sans le modifier", "plan": "prépare un plan avant d'agir",
    "playwright": "pilote un navigateur pour tester tes pages", "figma": "lit et modifie tes maquettes Figma", "github": "parle à tes dépôts GitHub", "notion": "lit et écrit dans Notion",
    "airtable": "lit et remplit tes bases Airtable", "slack": "lit et envoie des messages Slack", "gmail": "lit et prépare tes e-mails", "google drive": "ouvre tes fichiers Google Drive",
    "linear": "suit tes tickets Linear", "supabase": "gère ta base Supabase", "vercel": "déploie et surveille tes sites Vercel", "context7": "va chercher la doc à jour",
    "node": "exécute du JavaScript", "python3": "exécute des scripts Python", "python": "exécute des scripts Python", "pip": "installe des paquets Python", "npm": "installe et lance des paquets JavaScript",
    "pnpm": "installe et lance des paquets JavaScript", "npx": "lance un outil JavaScript sans l'installer", "yarn": "installe et lance des paquets JavaScript", "bun": "lance et installe du JavaScript",
    "git": "garde l'historique de ton code", "gh": "gère GitHub depuis le terminal", "curl": "interroge une adresse web", "claude": "lance Claude Code en ligne de commande",
    "ffmpeg": "convertit et découpe tes vidéos", "docker": "fait tourner des conteneurs", "jq": "lit et filtre du JSON", "make": "enchaîne les étapes d'un build", "cargo": "compile et lance du Rust", "go": "compile et lance du Go",
}
if EN:
    DESC.update({
        "bash": "runs commands in your terminal", "read": "reads a file in your project", "edit": "edits an existing file", "multiedit": "edits several parts of a file",
        "write": "creates or rewrites a file", "grep": "searches for a word in your files", "glob": "finds files by their name", "ls": "lists what's in a folder",
        "webfetch": "reads a web page for you", "websearch": "searches the web", "agent": "hands a task to a subagent", "task": "hands a task to a subagent",
        "skill": "loads know-how stored as a skill", "todowrite": "keeps your task list", "toolsearch": "finds the tool it needs", "notebookedit": "edits a Jupyter notebook",
        "general-purpose": "Claude Code's all-purpose agent", "explore": "explores your code without changing it", "plan": "makes a plan before acting",
        "playwright": "drives a browser to test your pages", "figma": "reads and edits your Figma designs", "github": "talks to your GitHub repositories", "notion": "reads and writes in Notion",
        "airtable": "reads and fills your Airtable bases", "slack": "reads and sends Slack messages", "gmail": "reads and drafts your emails", "google drive": "opens your Google Drive files",
        "linear": "tracks your Linear tickets", "supabase": "manages your Supabase database", "vercel": "deploys and monitors your Vercel sites", "context7": "fetches up-to-date docs",
        "node": "runs JavaScript", "python3": "runs Python scripts", "python": "runs Python scripts", "pip": "installs Python packages", "npm": "installs and runs JavaScript packages",
        "pnpm": "installs and runs JavaScript packages", "npx": "runs a JavaScript tool without installing it", "yarn": "installs and runs JavaScript packages", "bun": "runs and installs JavaScript",
        "git": "keeps your code's history", "gh": "manages GitHub from the terminal", "curl": "queries a web address", "claude": "runs Claude Code from the command line",
        "ffmpeg": "converts and cuts your videos", "docker": "runs containers", "jq": "reads and filters JSON", "make": "chains the steps of a build", "cargo": "builds and runs Rust", "go": "builds and runs Go",
    })
MCP_CONNUS = ["playwright", "figma", "github", "notion", "airtable", "slack", "gmail", "google drive", "linear", "supabase", "vercel", "context7"]
RACINES = [os.path.expanduser("~/.claude")]
for _, _, cwd in sessions:
    d = cwd
    while d and d not in ("/", os.path.expanduser("~")) and len(RACINES) < 40:
        r = os.path.join(d, ".claude")
        if r not in RACINES and os.path.isdir(r):
            RACINES.append(r)
        d = os.path.dirname(d)

def front_description(chemin):
    try:
        t = open(chemin, encoding="utf-8").read()
    except OSError:
        return ""
    if not t.startswith("---"):
        return ""
    fin = t.find("\n---", 3)
    if fin < 0:
        return ""
    lignes = t[3:fin].splitlines()
    for i, l in enumerate(lignes):
        m = re.match(r"^description\s*:\s*(.*)$", l)
        if not m:
            continue
        v = m.group(1).strip()
        if v in ("", "|", ">", "|-", ">-", "|+", ">+"):
            suite = []
            for l2 in lignes[i + 1:]:
                if l2.strip() and not l2.startswith((" ", "\t")):
                    break
                suite.append(l2.strip())
            v = " ".join(x for x in suite if x)
        return v.strip().strip("'\"")
    return ""

def court(texte, n=70):
    texte = re.sub(r"\s+", " ", texte).strip()
    phrase = re.split(r"(?<=[.!?])\s", texte)[0]
    if len(phrase) <= n:
        return phrase.rstrip(".")
    return texte[:n - 1].rsplit(" ", 1)[0].rstrip(",;:") + "…"

def desc_skill(nom):
    k = nom.split(":")[-1]
    d = next((x for x in (front_description(os.path.join(r, "skills", k, "SKILL.md")) for r in RACINES) if x), "")
    return court(d) if d else DESC.get(k.lower(), "")

def desc_agent(nom):
    d = next((x for x in (front_description(os.path.join(r, "agents", nom + ".md")) for r in RACINES) if x), "")
    return court(d) if d else DESC.get(nom.lower(), "")

def desc_mcp(nom):
    n = nom.lower().replace("_", " ").replace("-", " ")
    return DESC.get(n, "") or next((DESC[k] for k in MCP_CONNUS if k in n), "")

def avec_desc(nom, n, d):
    return {"nom": nom, "n": n, **({"desc": d} if d else {})}

# chaque bloc porte source (« compté » : tout ici vient des fichiers) et une limite d'une phrase qui dit comment le chiffre a été obtenu,
# comme le demande prompt-wrap.md ; ce que le script ne sait pas mesurer est listé dans « manques » au lieu d'être écrit à 0
C = L("compté", "counted")
virgule = lambda x: f"{x:.1f}" if EN else f"{x:.1f}".replace(".", ",")
D = {
    "_lisezmoi": "Généré par claude-wrapped2026/scripts/analyse.py à partir des transcripts locaux. Corrige librement les textes ; les chiffres viennent des fichiers. Le bloc conseils propose des sujets d'après ce que tes transcripts ne montrent pas : gardes-en trois à cinq, pris tels quels dans la liste de site/prompt-wrap.md, et réécris chaque pourquoi en une phrase qui tutoie, sans aucune adresse web.",
    "interface": "Claude Code",
    "voit": "les transcripts encore sur le disque" + (" et l'historique de tes prompts" if hist_jours else ""),
    "periode": {"du": jours[0], "au": jours[-1], "libelle": periode},
    "limite_generale": limite,
    "heures": {"total": round(total_h, 1), "somme_brute": round(sum((ts[-1] - ts[0]).total_seconds() for ts, _, _ in sessions) / 3600, 1), "tokens_milliards": round(total_tok / 1e9, 2), "jours_actifs": len(jours), "source": C, "limite": "Les sessions parallèles et les sous-agents comptent une seule fois, et une pause de plus de dix minutes coupe la session.", "prompt": pr_purge},
    "profil": {"titre": titre_profil, "niveau": niveau, "sur": 5, **({"second": second} if second else {}), "verdict": verdict, "ratio_outils_par_prompt": round(appels / prompts) if prompts else 0, "prompts": prompts, "appels_outils": appels, "source": C, "limite": "Les hooks, la mémoire et le mode non interactif ne laissent pas de trace fiable dans un transcript, et le niveau vaut 1, plus un par famille qui dépasse 10 % de la plus forte, jusqu'à 5.", "types": fam, "niveau_5": niveau_5},
    "projets": {"top5": [{"nom": n, "tokens_milliards": round(v / 1e9, 2)} for n, v in top5], "source": C, "limite": "Classés par tokens de chaque dossier de travail, parce que les heures par projet ne se mesurent pas quand plusieurs projets partagent une session.", "prompt": f"Mon projet n° 1, {n1[0]}, pèse {part1} % de mes tokens Claude cette année. Lis sa mémoire de projet et dis-moi quel livrable visible il a produit ; propose ce qui devrait prendre sa place si la réponse est « aucun »."},
    "mois": {"classement": [{"rang": i + 1, "mois": f"{MOIS[int(m[5:7]) - 1]} {m[:4]}", "tokens_milliards": round(v / 1e9, 2), "jours": mois_jours[m]} for i, (m, v) in enumerate(mois_tok.most_common(3))], "source": C, "limite": "Classement par tokens, faute d'heures par mois."},
    "skills": {"top": [avec_desc(k, v, desc_skill(k)) for k, v in skills.most_common(5)], "source": C, "limite": "Skills et agents comptés dans tes transcripts conservés."},
    "agents": {"top": [avec_desc(k, v, desc_agent(k)) for k, v in agents.most_common(5)], "source": C},
    "connexions": {"mcp": [avec_desc(k, v, desc_mcp(k)) for k, v in mcp.most_common(7)], "outils": [avec_desc(k, v, DESC.get(k.lower(), "")) for k, v in tools.most_common(7) if not k.startswith("mcp__")], "cli": [avec_desc(k, v, DESC.get(k.lower(), "")) for k, v in cli.most_common(8)], "total_mcp": sum(mcp.values()), "serveurs_mcp": len(mcp), "source": C, "limite": "Compté dans tes transcripts conservés d'après le nom de chaque outil et le premier mot de chaque commande, et seules les commandes connues du script sont classées."},
    "rythme": {"jour_pic": {"date": fmt(jour_pic), "heures": round(par_jour[jour_pic], 1)}, "heure_pic": {"heure": f"{heure_pic} h", "note": f"avec {virgule(par_heure[heure_pic])} h cumulées"}, "plus_longue": {"duree": f"{int((plus_long[1] - plus_long[0]).total_seconds() // 3600)} h {int((plus_long[1] - plus_long[0]).total_seconds() % 3600 // 60):02d}", "heures": round((plus_long[1] - plus_long[0]).total_seconds() / 3600, 1), "quand": f"le {fmt(plus_long[0].astimezone(TZ).date().isoformat())}"}, "serie": {"jours": best, "fin": fmt(fin), "sur_jours_actifs": len(jours)}, "jour_semaine": JOURS[max(par_dow, key=par_dow.get)], "jour_record_tokens": {"date": fmt(jour_tok)}, "heures_par_heure": {str(h): round(par_heure.get(h, 0), 2) for h in range(24)}, "heures_par_jour": {JOURS_ID[i]: round(par_dow.get(i, 0), 2) for i in range(7)}, "source": C, "limite": "Mesuré sur les transcripts conservés, en heure locale."},
    "titre_annee": {"titre": f"l'année de {n1[0]}", "legende": f"{n1[0]} a pris {part1} % de tes tokens, plus que tout autre projet.", "fiche": ([{"champ": "Stack dominante", "valeur": ", ".join(f"{k} ({v})" for k, v in exts.most_common(3))}] if exts else []) + [{"champ": "Fichiers écrits", "valeur": str(len(writes))}], "source": C, "limite": "Calculé sur les tokens par dossier et les fichiers écrits."},
    "conclusion": {"mettre_en_place": [{"titre": "Garder tes transcripts", "texte": "Passe `cleanupPeriodDays` à 400 dans `~/.claude/settings.json`, sinon le prochain Wrapped sera aussi court que celui-ci.", "prompt": pr_purge}], "objectifs_fixes": [], "objectifs_a_definir": [{"nom": n, "prompt": f"Le projet {n} est actif dans mes sessions. Résume en trois lignes où il en est d'après ses fichiers, puis propose un objectif en une phrase avec une échéance, ou sa mise en pause avec la raison."} for n, _ in top5[:3]], "a_definir_note": "Aucun registre ne donne tes objectifs, alors voici tes trois projets les plus actifs à cadrer.", "recommandations": [{"titre": "Montrer ce que tu construis", "texte": "Le prochain Wrapped comptera ce qui est en ligne et montré à quelqu'un, alors vérifie ce que tes trois projets les plus actifs montrent déjà.", "prompt": "Pour chacun de mes trois projets les plus actifs, dis-moi ce qui est visible par quelqu'un d'autre que moi aujourd'hui, et le plus petit geste pour le rendre visible s'il ne l'est pas."}], "limite": "Proposé d'après tes transcripts Claude Code."},
    "compteurs": {"commits": commits, "skills": len(skills), "fichiers_ecrits": len(writes), "titre": "Ce que tes sessions comptent", "lignes": [["skills utilisés", len(skills)], ["fichiers écrits", len(writes)]], "source": C, "limite": "Commits comptés par git dans les dépôts ouverts pendant tes sessions, depuis janvier."},
    "calendrier": {"jours_actifs": jours, "n": len(jours), "serie_max": best, "serie_fin": fin, "source": C, "limite": "Jours vus dans tes transcripts" + (" et dans l'historique de tes prompts." if hist_jours else ".")},
    "quiz": {"question": "Combien d'heures crois-tu avoir passées avec Claude ?", "choix": sorted({round(total_h / 2), round(total_h, 1), round(total_h * 2)}), "bonne": round(total_h, 1), "bravo": "Dans le mille.", "rate": f"Raté, c'est {virgule(total_h)} h, avec les sessions parallèles comptées une seule fois."},
    "manques": ["tes projets publiés, en pause ou archivés, parce qu'aucun registre ne les donne", "ton plus gros succès et ton projet en pause, que Claude complète d'après ta mémoire"],
}
# --lang en : les mêmes chiffres, les textes du bloc en anglais (les clés et les identifiants ne bougent pas)
if EN:
    duree = plus_long[1] - plus_long[0]
    D["_lisezmoi"] = "Generated by claude-wrapped2026/scripts/analyse.py from your local transcripts. Edit the texts freely; the numbers come from the files. The conseils block suggests topics based on what your transcripts don't show: keep three to five of them, taken exactly from the list in site/prompt-wrap-en.md, and rewrite each pourquoi as one sentence addressed to you, with no web address."
    D["voit"] = "the transcripts still on disk" + (" and your prompt history" if hist_jours else "")
    D["heures"]["limite"] = "Parallel sessions and subagents count only once, and a pause of more than ten minutes ends a session."
    D["profil"]["limite"] = "Hooks, memory and non-interactive mode leave no reliable trace in a transcript, and the level is 1, plus one per family above 10% of the strongest one, up to 5."
    D["projets"]["limite"] = "Ranked by the tokens of each working folder, because hours per project can't be measured when several projects share a session."
    D["projets"]["prompt"] = f"My number one project, {n1[0]}, accounts for {part1}% of my Claude tokens this year. Read its project memory and tell me what visible deliverable it produced; suggest what should take its place if the answer is “none”."
    D["mois"]["limite"] = "Ranked by tokens, since there are no hours per month."
    D["skills"]["limite"] = "Skills and agents counted in your saved transcripts."
    D["connexions"]["limite"] = "Counted in your saved transcripts from the name of each tool and the first word of each command, and only the commands the script knows are ranked."
    D["rythme"].update({"heure_pic": {"heure": heure_txt(heure_pic), "note": f"with {virgule(par_heure[heure_pic])}h in total"}, "plus_longue": {"duree": f"{int(duree.total_seconds() // 3600)}h {int(duree.total_seconds() % 3600 // 60):02d}m", "heures": round(duree.total_seconds() / 3600, 1), "quand": f"on {fmt(plus_long[0].astimezone(TZ).date().isoformat())}"}, "limite": "Measured on your saved transcripts, in local time."})
    D["titre_annee"] = {"titre": f"the year of {n1[0]}", "legende": f"{n1[0]} took {part1}% of your tokens, more than any other project.", "fiche": ([{"champ": "Main stack", "valeur": ", ".join(f"{k} ({v})" for k, v in exts.most_common(3))}] if exts else []) + [{"champ": "Files written", "valeur": str(len(writes))}], "source": C, "limite": "Calculated from tokens per folder and files written."}
    D["conclusion"] = {"mettre_en_place": [{"titre": "Keep your transcripts", "texte": "Set `cleanupPeriodDays` to 400 in `~/.claude/settings.json`, or next year's Wrapped will be as short as this one.", "prompt": pr_purge}], "objectifs_fixes": [], "objectifs_a_definir": [{"nom": n, "prompt": f"The {n} project is active in my sessions. Sum up in three lines where it stands based on its files, then suggest a one-sentence goal with a deadline, or putting it on pause with the reason."} for n, _ in top5[:3]], "a_definir_note": "No log gives your goals, so here are your three most active projects to frame.", "recommandations": [{"titre": "Show what you build", "texte": "Next year's Wrapped will count what's online and shown to someone, so check what your three most active projects already show.", "prompt": "For each of my three most active projects, tell me what's visible to someone other than me today, and the smallest step to make it visible if it isn't."}], "limite": "Suggested from your Claude Code transcripts."}
    D["compteurs"].update({"titre": "What your sessions count", "lignes": [["skills used", len(skills)], ["files written", len(writes)]], "limite": "Commits counted by git in the repositories opened during your sessions, since January."})
    D["calendrier"]["limite"] = "Days seen in your transcripts" + (" and in your prompt history." if hist_jours else ".")
    D["quiz"].update({"question": "How many hours do you think you spent with Claude?", "bravo": "Spot on.", "rate": f"Missed, it's {virgule(total_h)}h, with parallel sessions counted once."})
    D["manques"] = ["your published, paused or archived projects, because no log gives them", "your biggest win and your paused project, which Claude fills in from its memory"]
if premier:
    D["premier_prompt"] = {"date": f"{fmt(premier[0].astimezone(TZ).date().isoformat())} {A.annee}, {premier[0].astimezone(TZ).strftime('%H h %M')}", "texte": premier[1], "contexte": f"dans {os.path.basename((premier[2] or '').rstrip('/')) or 'un dossier inconnu'}", "source": C, "limite": "Premier message du plus ancien transcript conservé ou de l'historique de tes prompts, pas forcément ton tout premier de l'année."}
    if EN:
        t1 = premier[0].astimezone(TZ)
        D["premier_prompt"].update({"date": f"{fmt(t1.date().isoformat())}, {A.annee}, {t1.hour % 12 or 12}:{t1.minute:02d} {'am' if t1.hour < 12 else 'pm'}", "contexte": f"in {os.path.basename((premier[2] or '').rstrip('/')) or 'an unknown folder'}", "limite": "First message of the oldest saved transcript or of your prompt history, not necessarily your very first one of the year."})
os.makedirs(os.path.dirname(A.sortie), exist_ok=True)
tot_mod = sum(mod_msg.values()) or 1
D["modeles"] = {"top": [{"nom": k, "messages": v, "tokens_milliards": round(mod_tok[k] / 1e9, 2), "part": round(100 * v / tot_mod)} for k, v in mod_msg.most_common(4)], "source": C, "limite": L("Lu dans le champ model des réponses de Claude.", "Read from the model field of Claude's answers.")}
D["recus"] = {k: recus.get(k, 0) for k in ("merci", "stp", "desole", "raison", "questions", "interruptions", "jurons")}
D["recus"].update({"source": C, "limite": L("Mots cherchés dans tes prompts et dans les réponses de Claude, en français et en anglais.", "Words searched for in your prompts and in Claude's answers, in French and in English.")})
D["ecriture"] = {"mots_claude": mots_claude, "mots_toi": mots_toi, "lignes": lignes, "fichiers": len(touches), "source": C, "limite": L("Compté dans le texte des réponses, de tes prompts et des fichiers écrits.", "Counted in the text of the answers, of your prompts and of the files written.")}
hp = heure_pic
D["rythme"]["horaire"] = (("mostly at night" if hp < 5 or hp >= 23 else "mostly early in the morning" if hp < 9 else "mostly in the morning" if hp < 12 else "mostly in the afternoon" if hp < 18 else "mostly in the evening") if EN
                          else "plutôt la nuit" if hp < 5 or hp >= 23 else "plutôt tôt le matin" if hp < 9 else "plutôt le matin" if hp < 12 else "plutôt l'après-midi" if hp < 18 else "plutôt le soir")
D["conseils"] = conseils
# les cartes du chantier M : messages favoris, contexte relu, images collées et personnage de l'année ; un bloc sans donnée s'omet et rejoint « manques »
favoris = [{"texte": t, "n": n} for t, n in courts.most_common(5) if n >= 2]
if len(favoris) >= 3:
    D["messages_favoris"] = {"top": favoris, "source": C, "limite": L("Messages de trois mots au plus, comptés dans tes prompts conservés, en minuscules et sans la ponctuation finale.", "Messages of three words or fewer, counted in your saved prompts, in lowercase and without the final punctuation.")}
else:
    D["manques"].append(L("tes messages favoris, parce que trop peu de messages courts reviennent dans tes sessions conservées", "your favorite messages, because too few short messages come back in your saved sessions"))
if cache_relu or total_tok:
    fichier = lus.most_common(1)[0] if lus else None
    D["contexte"] = {"brules_milliards": round(total_tok / 1e9, 2), "relus_milliards": round(cache_relu / 1e9, 2), "fichier": fichier[0] if fichier else None, **({"lectures": fichier[1]} if fichier else {}), **({"compactions": compactions} if compactions else {}),
                     **({"remplissage_moyen": round(100 * sum(remplissages) / len(remplissages)), "sessions_mesurees": len(remplissages)} if remplissages else {}),
                     "source": C, "limite": L("Tokens brûlés : la somme des quatre compteurs du champ usage (entrée, sortie, cache relu, cache écrit), comptés une fois par message ; tokens relus : le seul cache relu ; remplissage : le contexte du dernier tour de chaque session principale rapporté à la fenêtre du modèle (un million si un tour l'a dépassé, sinon deux cent mille), en moyenne ; fichier le plus ouvert par l'outil Read, d'après son seul nom.",
                                              "Tokens burned: the sum of the four usage counters (input, output, cache read, cache written), counted once per message; tokens re-read: the cache read alone; fill: the context of the last turn of each main session divided by the model's window (one million if a turn went past it, otherwise two hundred thousand), averaged; the file most often opened by the Read tool, by its name only.")}
D["captures"] = {"n": images, "source": C, "limite": L("Images collées dans tes prompts, sans celles que renvoient les outils.", "Images pasted into your prompts, not counting the ones tools send back.")}
# le personnage : la catégorie de messages la plus nombreuse, avec un ordre fixe en cas d'égalité ; la raison cite son chiffre et celui de la suivante
CATS = [("oui-oui", oui_n, L("Oui-Oui", "The Rubber Stamp"), L("disent « oui » ou « vas-y »", "say “yes” or “go ahead”"), L("« oui »", "yeses")),
        ("perfectionniste", fix_n, L("Le Perfectionniste", "The Perfectionist"), L("commencent par une correction", "start with a fix"), L("corrections", "fixes")),
        ("enqueteur", recus["questions"], L("L'Enquêteur", "The Detective"), L("posent une question", "ask a question"), L("questions", "questions")),
        ("diplomate", recus["merci"] + recus["stp"], L("Le Diplomate", "The Diplomat"), L("disent merci ou s'il te plaît", "say thanks or please"), L("mercis et s'il te plaît", "thank-yous and pleases")),
        ("volcan", recus["jurons"], L("Le Volcan", "The Volcano"), L("contiennent un juron", "contain a swear word"), L("jurons", "swear words"))]
rang = sorted(CATS, key=lambda c: -c[1])
if prompts and rang[0][1]:
    (pid, pn, ptitre, pdit, _), suivant = rang[0], rang[1]
    devant = (L(f", devant tes {fr(suivant[1])} {suivant[4]}", f", ahead of your {fr(suivant[1])} {suivant[4]}") if suivant[1] else "")
    D["personnage"] = {"id": pid, "titre": ptitre, "raison": L(f"{fr(pn)} de tes {fr(prompts)} messages {pdit}{devant}.", f"{fr(pn)} of your {fr(prompts)} messages {pdit}{devant}."), "source": C,
                       "limite": L("Le titre suit la catégorie la plus nombreuse dans tes prompts conservés : messages courts d'accord, corrections, questions, politesse ou jurons.",
                                   "The title follows the largest category in your saved prompts: short approvals, fixes, questions, politeness or swearing.")}
bloc = json.dumps(D, ensure_ascii=False, indent=2)
with open(A.sortie, "w", encoding="utf-8") as f:
    f.write(bloc)
# le bloc part aussi dans le presse-papiers, pour qu'il ne reste qu'à le coller dans la page : pbcopy (macOS), clip (Windows), wl-copy ou xclip (Linux)
copie = False
for cmd, octets in [] if A.sans_copie else ((["pbcopy"], bloc.encode("utf-8")), (["clip"], ("\ufeff" + bloc).encode("utf-16-le")), (["wl-copy"], bloc.encode("utf-8")), (["xclip", "-selection", "clipboard"], bloc.encode("utf-8"))):
    if shutil.which(cmd[0]):
        try:
            subprocess.run(cmd, input=octets, timeout=10, check=True, capture_output=True)
            copie = True
            break
        except Exception:
            pass
print(L(f"OK : {A.sortie} · {len(fichiers)} transcripts · {total_h:.1f} h · {len(jours)} jours · projet n° 1 {n1[0]}", f"OK: {A.sortie} · {len(fichiers)} transcripts · {total_h:.1f} h · {len(jours)} days · project no. 1 {n1[0]}"))
print(L(f"Ton bloc est copié : colle-le dans la page avec Cmd+V (ou Ctrl+V). Il est aussi dans {A.sortie}.", f"Your block is copied: paste it into the page with Cmd+V (or Ctrl+V). It's also in {A.sortie}.") if copie
      else L(f"Ton bloc est dans {A.sortie} : importe ce fichier dans la page avec « Importer wrap.json ».", f"Your block is in {A.sortie}: import this file into the page with “Import wrap.json”."))
