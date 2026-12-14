# Forge Lab

**Ein Theme für [Forgejo](https://forgejo.org) 17 mit Seitenleisten-Layout, wie man es von GitLab kennt.**
Hell, Dunkel und Automatisch (folgt dem Betriebssystem).

[![Lizenz: GPL-3.0-or-later](https://img.shields.io/badge/Lizenz-GPL--3.0--or--later-blue)](LICENSE)
[![Forgejo 17](https://img.shields.io/badge/Forgejo-17-orange)](https://forgejo.org)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/overview-dark.png">
  <img alt="Projektübersicht mit Seitenleiste, Breadcrumbs und Projektinformationen" src="docs/screenshots/overview-light.png">
</picture>

<sub>Die Screenshots folgen dem hellen oder dunklen Modus deines Systems. Weitere Ansichten unter [Screenshots](#screenshots).</sub>

> Forge Lab ist ein unabhängiges Projekt und nicht mit GitLab Inc. verbunden, von ihr unterstützt oder geprüft.
> GitLab ist eine Marke von GitLab Inc. und wird hier nur beschreibend genannt. Das Theme enthält keine Logos,
> Icons, Schriften oder Code von GitLab.

## Funktionen

- **Seitenleiste mit Kontext-Navigation** – je nach Seite für Projekt, Gruppe oder „Deine Arbeit“, mit aufklappbaren
  Bereichen (Planen, Code, Erstellen, Bereitstellen …), angehefteten Einträgen und Zählern. Einklappbar, auf kleinen
  Bildschirmen als Overlay.
- **Globale Kopfzeile** mit Suche (`/` fokussiert sie), Erstellen-Menü, Issues, Pull Requests, Benachrichtigungen und Avatar.
- **Inhalt als Panel** mit Breadcrumbs; Kopfzeile und Seitenleiste bleiben beim Scrollen stehen.
- **Projektseite** mit Toolbar (Branch, Pfad, Hinzufügen, Datei suchen, Code-Dropdown mit Clone-URLs und Downloads),
  Last-Commit-Karte, Dateitabelle und Projektinformationen.
- **Überarbeitete Seiten** für Dateiansicht, Branches, Commits, Issues und Pull Requests (Merge als Split-Button).
- **AsciiDoc-Vorschau** im Browser (`.adoc`, `.asciidoc`, `.asc`), inklusive relativer `include::`-Direktiven aus
  demselben Commit und Syntax-Hervorhebung.
- **Drei Themes:** `lab-light`, `lab-dark` und `lab-auto`.
- **Selbst gehostete Schriften** (Inter, JetBrains Mono) – keine externen Requests.
- Deutsch und Englisch; alle übrigen Texte kommen aus Forgejos Übersetzungen.

## Screenshots

<table>
<tr>
<td width="50%" valign="top">

**Repository** – Dateiliste mit Last-Commit-Karte, links der geöffnete Bereich „Code“

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/repository-dark.png">
  <img alt="Repository" src="docs/screenshots/repository-light.png">
</picture>

</td>
<td width="50%" valign="top">

**Dateiansicht** – Kopfzeile mit Vorschau/Code, Blame, Kopieren, Raw, Download

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/file-dark.png">
  <img alt="Dateiansicht" src="docs/screenshots/file-light.png">
</picture>

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Issues** – Issue-Liste eines großen Projekts

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/issues-dark.png">
  <img alt="Issues" src="docs/screenshots/issues-light.png">
</picture>

</td>
<td width="50%" valign="top">

**Pull Request** – Konversation mit Merge-Bereich

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/pull-request-dark.png">
  <img alt="Pull Request" src="docs/screenshots/pull-request-light.png">
</picture>

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Commits** – Commit-Verlauf

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/commits-dark.png">
  <img alt="Commits" src="docs/screenshots/commits-light.png">
</picture>

</td>
<td width="50%" valign="top">

**Branches** – Branch-Liste mit Standardbranch, hinter/vor-Anzeige und Aktionen

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/branches-dark.png">
  <img alt="Branches" src="docs/screenshots/branches-light.png">
</picture>

</td>
</tr>
</table>

## Installation

**Voraussetzung:** Forgejo 17. Das Theme überschreibt einzelne Templates; andere Hauptversionen werden nicht unterstützt.

1. Repository klonen:

   ```bash
   git clone https://github.com/SeaLife/forgejo-gitlab-theme.git forge-lab
   ```

2. `custom/public` und `custom/templates` in das Custom-Verzeichnis der Instanz bringen
   (`$GITEA_CUSTOM`, im offiziellen Docker-Image `/data/gitea`). Entweder kopieren …

   ```bash
   cp -r forge-lab/custom/public forge-lab/custom/templates /data/gitea/
   ```

   … oder bei Docker Compose direkt einbinden:

   ```yaml
   services:
     forgejo:
       image: codeberg.org/forgejo/forgejo:17
       volumes:
         - ./forge-lab/custom/public:/data/gitea/public:ro
         - ./forge-lab/custom/templates:/data/gitea/templates:ro
   ```

   Hat die Instanz schon eigene Dateien in `public/` oder `templates/`, die Ordner zusammenführen statt einbinden.

3. Themes in der `app.ini` freigeben:

   ```ini
   [ui]
   THEMES = lab-auto,lab-light,lab-dark
   DEFAULT_THEME = lab-auto
   ```

   oder per Umgebungsvariablen im Container:

   ```yaml
       environment:
         FORGEJO__ui__THEMES: lab-auto,lab-light,lab-dark
         FORGEJO__ui__DEFAULT_THEME: lab-auto
   ```

   Nur die `lab-*`-Themes freigeben: Die Templates setzen das Seitenleisten-Layout immer voraus, die
   Standard-Themes von Forgejo sähen damit kaputt aus.

4. Forgejo neu starten.

**Optional:** `[server] STATIC_CACHE_TIME = 1m`, damit Änderungen an CSS/JS ohne harten Reload ankommen.

### Aktualisieren

`git pull` im Theme-Ordner, Dateien erneut kopieren (bzw. bei eingebundenen Ordnern nichts tun) und Forgejo neu starten.
Vor einem Forgejo-Update auf eine neue Hauptversion prüfen, ob es eine passende Theme-Version gibt.

## Bekannte Einschränkungen

- Nur Forgejo 17. Weil Templates überschrieben werden, können Forgejo-Updates einzelne Seiten brechen.
- AsciiDoc wird im Browser gerendert; ohne JavaScript erscheint der Quelltext.
- Die Branch-Liste kennt keine Reiter „Aktiv“/„Veraltet“ (Forgejo bietet dafür keinen Filter).

## Entwicklung

- [`dev/`](dev/) enthält einen Docker-Compose-Stack (Forgejo 17 + PostgreSQL 17) mit Demo-Daten, der `custom/`
  direkt einbindet – nur zum Entwickeln und Testen, siehe [`dev/README.md`](dev/README.md).
- [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) beschreibt Dateien und Verhalten im Detail.
- CSS/JS-Änderungen sind nach einem Browser-Reload sichtbar, Template-Änderungen nach einem Neustart von Forgejo.

Fehler und Vorschläge gerne als [Issue](https://github.com/SeaLife/forgejo-gitlab-theme/issues).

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
