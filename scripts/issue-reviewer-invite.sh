#!/usr/bin/env bash
# Issues one expiring, single-use Reviewer invitation code.
#
# Usage:
#   ./scripts/issue-reviewer-invite.sh [expiry_days]
#
# This script reads the local .env file and inserts only a SHA-256 hash into
# reviewer_invitation_codes. The plain code is printed once for the operator
# to share privately with the intended Reviewer. It is never stored in the DB.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [ ! -f .env ]; then
  echo "Missing .env file. Configure the database variables first." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1091
source .env
set +a

: "${DB_HOST:?DB_HOST must be set in .env}"
: "${DB_PORT:?DB_PORT must be set in .env}"
: "${DB_NAME:?DB_NAME must be set in .env}"
: "${DB_USERNAME:?DB_USERNAME must be set in .env}"
: "${DB_PASSWORD:?DB_PASSWORD must be set in .env}"

EXPIRY_DAYS="${1:-7}"
case "$EXPIRY_DAYS" in
  ''|*[!0-9]*)
    echo "Usage: $0 [expiry_days]" >&2
    exit 1
    ;;
esac
if [ "$EXPIRY_DAYS" -lt 1 ] || [ "$EXPIRY_DAYS" -gt 365 ]; then
  echo "expiry_days must be between 1 and 365." >&2
  exit 1
fi

CODE="$(openssl rand -hex 24)"

if command -v shasum >/dev/null 2>&1; then
  CODE_HASH="$(printf '%s' "$CODE" | shasum -a 256 | awk '{print $1}')"
else
  CODE_HASH="$(printf '%s' "$CODE" | sha256sum | awk '{print $1}')"
fi

# The backend's JDBC URL uses serverTimezone=UTC, so DATETIME values written
# through Java are stored in UTC. Store invitation expiry in UTC as well.
EXPIRES_AT="$(python3 - "$EXPIRY_DAYS" <<'PY'
import datetime
import sys

days = int(sys.argv[1])
print((datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=days)).strftime('%Y-%m-%d %H:%M:%S'))
PY
)"

MYSQL_BIN="${MYSQL_BIN:-}"
if [ -z "$MYSQL_BIN" ]; then
  if command -v mysql >/dev/null 2>&1; then
    MYSQL_BIN="$(command -v mysql)"
  elif [ -x /opt/homebrew/opt/mysql/bin/mysql ]; then
    MYSQL_BIN="/opt/homebrew/opt/mysql/bin/mysql"
  else
    echo "mysql client not found. Set MYSQL_BIN to its path." >&2
    exit 1
  fi
fi

MYSQL_PWD="$DB_PASSWORD" "$MYSQL_BIN" \
  -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USERNAME" "$DB_NAME" \
  --execute="INSERT INTO reviewer_invitation_codes (code_hash, expires_at, created_at) VALUES ('$CODE_HASH', '$EXPIRES_AT', UTC_TIMESTAMP(6));"

echo "Reviewer invitation created (single-use, expires $EXPIRES_AT UTC)."
echo "Invitation code (shown once): $CODE"
