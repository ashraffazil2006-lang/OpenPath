#!/usr/bin/env bash
# Stops the dedicated OpenPath MySQL instance (port 3307) via its own socket.
# It never touches any other MySQL server on the machine.

set -euo pipefail

MYSQLADMIN="${MYSQLADMIN:-/opt/homebrew/opt/mysql/bin/mysqladmin}"
SOCKET="/tmp/openpath-mysql.sock"

if "$MYSQLADMIN" --socket="$SOCKET" -u root ping >/dev/null 2>&1; then
  "$MYSQLADMIN" --socket="$SOCKET" -u root shutdown
  echo "OpenPath MySQL stopped."
else
  echo "OpenPath MySQL is not running on $SOCKET."
fi
