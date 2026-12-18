#!/usr/bin/env bash
# Verifies connectivity to OpenPath's configured MySQL instance (Local Instance 3306).
# Does NOT launch or depend on the legacy Homebrew port 3307 instance, and does NOT
# touch passwords or other databases.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
if [ -f "$ROOT_DIR/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env"
  set +a
fi

HOST="${DB_HOST:-127.0.0.1}"
PORT="${DB_PORT:-3306}"
DB_NAME="${DB_NAME:-openpath_db}"
DB_USER="${DB_USERNAME:-openpath_user}"

MYSQL_BIN="${MYSQL_BIN:-$(command -v mysql || echo /opt/homebrew/opt/mysql/bin/mysql)}"
if [ ! -x "$MYSQL_BIN" ]; then
  echo "mysql client not found in PATH or at /opt/homebrew/opt/mysql/bin/mysql." >&2
  exit 1
fi

if [ -n "${DB_PASSWORD:-}" ]; then
  if MYSQL_PWD="$DB_PASSWORD" "$MYSQL_BIN" -h "$HOST" -P "$PORT" --protocol=TCP -u "$DB_USER" "$DB_NAME" -e "SELECT 1;" >/dev/null 2>&1; then
    echo "OpenPath MySQL is ready on $HOST:$PORT (database: $DB_NAME, user: $DB_USER)."
    exit 0
  fi
fi

# Fallback TCP port liveness check without printing credentials
if nc -z "$HOST" "$PORT" >/dev/null 2>&1; then
  echo "MySQL TCP port $PORT is listening on $HOST, but authentication for $DB_USER failed or DB_PASSWORD is missing in .env." >&2
  exit 1
fi

echo "MySQL Server is not listening on $HOST:$PORT." >&2
echo "Start Local Instance $PORT in macOS System Settings -> MySQL (or MySQL Workbench)." >&2
exit 1
