#!/usr/bin/env bash
# Startet die App lokal. ES-Module brauchen einen HTTP-Server.
set -euo pipefail
cd "$(dirname "$0")"
PORT="${1:-8080}"
echo "Büro-App V2 läuft auf http://localhost:${PORT}"
python3 -m http.server "$PORT"
