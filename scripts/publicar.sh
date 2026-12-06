#!/usr/bin/env bash
# Único caminho para publicar o Pizzabronz em produção.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if command -v python3 >/dev/null 2>&1; then
  PY=python3
elif command -v python >/dev/null 2>&1; then
  PY=python
else
  echo "Precisa de Python 3 para rodar scripts/publicar.sh." >&2
  exit 1
fi
exec "$PY" "$ROOT/scripts/publicar.py" "$@"
