#!/usr/bin/env bash
# Everything CI runs: typecheck, then the tests (the token contract, contrast, both surface files
# equal, Tailwind 4 and Sass builds of a fixture app, the plugin manifests).
set -euo pipefail
cd "$(dirname "$0")/.."
step() { printf '\n\033[1m▶ %s\033[0m\n' "$1"; }
step "typecheck"; yarn typecheck
step "tests"; yarn test
printf '\n\033[32m✔ check passed\033[0m\n'
