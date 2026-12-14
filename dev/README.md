# Testumgebung

Docker-Compose-Stack (Forgejo 17 + PostgreSQL 17) zum Entwickeln und Testen des Themes.
Nicht für den Produktivbetrieb gedacht.

`../custom/public` und `../custom/templates` werden schreibgeschützt in den Container eingebunden:
CSS/JS-Änderungen sind nach einem Browser-Reload sichtbar, Template-Änderungen nach `docker compose restart forgejo`.

## Start

Alle Befehle im Ordner `dev/`:

```bash
cp .env.example .env        # Passwort setzen
docker compose up -d
scripts/create-admin.sh <user> <email>   # Admin anlegen, gibt Initialpasswort aus
```

- Web: http://localhost:3400
- SSH: `ssh://git@localhost:2223/<user>/<repo>.git`

Ports über `FORGEJO_HTTP_PORT` / `FORGEJO_SSH_PORT` in `.env` änderbar. Compose-Projekt `forgejo-lab` mit eigenen Volumes.

## Demo-Daten

- `FORGEJO_USER=<admin> FORGEJO_PASS=<pw> scripts/seed-demo.sh`: Org `acme`, Repos, Labels, Issues, PR, Release.
- `scripts/seed-bulk.sh` (gleiche Variablen): `acme/monorepo` mit ~160 Commits, Feature-Branches/Merges, Tags und
  60 Issues für Layout-Tests mit viel Inhalt.

## Aufräumen

```bash
docker compose down        # Container stoppen
docker compose down -v     # zusätzlich alle Daten (Volumes) löschen
```
