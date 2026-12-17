#!/usr/bin/env bash
# Starts the dedicated OpenPath MySQL instance on port 3307 (Homebrew MySQL).
# It does NOT touch another MySQL server that may already be using port 3306.
# This is the same instance that was started manually during Day 1 setup.

set -euo pipefail

MYSQLD="${MYSQLD:-/opt/homebrew/opt/mysql/bin/mysqld}"
MYSQLADMIN="${MYSQLADMIN:-/opt/homebrew/opt/mysql/bin/mysqladmin}"
DATADIR="${OPENPATH_MYSQL_DATADIR:-/opt/homebrew/var/mysql}"
SOCKET="/tmp/openpath-mysql.sock"
PORT="${OPENPATH_MYSQL_PORT:-3307}"

if [ ! -x "$MYSQLD" ]; then
  echo "MySQL server binary not found at $MYSQLD"
  echo "Install it with: brew install mysql"
  exit 1
fi

if "$MYSQLADMIN" --socket="$SOCKET" -u root ping >/dev/null 2>&1; then
  echo "OpenPath MySQL is already running on port $PORT (socket $SOCKET)."
  exit 0
fi

if [ ! -d "$DATADIR/mysql" ]; then
  echo "MySQL data directory is not initialized: $DATADIR"
  echo "Homebrew initializes it automatically when you run: brew install mysql"
  exit 1
fi

nohup "$MYSQLD" \
  --datadir="$DATADIR" \
  --port="$PORT" \
  --socket="$SOCKET" \
  --mysqlx-port=33070 \
  --mysqlx-socket=/tmp/openpath-mysqlx.sock \
  --pid-file="$DATADIR/openpath.pid" \
  --log-error="$DATADIR/openpath.err" \
  >/dev/null 2>&1 &

echo "Starting OpenPath MySQL on port $PORT..."
for _ in $(seq 1 30); do
  if "$MYSQLADMIN" --socket="$SOCKET" -u root ping >/dev/null 2>&1; then
    echo "OpenPath MySQL is running on port $PORT (socket $SOCKET)."
    exit 0
  fi
  sleep 1
done

echo "MySQL did not start in time. Check $DATADIR/openpath.err"
tail -10 "$DATADIR/openpath.err" 2>/dev/null || true
exit 1
