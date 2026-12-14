# Forge Lab – Forgejo im GitLab-Stil

Theme für Forgejo 17 mit einem Layout, wie man es von GitLab kennt:
globale Kopfzeile (Logo, Suche, Erstellen, Zähler, Avatar), Seitenleiste mit Kontext-Navigation auf dem Rahmen,
Inhalt als abgerundetes Panel mit Breadcrumbs, neutrale Grautöne, neutrale Primär-Buttons (hell auf dunkel, dunkel auf hell).
Eigenes Branding (Name, Logo) – keine GitLab-Marken, Logos oder Icons.

> Forge Lab ist ein unabhängiges Projekt und nicht mit GitLab Inc. verbunden, von ihr unterstützt oder geprüft.
> GitLab ist eine Marke von GitLab Inc. und wird hier nur beschreibend genannt.

## Installation

Voraussetzung: Forgejo 17 (die Template-Overrides basieren auf 17.0).

1. `custom/public` und `custom/templates` in das Custom-Verzeichnis der Instanz kopieren
   (`$GITEA_CUSTOM`, im offiziellen Docker-Image `/data/gitea`):

   ```bash
   cp -r custom/public custom/templates /data/gitea/
   ```

2. In der `app.ini` die Themes freigeben:

   ```ini
   [ui]
   THEMES = lab-auto,lab-light,lab-dark
   DEFAULT_THEME = lab-auto
   ```

   Nur die `lab-*`-Themes freigeben: Die Templates setzen das Sidebar-Layout immer voraus.

3. Forgejo neu starten.

Optional: `[server] STATIC_CACHE_TIME = 1m`, damit CSS/JS-Änderungen ohne harten Reload ankommen.

## Testumgebung

Unter [`dev/`](dev/) liegt ein Docker-Compose-Stack (Forgejo 17 + PostgreSQL 17) nur zum Entwickeln und Testen des
Themes. Er bindet `custom/` direkt ein, siehe [`dev/README.md`](dev/README.md).

## Aufbau

| Datei | Zweck |
|---|---|
| `custom/templates/base/head_navbar.tmpl` | ersetzt die Navbar: Kopfzeile, Seitenleiste (Kontext Projekt / Gruppe / „Deine Arbeit“ / Explore), Breadcrumb-Zeile im Panel |
| `custom/templates/repo/header.tmpl` | Projektkopf nur auf der Übersicht (Avatar, Name, Sichtbarkeit); Watch/Star/Fork rechts in der Breadcrumb-Zeile; Repo-Tabs entfallen |
| `custom/templates/org/menu.tmpl` | Gruppen-Tabs entfallen (stehen in der Seitenleiste) |
| `custom/templates/custom/lab_avatar.tmpl` | quadratischer Projekt-/Gruppen-Avatar, ohne Bild: Buchstabe auf Farbfläche (Farbe nach ID) |
| `custom/templates/custom/{header,footer}.tmpl` | Font-Preload, Sidebar-Zustand vor dem ersten Paint, `lab.js` |
| `custom/public/assets/css/theme-lab-{auto,light,dark}.css` | Farben (Forgejo-Variablen + `--gl-*`-Tokens) |
| `custom/public/assets/css/lab-base.css` | Layout & Komponenten (Sidebar, Topbar, Buttons, Tabs, Listen, Köpfe, Mobil) |
| `custom/public/assets/js/lab.js` | Sidebar ein-/ausklappen (gemerkt), Mobil-Overlay, Sektions-Zustand speichern, `/` fokussiert die Suche |
| `custom/public/assets/fonts/` | Inter, JetBrains Mono (OFL) – self-hosted |

### Seitenleiste

- **Projekt:** Angeheftet (Issues, Pull Requests) · Verwalten (Aktivität, Labels) · Planen (Issues, Projekte, Meilensteine, Wiki) · Code (Pull Requests, Repository,
  Branches, Commits, Tags, Graph, Vergleichen) · Erstellen (Actions) · Bereitstellen (Releases, Pakete) · Einstellungen.
  Sichtbarkeit folgt denselben Rechte-Checks wie Forgejos Repo-Tabs.
  Angeheftete Einträge stehen zusätzlich in ihrem Bereich (Zahl + Aktiv-Markierung an beiden Stellen). Wie bei GitLab
  bleibt ein Bereich nach einem Klick darin auf der nächsten Seite offen; über „Angeheftet“ geklickt bleibt er zu.
- **Gruppe (Organisation):** Verwalten (Mitglieder, Teams) · Planen (Projekte) · Code (Repositories, Code-Suche) · Bereitstellen (Pakete) · Einstellungen.
- **Sonst:** „Deine Arbeit“ (Dashboard, Repositories, Issues, PRs, Meilensteine, Benachrichtigungen) und Explore.
- Sektionen sind `<details>`: die mit der aktuellen Seite ist offen, sonst gilt der zuletzt gewählte Zustand.
  Der gespeicherte Zustand wird per Inline-Script direkt nach der Leiste gesetzt (vor dem ersten Paint),
  Übergänge laufen erst nach dem ersten Frame (`html.gl-ready`) – kein Auf-/Zuklapp-Flackern beim Seitenwechsel.
- **Projektseite wie bei GitLab** (`repo/home.tmpl`, `repo/view_list.tmpl`, `custom/lab_code_dropdown.tmpl`,
  `custom/lab_last_commit.tmpl`): Toolbar `[Branch ▾] Pfad … [+ ▾] [Find file] [Code ▾] [⋮]`, Code-Dropdown mit
  SSH-/HTTPS-URL, „Öffnen mit“ und Downloads, Last-Commit-Karte mit `[SHA | Kopieren] [Verlauf]`, Tabelle mit
  Kopfzeile, rechts „Projektinformationen“. Abstände nach GitLab gemessen (Titel → Toolbar 24px, → Karte 16px).
- **AsciiDoc** (`.adoc`, `.asciidoc`, `.asc`) wird im Browser gerendert (`js/lab-adoc.js`, Asciidoctor.js + DOMPurify
  unter `js/vendor/`, nur auf Seiten mit AsciiDoc nachgeladen): Dateiansicht mit Umschalter Vorschau/Quelltext und
  README auf Projekt-/Ordnerseiten. Relative `include::` (auch mit `lines=`/`tag=`) werden aus demselben Commit per Raw-URL
  (`/raw/commit/<sha>/…`, nie veraltet aus dem Browser-Cache) geladen; externe URLs werden nur verlinkt. Das HTML läuft durch DOMPurify (AsciiDoc erlaubt rohes HTML).
  Codeblöcke werden mit highlight.js eingefärbt (Farben aus `--gl-hl-*` im Theme).
- **Datei-Ansicht** (`repo/view_file.tmpl`): Kopf wie GitLab – Name + Größe, `[Code|Vorschau] [Blame] [Kopieren|Raw|Download]
  [Bearbeiten] [⋮ Verlauf, Permalink, RSS, Löschen]`, darüber die Last-Commit-Karte.
- **Merge-Knopf im PR** (`repo/issue/view_content/pull.tmpl`, Kopie von Forgejo 17.0.2): einzige Änderung ist die
  Beschriftung „Merge“ statt „Create merge commit“; Split-Button `[Merge|▾]` im Confirm-Stil wie GitLab (CSS).
- **Branches** (`repo/branch/list.tmpl` + `custom/lab_branch_row.tmpl`): wie GitLab – Tab „Alle n“ mit
  [Branch-Regeln anzeigen] [Neuer Branch], Filterleiste, Karte „Branches“ (Standardbranch zuerst mit Badge),
  Zeile: Name (Mono) + Kopieren + Badges, Commit-Zeile, hinter|vor, PR-Pill, [⤓ ▾] und ⋮ (Vergleichen/PR,
  Commits, Neuer Branch von hier, Umbenennen, RSS, Löschen). Dialoge/Handler sind Forgejos eigene.
- **Gerendertes Markup** (Markdown und AsciiDoc) im GitLab-Stil: 14px, h1 24px/h2 21px ohne Linien, Tabellen mit
  transparentem Kopf und vollem Raster, Inline-Code als getönte Pille.
- **Scrollen wie bei GitLab:** Das Fenster scrollt nie. Topbar, Seitenleiste und Breadcrumb-Zeile bleiben stehen,
  nur `.gl-panel-scroll` im Inhalts-Panel scrollt (Seite + Footer). Der Wrapper wird am Ende von
  `base/head_navbar.tmpl` geöffnet und in `base/footer.tmpl` (Override) geschlossen.
- Abschnittsnamen DE/EN je nach UI-Sprache, alles andere kommt aus Forgejos Übersetzungen.
- Unter 1024 px wird die Leiste zum Overlay (Button links in der Topbar, `Esc` schließt).

> Template-Änderungen brauchen einen Neustart von Forgejo, CSS/JS nur einen Browser-Reload.
> Overrides basieren auf Forgejo 17.0 (`base/head_navbar.tmpl`, `repo/header.tmpl`, `org/menu.tmpl`) –
> bei Major-Updates gegen `forgejo embedded extract` abgleichen, v. a. Rechte-Checks der Repo-Tabs und die Stopwatch-/Notification-Markup.

## Lizenz

Forge Lab steht unter der **GNU General Public License v3.0 or later** (`GPL-3.0-or-later`), siehe [`LICENSE`](LICENSE).

Die Templates unter `custom/templates/` sind Anpassungen der Templates von [Forgejo](https://forgejo.org)
(Copyright © The Forgejo Authors, GPL-3.0-or-later; Teile aus Gitea, Copyright © The Gitea Authors, MIT).

Mitgelieferte Fremdkomponenten behalten ihre eigenen Lizenzen; die Lizenztexte liegen jeweils daneben:

| Komponente | Lizenz | Lizenztext |
|---|---|---|
| Inter (Schrift) | SIL Open Font License 1.1 | `custom/public/assets/fonts/OFL-inter.txt` |
| JetBrains Mono (Schrift) | SIL Open Font License 1.1 | `custom/public/assets/fonts/OFL-jetbrains-mono.txt` |
| Asciidoctor.js | MIT | `custom/public/assets/js/vendor/LICENSE-asciidoctor.txt` |
| DOMPurify | Apache-2.0 oder MPL-2.0 | `custom/public/assets/js/vendor/LICENSE-dompurify.txt` |
| highlight.js | BSD-3-Clause | `custom/public/assets/js/vendor/LICENSE-highlightjs.txt` |
