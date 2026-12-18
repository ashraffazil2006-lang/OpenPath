#!/usr/bin/env bash
# OpenPath uses the shared Local Instance MySQL Server on port 3306 (managed by
# macOS System Settings -> MySQL), so this script intentionally does NOT shut down
# port 3306 to protect unrelated schemas on the machine.
#
# Pass --stop-legacy-3307 only if you explicitly want to shut down the retired
# Homebrew MySQL 3307 fallback socket (/tmp/openpath-mysql.sock).

set -euo pipefail

if [ "${1:-}" = "--stop-legacy-3307" ]; then
  MYSQLADMIN="${MYSQLADMIN:-/opt/homebrew/opt/mysql/bin/mysqladmin}"
  SOCKET="/tmp/openpath-mysql.sock"
  if "$MYSQLADMIN" --socket="$SOCKET" -u root ping >/dev/null 2>&1; then
    "$MYSQLADMIN" --socket="$SOCKET" -u root shutdown
    echo "Stopped legacy Homebrew MySQL instance on socket $SOCKET."
  else
    echo "Legacy MySQL instance is not running on $SOCKET."
  fi
  exit 0
fi

echo "Local Instance 3306 is managed via macOS System Settings -> MySQL and was left running safely."
