# Fiches de listing : PolishCast et GitAgent

Textes en anglais, prêts à coller. Le chiffre entre parenthèses est la limite visée.
Faits vérifiés le 24 décembre 2026 (site, dépôts, prix en ligne).

Ordre conseillé : AlternativeTo → MacPip → MacBase → Uneed → annuaire Claude → Product Hunt.

---

# 1. PolishCast

## Éléments communs

**Name**

```text
PolishCast
```

**Tagline (60)**

```text
Screen recordings with automatic zoom and a smooth cursor
```

**Short description (160)**

```text
Mac screen recorder that zooms in where you click, redraws a smooth cursor and cuts the silent pauses. Exports MP4 up to 4K, or GIF. 10 free personal exports.
```

**Medium description (260)**

```text
PolishCast records your screen, then does the editing you'd rather skip: it zooms in where you clicked, redraws a smooth cursor, cuts silent pauses and adds a frame. Export MP4 up to 4K, or GIF. 10 free videos for personal use. Works with Claude through MCP.
```

**Long description**

```text
A raw screen recording is hard to watch: the cursor jumps, the text is tiny, and every pause is still in it.

PolishCast records the screen without the cursor and notes where the pointer goes. It then redraws a smooth cursor, zooms in where you clicked, and frames the video with a background, padding and rounded corners. You adjust the result on a timeline, and the export matches the preview.

- Record a screen, a window or an area, with your microphone and the Mac's sound
- Automatic zoom on each click, with start, end, depth and focus you can change
- Silent pauses cut from picture and sound together
- 16:9, 9:16 or square, for YouTube, Shorts or a feed
- MP4 at 1080p, 1440p or 4K, 30 or 60 fps, or a looping GIF
- Captions as files or burned in (uses AI credits, included in the paid plans)
- MCP server: Claude can record, edit and export a demo for you

Requires macOS 15 or later on Apple Silicon. A Windows build is available as a preview and has had little testing.

Free for personal, educational and non-profit use: export 10 different videos, with no limit on recording or editing. Commercial use needs PolishCast Pro, from €9 a month, which exports every video and includes every other Mayorana app. A free sign-in is needed to download.
```

**Champs**

| Champ | Valeur |
|---|---|
| Category | Video / Screen recording |
| Platform | macOS (15+, Apple Silicon) |
| Pricing | Free for personal use (10 videos), Pro and commercial from €9/month |
| License | Source-available, PolyForm Noncommercial 1.0.0 (jamais « open source ») |
| Tags | screen recorder, screencast, auto zoom, cursor smoothing, product demo, video editor, gif, mcp |
| Developer | Mayorana, Switzerland |
| Source | https://github.com/bennekrouf/polishcast |
| Icon | `crates/app/assets/icon.png` dans le dépôt polishcast |
| Screenshot | `public/image/apps/polishcast.png` (1920 × 1278) |

## AlternativeTo

- **Lien** : `https://mayorana.ch/en/apps/polishcast?utm_source=alternativeto&utm_medium=listing`
- **Description** : la longue.
- **Alternative to** : Screen Studio, FocuSee, Cap, AutoZoom.
- **Platform** : Mac seulement, tant que Windows n'a pas été testé.
- Crée la fiche avec ton compte, puis demande l'accès développeur. N'écris pas d'avis sur ta propre app.

## MacPip

- **Lien** : `https://mayorana.ch/en/apps/polishcast?utm_source=macpip&utm_medium=listing`
- Le site lit ta page et préremplit la fiche : remplace par la tagline et la description courte.

## MacBase

- **Lien** : `https://mayorana.ch/en/apps/polishcast?utm_source=macbase&utm_medium=listing`
- **Description** : la longue. **Alternative to** : Screen Studio.

## Uneed

- **Lien** : `https://mayorana.ch/en/apps/polishcast?utm_source=uneed&utm_medium=listing`
- Tagline, puis description moyenne.

## Product Hunt

- **Lien** : `https://mayorana.ch/en/apps/polishcast?utm_source=producthunt&utm_medium=launch`
- Tagline, puis description moyenne.
- **Topics** : Mac, Video, Productivity
- **Visuels à produire** : miniature 240 × 240, galerie 1270 × 760, démo de 30 à 60 s faite avec PolishCast.

**Premier commentaire**

```text
Hi Product Hunt, I'm the maker of PolishCast.

Screen recordings need the same edits every time: zoom in so people can read, calm the cursor down, cut the pauses. PolishCast does a first pass of all three as soon as you stop recording, and leaves you a timeline to change what you don't like.

One detail that matters: the cursor isn't in the recording. PolishCast saves its path separately and redraws it, which is why it can be smoothed or made bigger afterwards.

If you use Claude, it can also start a recording, set the zooms and export, through PolishCast's MCP server.

Before you try it:
- It needs macOS 15+ on Apple Silicon. The Windows build is a preview.
- For personal use, recording and editing are free, and so are your first 10 exported videos. Commercial use needs a paid plan.
- You sign in to download.

I'd like to know: which edit do you still end up doing by hand?
```

---

# 2. GitAgent

## Éléments communs

**Name**

```text
GitAgent
```

**Tagline (60)**

```text
AI commits, PRs and merges that wait for your approval
```

**Short description (160)**

```text
Desktop app that takes a repo from uncommitted changes to an open pull request, a merge and a release. AI drafts, you approve each step that touches git.
```

**Medium description (260)**

```text
GitAgent turns git work into a graph of steps: commit, push, open a PR, review, merge, release. AI writes the messages and reviews, but never picks the commands. By default it stops before each step that touches history or the remote. Runs on local models too.
```

**Long description**

```text
Most AI git tools either hand you a commit message to paste, or run commands on your repository and tell you afterwards. GitAgent sits in between.

It models the work as a graph of steps: scan the changes, draft the commit message, commit, push, draft the pull request, open it. Before each step that touches git history or the remote, it shows what it will run and waits for your yes. You can choose trusted runs when you don't want to be asked.

- Three flows: Commit → PR, Review → Merge, and Release
- The AI writes messages and reviews; it never decides which git commands run
- The approval shows the exact files, so nothing is swept in unseen
- GitHub and Azure DevOps pull requests
- Works with a local Ollama model, so your diff stays on your machine, or with a hosted model
- MCP server: run the flows from Claude Code and approve there

For macOS (Apple Silicon), Windows and Linux x86_64. Built in Rust.

Free for personal, educational and non-profit use, in every repository. Commercial use needs GitAgent Pro, from €9 a month, with AI credits and every other Mayorana app included. A free sign-in is needed to download.
```

**Champs**

| Champ | Valeur |
|---|---|
| Category | Developer tools / Git |
| Platforms | macOS (Apple Silicon), Windows, Linux |
| Pricing | Free for personal use, commercial from €9/month |
| License | Source-available, PolyForm Noncommercial 1.0.0 (jamais « open source ») |
| Tags | git, git client, ai commit messages, pull request, code review, github, azure devops, ollama, mcp, claude code |
| Developer | Mayorana, Switzerland |
| Source | https://github.com/bennekrouf/gitagent |
| Screenshot | `public/image/apps/gitagent.png` (1921 × 1028) |
| Video | `public/video/apps/gitagent-mcp.mp4` (29 s) |

## AlternativeTo

- **Lien** : `https://mayorana.ch/en/apps/gitagent?utm_source=alternativeto&utm_medium=listing`
- **Description** : la longue.
- **Alternative to** : aicommits, GitHub Desktop, GitKraken.

## MacPip, MacBase, Uneed

- `https://mayorana.ch/en/apps/gitagent?utm_source=macpip&utm_medium=listing`
- `https://mayorana.ch/en/apps/gitagent?utm_source=macbase&utm_medium=listing`
- `https://mayorana.ch/en/apps/gitagent?utm_source=uneed&utm_medium=listing`
- Tagline et description courte (MacPip), longue (MacBase), moyenne (Uneed).

## Annuaire Claude

Se soumet depuis un dépôt GitHub sur https://claude.ai/directory/manage → Submit new → Plugin bundle.
Le dossier du plugin doit contenir ces deux fichiers et `skills/gitagent/` (copie de `skill/gitagent/`
du dépôt gitagent, références comprises). N'y mets pas le binaire : il déclencherait une revue manuelle.

**`.claude-plugin/plugin.json`**

```json
{
  "name": "gitagent",
  "displayName": "GitAgent",
  "version": "0.1.0",
  "description": "Run GitAgent's commit, pull request, review, merge and release flows from Claude, with your approval before each step that touches git. Needs the GitAgent desktop app.",
  "author": { "name": "Mayorana", "url": "https://mayorana.ch" },
  "homepage": "https://mayorana.ch/en/apps/gitagent?utm_source=claude-directory&utm_medium=listing",
  "repository": "https://github.com/bennekrouf/gitagent",
  "license": "PolyForm-Noncommercial-1.0.0"
}
```

**`README.md`** (sert de description dans l'annuaire)

```markdown
# GitAgent

Take a repository from uncommitted changes to an open pull request, a merge or a release by asking Claude in plain language.

This plugin teaches Claude how to use GitAgent, a desktop app that runs git work as a graph of defined steps. Claude asks for a flow, GitAgent runs it, and by default the run stops before each step that touches git history or the remote. Claude shows you what will run, and you say yes or no.

## You need

- The GitAgent desktop app for macOS (Apple Silicon), Windows or Linux: https://mayorana.ch/en/apps/gitagent (free sign-in to download)
- GitAgent's MCP server added to Claude, from the MCP window in the app
- Git, and the GitHub CLI signed in if you use GitHub

## Try

- "Which of my repositories have changes to commit?"
- "Commit this repo and open a pull request."
- "Review pull request 75 and merge it if it's fine."

## Price

Free for personal, educational and non-profit use. Commercial use needs GitAgent Pro.
```

## Product Hunt

À lancer quelques semaines après PolishCast.

- **Lien** : `https://mayorana.ch/en/apps/gitagent?utm_source=producthunt&utm_medium=launch`
- Tagline, puis description moyenne.
- **Topics** : Developer Tools, GitHub, Artificial Intelligence

**Premier commentaire**

```text
Hi Product Hunt, I'm the maker of GitAgent.

I wanted AI to do the tedious part of git, without letting it loose on a repo I care about. So in GitAgent the model writes the commit messages, PR descriptions and reviews, but it doesn't choose the commands. Those come from a flow defined ahead of time, and by default each step that touches history or the remote waits for your yes.

You can run it from its own window, or ask Claude Code to run it through MCP and approve there. With a local Ollama model, your diff stays on your machine.

Before you try it:
- It runs on macOS (Apple Silicon), Windows and Linux.
- It's free for personal use; commercial use needs a paid plan. The source is public, under a noncommercial licence.
- You sign in to download.

I'd like to know: which git step would you never let an AI do without asking?
```
