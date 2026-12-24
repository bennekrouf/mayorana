# Fiches de listing : ShipScreen et TrackCut

Textes en anglais, prêts à coller. Le chiffre entre parenthèses est la limite visée.
Faits vérifiés le 24 décembre 2026 (site, dépôts, prix en ligne).
Même format que `listings-polishcast-gitagent.md`.

Ordre conseillé : AlternativeTo → MacPip → MacBase → Uneed → Product Hunt.

---

# 1. ShipScreen

## Éléments communs

**Name**

```text
ShipScreen
```

**Tagline (60)**

```text
Store screenshots, builds and app submissions in one app
```

**Short description (160)**

```text
Desktop app to release iOS and Android apps: framed screenshots in store sizes, signed builds, version bumps, and direct upload to App Store and Google Play.
```

**Medium description (260)**

```text
ShipScreen takes a mobile app from code to store review in one desktop app. Make framed screenshots per language, write the store text, build and sign, then upload it all to the App Store and Google Play. No fastlane scripts to maintain. Free for one app.
```

**Long description**

```text
Releasing a mobile app is a list of small, exacting steps: bump the version, get signing right, make screenshots in each size, write the store text in every language, package the build and submit it.

ShipScreen walks you through that list in one desktop app, for the App Store and Google Play.

- Screenshots with titles and device frames, in iPhone, iPad and Android phone sizes, plus the Play feature graphic
- A separate set of screenshots and captions for each language
- Two styles: plain colours, or AI-generated frames and backgrounds with one theme per set (needs a fal.ai key)
- Store text with each store's character limits shown as you type
- Version and build numbers, signing, and a provisioning profile check before the build
- Listing, screenshots and builds uploaded through the stores' own APIs, up to App Store review or a Google Play track
- MCP server: Claude can prepare screenshots, store text and builds; you do the upload yourself

For macOS (Apple Silicon), Windows and Linux x86_64. iOS builds need a Mac with Xcode; Android builds need the Android SDK. You need your own App Store Connect or Google Play account.

Free for personal, educational and non-profit use, on one app. Commercial use needs ShipScreen Pro, from €9 a month, which covers any number of apps and includes every other Mayorana app. A free sign-in is needed to download.
```

**Champs**

| Champ | Valeur |
|---|---|
| Category | Developer tools / Mobile development |
| Platforms | macOS (Apple Silicon), Windows, Linux |
| Pricing | Free for personal use (one app), Pro and commercial from €9/month |
| License | Source-available, PolyForm Noncommercial 1.0.0 (jamais « open source ») |
| Tags | app store screenshots, screenshot generator, google play, app store connect, ios, android, app release, device frames, fastlane alternative, mcp |
| Developer | Mayorana, Switzerland |
| Source | https://github.com/bennekrouf/shipscreen |
| Screenshot | `public/image/apps/shipscreen.png` (1920 × 1679) |

## AlternativeTo

- **Lien** : `https://mayorana.ch/en/apps/shipscreen?utm_source=alternativeto&utm_medium=listing`
- **Description** : la longue.
- **Alternative to** : fastlane, puis les générateurs de captures que le site propose (cherche « app store screenshots »).

## MacPip, MacBase, Uneed

- `https://mayorana.ch/en/apps/shipscreen?utm_source=macpip&utm_medium=listing`
- `https://mayorana.ch/en/apps/shipscreen?utm_source=macbase&utm_medium=listing`
- `https://mayorana.ch/en/apps/shipscreen?utm_source=uneed&utm_medium=listing`
- Tagline et description courte (MacPip), longue (MacBase), moyenne (Uneed).

## Product Hunt

- **Lien** : `https://mayorana.ch/en/apps/shipscreen?utm_source=producthunt&utm_medium=launch`
- Tagline, puis description moyenne.
- **Topics** : Developer Tools, iOS, Android
- **Visuels à produire** : miniature 240 × 240, galerie 1270 × 760, démo d'une capture brute jusqu'au jeu complet.

**Premier commentaire**

```text
Hi Product Hunt, I'm the maker of ShipScreen.

Writing the app is one job. Getting it into two stores is another: screenshots in several sizes, captions in each language, signing, version numbers, then two consoles to fill in. ShipScreen puts those steps in order in one desktop app, shows what's missing, and uploads the result through the stores' own APIs.

One check I'd point out: it compares your provisioning profile with the app before building, so a wrong bundle ID or an expired profile shows up before the build and not after it.

Before you try it:
- It runs on macOS (Apple Silicon), Windows and Linux. iOS builds still need a Mac with Xcode.
- For personal use it's free on one app. The AI style needs a fal.ai key. Commercial use needs a paid plan.
- You sign in to download.

I'd like to know: which part of a store release costs you the most time?
```

---

# 2. TrackCut

## Éléments communs

**Name**

```text
TrackCut
```

**Tagline (60)**

```text
Split long recordings into tracks, without re-encoding
```

**Short description (160)**

```text
Turn a live set, DJ mix or digitised tape into separate tracks. TrackCut finds the silences, you confirm each split by ear, and MP3s export without re-encoding.
```

**Medium description (260)**

```text
TrackCut splits long recordings into tracks. It suggests a split at each silence, you check them by ear from the keyboard, and it exports a tagged file per track. MP3s are copied without re-encoding. Also FLAC, WAV and video clips. For Mac, Windows and Linux.
```

**Long description**

```text
A two-hour recording is one file, and what you want is twenty. In a waveform editor, that means scrolling, selecting and exporting by hand, twenty times.

TrackCut reads the file, suggests a split in each quiet stretch, then walks you through them. Tab plays three seconds either side of the next split, Enter keeps it, Backspace drops it.

- MP3 export copies the original frames, so nothing is re-encoded, with a gapless header for players that support it
- Export to FLAC, 16-bit WAV or another MP3 quality when you need it
- Nudge a split by 10 ms, or snap it to the quietest point nearby
- Loudness per track (EBU R128), ReplayGain tags and optional normalisation
- Paste a tracklist to name every track at once
- Split MP4 and MOV videos on their sound, into clips
- Your original file is never changed
- MCP server: Claude can suggest splits, name tracks and export

For macOS (Apple Silicon), Windows and Linux x86_64.

Free for personal, educational and non-profit use, exporting the first 10 tracks of each recording. Commercial use needs TrackCut Pro, from €9 a month, which exports every track and includes every other Mayorana app. A free sign-in is needed to download.
```

**Champs**

| Champ | Valeur |
|---|---|
| Category | Audio / Audio editor |
| Platforms | macOS (Apple Silicon), Windows, Linux |
| Pricing | Free for personal use (10 tracks per recording), Pro and commercial from €9/month |
| License | Source-available, PolyForm Noncommercial 1.0.0 (jamais « open source ») |
| Tags | mp3 splitter, audio splitter, silence detection, split audio, dj mix, live recording, lossless, gapless, replaygain, flac |
| Developer | Mayorana, Switzerland |
| Source | https://github.com/bennekrouf/trackcut |
| Screenshot | `public/image/apps/trackcut.png` (1920 × 1278) |

L'import depuis un lien YouTube est volontairement absent des fiches : certains sites
refusent les outils de téléchargement, et ce n'est pas l'argument principal.

## AlternativeTo

- **Lien** : `https://mayorana.ch/en/apps/trackcut?utm_source=alternativeto&utm_medium=listing`
- **Description** : la longue.
- **Alternative to** : mp3DirectCut, mp3splt, Audacity.

## MacPip, MacBase, Uneed

- `https://mayorana.ch/en/apps/trackcut?utm_source=macpip&utm_medium=listing`
- `https://mayorana.ch/en/apps/trackcut?utm_source=macbase&utm_medium=listing`
- `https://mayorana.ch/en/apps/trackcut?utm_source=uneed&utm_medium=listing`
- Tagline et description courte (MacPip), longue (MacBase), moyenne (Uneed).

## Product Hunt

- **Lien** : `https://mayorana.ch/en/apps/trackcut?utm_source=producthunt&utm_medium=launch`
- Tagline, puis description moyenne.
- **Topics** : Music, Mac, Productivity
- **Visuels à produire** : miniature 240 × 240, galerie 1270 × 760, démo d'un long set découpé au clavier.

**Premier commentaire**

```text
Hi Product Hunt, I'm the maker of TrackCut.

It does one job: turn a long recording into separate tracks. It finds the silences and suggests the splits, but it doesn't trust itself. You hear three seconds either side of each one and keep it, move it or drop it, all from the keyboard.

If your source is an MP3, the export copies the original audio frames. Nothing is re-encoded, so the tracks sound like the recording they came from.

Before you try it:
- It runs on macOS (Apple Silicon), Windows and Linux.
- For personal use it's free, and exports the first 10 tracks of each recording. Commercial use needs a paid plan.
- You sign in to download.

I'd like to know: what long recordings do you have sitting around, waiting to be cut?
```
