#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VENV_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/wryterio-bookler-venv"
REQUIREMENTS="${ROOT_DIR}/vendor/bookler/requirements-export.txt"

if ! command -v python3 >/dev/null 2>&1; then
  echo "python3 is required but was not found in PATH."
  exit 1
fi

if [[ "$(uname -s)" == "Darwin" ]] && ! python3 -c "import weasyprint" >/dev/null 2>&1; then
  echo "WeasyPrint dependencies are missing."
  echo "Install them with: brew install pango"
fi

python3 -m venv "${VENV_DIR}"
"${VENV_DIR}/bin/pip" install --upgrade pip
"${VENV_DIR}/bin/pip" install -r "${REQUIREMENTS}"

echo "Bookler export environment ready at ${VENV_DIR}"
echo "Set BOOKLER_PYTHON=${VENV_DIR}/bin/python before running Wryterio exports locally."
