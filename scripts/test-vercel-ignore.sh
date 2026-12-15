#!/bin/sh
# Checks that vercel.json never lets a Git push create a cloud build.
# Vercel: ignoreCommand exit 0 = skip the build, anything else = build.
set -eu
cd "$(dirname "$0")/.."
node -e 'const v = require("./vercel.json"); if (v.git.deploymentEnabled !== false) { console.error("FAIL git.deploymentEnabled is not false"); process.exit(1); }'
sh -c "$(node -p 'require("./vercel.json").ignoreCommand')" || { echo "FAIL ignoreCommand would build"; exit 1; }
echo "ok   Git pushes never build"
