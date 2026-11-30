#!/usr/bin/env bash
# Decide whether this GitHub Actions run needs the full lint/typecheck/test/build.
# Notes-only pushes to main already get a Vercel production build, so skip the second full build.
set -euo pipefail

full=true

if [ "${GITHUB_EVENT_NAME:-}" = "push" ] && [ "${GITHUB_REF:-}" = "refs/heads/main" ]; then
  before="${CI_BEFORE:-}"
  after="${GITHUB_SHA:-HEAD}"
  if [ -n "$before" ] && [ "$before" != "0000000000000000000000000000000000000000" ] && git cat-file -e "${before}^{commit}" >/dev/null 2>&1; then
    if changed="$(git diff --name-only "$before" "$after")"; then
      code="$(printf '%s\n' "$changed" | grep -Ev '^(content/notes/|public/notes/)' | grep -Ev '\.md$|^docs/' || true)"
      if [ -z "$code" ]; then
        full=false
      fi
    fi
  fi
fi

# Pull requests always run the full check (markdown-only PRs never start this workflow).
echo "full=$full"
if [ -n "${GITHUB_OUTPUT:-}" ]; then
  echo "full=$full" >> "$GITHUB_OUTPUT"
fi
