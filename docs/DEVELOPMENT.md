# Entwicklung

Technische Notizen zum Aufbau des Themes. Installation und Überblick stehen in der [README](../README.md),
die Testumgebung in [`dev/README.md`](../dev/README.md).

## Dateien

| Datei | Zweck |
|---|---|
| `custom/templates/base/head_navbar.tmpl` | ersetzt die Navbar: Kopfzeile, Seitenleiste (Kontext Projekt / Gruppe / „Deine Arbeit“ / Explore), Breadcrumb-Zeile im Panel |
| `custom/templates/repo/header.tmpl` | Projektkopf nur auf der Übersicht (Avatar, Name, Sichtbarkeit); Watch/Star/Fork rechts in der Breadcrumb-Zeile; Repo-Tabs entfallen |
| `custom/templates/org/menu.tmpl` | Gruppen-Tabs entfallen (stehen in der Seitenleiste) |
| `custom/templates/custom/lab_avatar.tmpl` | quadratischer Projekt-/Gruppen-Avatar, ohne Bild: Buchstabe auf Farbfläche (Farbe nach ID) |
| `custom/templates/custom/{header,footer}.tmpl` | Font-Preload, Sidebar-Zustand vor dem ersten Paint, `lab.js` |
| `custom/templates/base/footer.tmpl` | schließt den Scroll-Wrapper des Inhalts-Panels |
| `custom/templates/repo/{home,view_list,view_file}.tmpl` | Projektseite, Dateiliste und Dateiansicht |
| `custom/templates/custom/lab_{code_dropdown,last_commit}.tmpl` | Code-Dropdown (Clone-URLs, Downloads) und Last-Commit-Karte |
| `custom/templates/repo/branch/list.tmpl`, `custom/lab_branch_row.tmpl` | Branch-Liste |
| `custom/templates/repo/issue/view_content/pull.tmpl` | Merge-Bereich im Pull Request (nur Beschriftung „Merge“ geändert) |
| `custom/public/assets/css/theme-lab-{auto,light,dark}.css` | Farben (Forgejo-Variablen + `--gl-*`-Tokens) |
| `custom/public/assets/css/lab-base.css` | Layout & Komponenten (Sidebar, Topbar, Buttons, Tabs, Listen, Köpfe, Mobil) |
| `custom/public/assets/js/lab.js` | Sidebar ein-/ausklappen (gemerkt), Mobil-Overlay, Sektions-Zustand speichern, `/` fokussiert die Suche |
| `custom/public/assets/js/lab-adoc.js`, `js/vendor/` | AsciiDoc-Rendering im Browser (Asciidoctor.js, DOMPurify, highlight.js) |
| `custom/public/assets/fonts/` | Inter, JetBrains Mono (OFL) – self-hosted |

## Verhalten im Detail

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

### Seiten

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
