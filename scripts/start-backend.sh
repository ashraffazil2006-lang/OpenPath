#!/usr/bin/env bash
# Starts the OpenPath Spring Boot backend using the variables in the root .env file.
# Usage: ./scripts/start-backend.sh

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

if [ ! -f "$ROOT_DIR/.env" ]; then
  echo "Missing $ROOT_DIR/.env"
  echo "Copy .env.example to .env and fill in local values first."
  exit 1
fi

set -a
# shellcheck disable=SC1091
source "$ROOT_DIR/.env"
set +a

# On this MacBook, Maven otherwise picks Homebrew's JDK 27.
# Prefer the installed JDK 25 when JAVA_HOME is not already set.
if [ -z "${JAVA_HOME:-}" ] && [ -d "/Library/Java/JavaVirtualMachines/jdk-25.jdk/Contents/Home" ]; then
  export JAVA_HOME="/Library/Java/JavaVirtualMachines/jdk-25.jdk/Contents/Home"
fi

cd "$ROOT_DIR/backend"
echo "Starting OpenPath backend on port ${SERVER_PORT:-8080}..."
exec mvn -ntp spring-boot:run
