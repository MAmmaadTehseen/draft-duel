#!/usr/bin/env bash
# Runs the Junie CLI installed in .tools/ (see README, "Working with Junie").
# Everything it stores, including the sign-in, stays inside this folder.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export JUNIE_DATA="$ROOT/.tools/.local/share/junie"
export JUNIE_HOME="$ROOT/.tools/junie-home"
export JUNIE_LOG_DIR="$JUNIE_HOME/logs"
export JUNIE_SKIP_UPDATE_CHECK=true
exec "$ROOT/.tools/.local/bin/junie" "$@"
