#!/bin/sh
# Read KEY=value from an env file (no shell sourcing — safe for dash/sh).
# Usage: val="$(env_get .env.production POSTGRES_USER)"
env_get() {
  file="$1"
  key="$2"
  grep -E "^${key}=" "$file" 2>/dev/null | tail -1 | cut -d= -f2- \
    | sed 's/^[[:space:]]*//;s/[[:space:]]*$//' \
    | tr -d '\r' \
    | sed 's/^"\(.*\)"$/\1/;s/'\''\(.*\)'\''$/\1/'
}

env_require() {
  file="$1"
  key="$2"
  val="$(env_get "$file" "$key")"
  if [ -z "$val" ]; then
    echo "Missing ${key} in ${file}" >&2
    exit 1
  fi
  printf '%s' "$val"
}
