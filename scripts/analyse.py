#!/usr/bin/env python3
"""claude-wrapped2026 : lit les transcripts locaux de Claude Code et écrit site/data.json.

Tout se passe sur cette machine : rien n'est envoyé nulle part.
Règle : aucun chiffre inventé. Quand une donnée manque, le champ le dit.

Usage : python3 scripts/analyse.py [--annee 2026] [--projets ~/.claude/projects] [--sortie site/data.json]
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
A = ap.parse_args()
TZ = ZoneInfo(A.fuseau)
MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"]
FAMILLES = [("batisseur", "Bâtisseur", "Edit, Write, Bash", {"Edit", "Write", "Bash", "MultiEdit", "NotebookEdit"}),
            ("explorateur", "Explorateur", "Read, Grep, Glob, WebFetch, WebSearch", {"Read", "Grep", "Glob", "WebFetch", "WebSearch", "LS"}),
            ("connecte", "Connecté", "serveurs MCP", None),
            ("orchestrateur", "Orchestrateur", "Agent, Skill", {"Agent", "Task", "Skill"}),
            ("planificateur", "Planificateur", "mode plan, tâches", {"EnterPlanMode", "ExitPlanMode", "TaskCreate", "TaskUpdate", "TodoWrite"}),
            ("automatise", "Automatisé", "Cron, ScheduleWakeup, Monitor", {"CronCreate", "CronList", "ScheduleWakeup", "Monitor", "Workflow"}),
            ("parallele", "Parallèle", "worktrees", {"EnterWorktree", "ExitWorktree"})]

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
for f in fichiers:
    sub = "/subagents/" in f
    ts, cwd = [], None
    for line in open(f, errors="ignore"):
        try:
            o = json.loads(line)
        except Exception:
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
            txt = c if isinstance(c, str) else " ".join(x.get("text", "") for x in c if isinstance(x, dict) and x.get("type") == "text") if isinstance(c, list) else ""
            if txt.strip() and not txt.lstrip().startswith("<") and not (isinstance(c, list) and any(isinstance(x, dict) and x.get("type") == "tool_result" for x in c)):
                prompts += 1
                mots_toi += len(txt.split())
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
            n = sum(u.get(k, 0) for k in ("input_tokens", "output_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"))
            proj = os.path.basename((cwd or "").rstrip("/")) or "(sans dossier)"
            tok_proj[proj] += n
            tok_jour[t.astimezone(TZ).date().isoformat()] += n
            mdl = m.get("model") or ""
            if mdl and not mdl.startswith("<"):
                mod_msg[mdl] += 1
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

if not sessions:
    sys.exit(f"Aucun transcript de {A.annee} dans {A.projets}.")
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
fmt = lambda iso: f"{int(iso[8:10])} {MOIS[int(iso[5:7]) - 1]}"
fr = lambda n: f"{n:,.0f}".replace(",", " ")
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
for f in fam:
    if not f["actif"]:
        e, g, pr = CONSEILS[f["id"]]
        chiffre = (f"Dans tes sessions conservées, cette famille ne pèse que {fr(f['appels'])} appels d'outils sur {fr(appels)}."
                   if f["appels"] else "Claude ne l'a jamais utilisée dans tes sessions conservées.")
        f["conseil"] = {"enjeu": f"{e} {chiffre}", "geste": g, "prompt": pr}
# le verdict décrit les deux familles les plus fortes, le niveau suivant nomme la famille en retrait la plus proche de son seuil
# relu au skill humanizer (2026-12-04) : un geste concret par famille, sans paire de verbes plaquée, et les deux familles reliées par « et »
FAIT = {"batisseur": "laisses Claude écrire et lancer ton code", "explorateur": "lui fais lire ton projet avant qu'il écrive",
        "connecte": "le branches sur tes outils avec des serveurs MCP", "orchestrateur": "lui confies des tâches entières",
        "planificateur": "prépares un plan avant d'agir", "automatise": "laisses des routines tourner sans toi",
        "parallele": "mènes plusieurs chantiers en même temps"}
tri = sorted(actifs, key=lambda f: -f["appels"])
verdict = ("Tu " + " et tu ".join(FAIT[f["id"]] for f in tri[:2]) + ".") if tri else ""
retrait = sorted((f for f in fam if not f["actif"]), key=lambda f: -f["appels"])
niveau_5 = (f"Pour passer au niveau {niveau + 1}, il te faut une famille active de plus, et la famille {retrait[0]['nom']} "
            f"est la plus proche, à {fr(retrait[0]['appels'])} appels sur les {fr(seuil)} qu'il lui faut."
            if niveau < 5 and retrait else "Tu es au niveau 5, le plus haut du wrap.")
titre_profil = "-".join(f["nom"] for f in tri[:2]) or "Curieux"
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
    pistes.append(("skills-claude-code", "Aucune skill n'apparaît dans tes sessions conservées, alors qu'une skill transformerait une procédure que tu répètes en commande que Claude suit seul."))
if not mcp:
    pistes.append(("mcp", f"Aucun serveur MCP ne sert dans tes {fr(prompts)} prompts conservés, si bien que Claude ne va jamais chercher l'information lui-même dans tes outils."))
if not sum(tools[x] for x in ("EnterPlanMode", "ExitPlanMode")):
    pistes.append(("mode-plan", "Tu n'as jamais ouvert le mode plan dans tes sessions conservées, alors qu'il te laisserait corriger la démarche de Claude avant qu'il touche à tes fichiers."))
if not agents:
    pistes.append(("sous-agents", "Aucun sous-agent ne travaille dans tes sessions conservées, alors qu'il explorerait pour toi sans encombrer ta conversation principale."))
if sans_claude_md:
    pistes.append(("claude-md", f"{len(sans_claude_md)} de tes dossiers de travail n'ont pas de fichier CLAUDE.md, si bien que Claude y redécouvre tes règles à chaque session."))
if not sum(tools[x] for x in ("EnterWorktree", "ExitWorktree")) and len(dossiers) > 1:
    pistes.append(("worktrees", f"Tu travailles dans {len(dossiers)} dossiers sans aucun worktree, alors que chaque session aurait sa propre copie et ne marcherait plus sur l'autre."))
for sujet, pourquoi in (("bonnes-pratiques-claude-code", f"Tes {fr(prompts)} prompts de l'année passent par Claude Code, et quelques habitudes, comme lui donner un test à lancer, t'épargneraient des allers-retours."),
                        ("hooks", "Les hooks ne laissent aucune trace dans tes transcripts, alors vérifie s'il te manque un geste automatique, comme formater après chaque modification.")):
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
periode = f"{fmt(jours[0])} → {fmt(jours[-1])} {A.annee}"
limite = "Claude Code efface les transcripts plus anciens que son réglage cleanupPeriodDays, 30 jours par défaut, si bien que ce wrap ne voit que ce qui reste sur le disque."
pr_purge = "Mon réglage cleanupPeriodDays dans ~/.claude/settings.json purge mes transcripts Claude Code. Explique-moi en une phrase ce que je perds, ouvre le fichier, passe la valeur à 400 sans toucher au reste, montre-moi le diff avant d'écrire, et dis-moi comment vérifier dans quinze jours que les anciens transcripts sont toujours là."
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
C = "compté"
virgule = lambda x: f"{x:.1f}".replace(".", ",")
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
    "connexions": {"mcp": [avec_desc(k, v, desc_mcp(k)) for k, v in mcp.most_common(7)], "outils": [avec_desc(k, v, DESC.get(k.lower(), "")) for k, v in tools.most_common(7) if not k.startswith("mcp__")], "cli": [avec_desc(k, v, DESC.get(k.lower(), "")) for k, v in cli.most_common(8)], "total_mcp": sum(mcp.values()), "source": C, "limite": "Compté dans tes transcripts conservés d'après le nom de chaque outil et le premier mot de chaque commande, et seules les commandes connues du script sont classées."},
    "rythme": {"jour_pic": {"date": fmt(jour_pic), "heures": round(par_jour[jour_pic], 1)}, "heure_pic": {"heure": f"{heure_pic} h", "note": f"avec {virgule(par_heure[heure_pic])} h cumulées"}, "plus_longue": {"duree": f"{int((plus_long[1] - plus_long[0]).total_seconds() // 3600)} h {int((plus_long[1] - plus_long[0]).total_seconds() % 3600 // 60):02d}", "quand": f"le {fmt(plus_long[0].astimezone(TZ).date().isoformat())}"}, "serie": {"jours": best, "fin": fmt(fin), "sur_jours_actifs": len(jours)}, "jour_semaine": JOURS[max(par_dow, key=par_dow.get)], "jour_record_tokens": {"date": fmt(jour_tok)}, "heures_par_heure": {str(h): round(par_heure.get(h, 0), 2) for h in range(24)}, "source": C, "limite": "Mesuré sur les transcripts conservés, en heure locale."},
    "titre_annee": {"titre": f"l'année de {n1[0]}", "legende": f"{n1[0]} a pris {part1} % de tes tokens, plus que tout autre projet.", "fiche": ([{"champ": "Stack dominante", "valeur": ", ".join(f"{k} ({v})" for k, v in exts.most_common(3))}] if exts else []) + [{"champ": "Fichiers écrits", "valeur": str(len(writes))}], "source": C, "limite": "Calculé sur les tokens par dossier et les fichiers écrits."},
    "conclusion": {"mettre_en_place": [{"titre": "Garder tes transcripts", "texte": "Passe `cleanupPeriodDays` à 400 dans `~/.claude/settings.json`, sinon le prochain wrap sera aussi court que celui-ci.", "prompt": pr_purge}], "objectifs_fixes": [], "objectifs_a_definir": [{"nom": n, "prompt": f"Le projet {n} est actif dans mes sessions. Résume en trois lignes où il en est d'après ses fichiers, puis propose un objectif en une phrase avec une échéance, ou sa mise en pause avec la raison."} for n, _ in top5[:3]], "a_definir_note": "Aucun registre ne donne tes objectifs, alors voici tes trois projets les plus actifs à cadrer.", "recommandations": [{"titre": "Montrer ce que tu construis", "texte": "Le prochain wrap comptera ce qui est en ligne et montré à quelqu'un, alors vérifie ce que tes trois projets les plus actifs montrent déjà.", "prompt": "Pour chacun de mes trois projets les plus actifs, dis-moi ce qui est visible par quelqu'un d'autre que moi aujourd'hui, et le plus petit geste pour le rendre visible s'il ne l'est pas."}], "limite": "Proposé d'après tes transcripts Claude Code."},
    "compteurs": {"commits": commits, "skills": len(skills), "fichiers_ecrits": len(writes), "titre": "Ce que tes sessions comptent", "lignes": [["skills utilisés", len(skills)], ["fichiers écrits", len(writes)]], "source": C, "limite": "Commits comptés par git dans les dépôts ouverts pendant tes sessions, depuis janvier."},
    "calendrier": {"jours_actifs": jours, "n": len(jours), "serie_max": best, "serie_fin": fin, "source": C, "limite": "Jours vus dans tes transcripts" + (" et dans l'historique de tes prompts." if hist_jours else ".")},
    "quiz": {"question": "Combien d'heures crois-tu avoir passées avec Claude ?", "choix": sorted({round(total_h / 2), round(total_h, 1), round(total_h * 2)}), "bonne": round(total_h, 1), "bravo": "Dans le mille.", "rate": f"Raté, c'est {virgule(total_h)} h, avec les sessions parallèles comptées une seule fois."},
    "manques": ["tes projets publiés, en pause ou archivés, parce qu'aucun registre ne les donne", "ton plus gros succès et ton projet en pause, que Claude complète d'après ta mémoire"],
}
if premier:
    D["premier_prompt"] = {"date": f"{fmt(premier[0].astimezone(TZ).date().isoformat())} {A.annee}, {premier[0].astimezone(TZ).strftime('%H h %M')}", "texte": premier[1], "contexte": f"dans {os.path.basename((premier[2] or '').rstrip('/')) or 'un dossier inconnu'}", "source": C, "limite": "Premier message du plus ancien transcript conservé ou de l'historique de tes prompts, pas forcément ton tout premier de l'année."}
os.makedirs(os.path.dirname(A.sortie), exist_ok=True)
tot_mod = sum(mod_msg.values()) or 1
D["modeles"] = {"top": [{"nom": k, "messages": v, "tokens_milliards": round(mod_tok[k] / 1e9, 2), "part": round(100 * v / tot_mod)} for k, v in mod_msg.most_common(4)], "source": C, "limite": "Lu dans le champ model des réponses de Claude."}
D["recus"] = {k: recus.get(k, 0) for k in ("merci", "stp", "desole", "raison", "questions", "interruptions", "jurons")}
D["recus"].update({"source": C, "limite": "Mots cherchés dans tes prompts et dans les réponses de Claude, en français et en anglais."})
D["ecriture"] = {"mots_claude": mots_claude, "mots_toi": mots_toi, "lignes": lignes, "fichiers": len(touches), "source": C, "limite": "Compté dans le texte des réponses, de tes prompts et des fichiers écrits."}
hp = heure_pic
D["rythme"]["horaire"] = "plutôt la nuit" if hp < 5 or hp >= 23 else "plutôt tôt le matin" if hp < 9 else "plutôt le matin" if hp < 12 else "plutôt l'après-midi" if hp < 18 else "plutôt le soir"
D["conseils"] = conseils
bloc = json.dumps(D, ensure_ascii=False, indent=2)
with open(A.sortie, "w", encoding="utf-8") as f:
    f.write(bloc)
# le bloc part aussi dans le presse-papiers, pour qu'il ne reste qu'à le coller dans la page : pbcopy (macOS), clip (Windows), wl-copy ou xclip (Linux)
copie = False
for cmd, octets in ((["pbcopy"], bloc.encode("utf-8")), (["clip"], ("\ufeff" + bloc).encode("utf-16-le")), (["wl-copy"], bloc.encode("utf-8")), (["xclip", "-selection", "clipboard"], bloc.encode("utf-8"))):
    if shutil.which(cmd[0]):
        try:
            subprocess.run(cmd, input=octets, timeout=10, check=True, capture_output=True)
            copie = True
            break
        except Exception:
            pass
print(f"OK : {A.sortie} · {len(fichiers)} transcripts · {total_h:.1f} h · {len(jours)} jours · projet n° 1 {n1[0]}")
print(f"Ton bloc est copié : colle-le dans la page avec Cmd+V (ou Ctrl+V). Il est aussi dans {A.sortie}." if copie
      else f"Ton bloc est dans {A.sortie} : importe ce fichier dans la page avec « Importer wrap.json ».")

