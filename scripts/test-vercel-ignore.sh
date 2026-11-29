#!/bin/sh
# Exercises vercel.json's ignoreCommand in a throwaway repo.
# Vercel: exit 0 = skip the build, anything else = build.
set -eu
ROOT=$(cd "$(dirname "$0")/.." && pwd)
CMD=$(node -e 'process.stdout.write(require(process.argv[1]).ignoreCommand)' "$ROOT/vercel.json")
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
cd "$TMP"
git init -q
git config user.email test@example.com
git config user.name test
git config core.autocrlf false
commit() { mkdir -p "$(dirname "$1")"; echo "$2" >> "$1"; git add -A; git commit -qm "$1"; git rev-parse HEAD; }

BASE=$(commit content/notes/a.json 1)
MD=$(commit README.md 1)
DOCS=$(commit docs/plan.txt 1)
NOTES=$(commit content/notes/a.json 2)   # pretend this deploy failed or was cancelled
MD2=$(commit notes/README.md 2)

fail=0
check() { # name expected previous_sha commit_sha
  set +e
  VERCEL_GIT_PREVIOUS_SHA="$3" VERCEL_GIT_COMMIT_SHA="$4" sh -c "$CMD" >/dev/null 2>&1
  got=$?
  set -e
  if [ "$got" = "$2" ]; then echo "ok   $1"; else echo "FAIL $1 (want $2, got $got)"; fail=1; fi
}

check "markdown-only since last deploy skips"     0 "$BASE"  "$MD"
check "docs-only since last deploy skips"         0 "$MD"    "$DOCS"
check "notes change builds"                       1 "$DOCS"  "$NOTES"
check "md after undeployed notes commit builds"   1 "$DOCS"  "$MD2"
check "md after deployed notes commit skips"      0 "$NOTES" "$MD2"
check "empty previous SHA builds"                 1 ""       "$MD2"
check "previous SHA missing from clone builds"    1 "0123456789abcdef0123456789abcdef01234567" "$MD2"
check "garbage previous SHA builds"               1 "not-a-sha" "$MD2"
exit $fail
