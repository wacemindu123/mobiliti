#!/bin/bash
# Every check this repo has. GitHub runs this same file. It needs uv, Node and git.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
export EXPO_NO_TELEMETRY=1 EXPO_OFFLINE=1 CI=1 VIRTUAL_ENV="$PWD/backend/.venv-check"
command -v uv > /dev/null || { echo "check: uv is not installed"; exit 1; }
[ -d "$VIRTUAL_ENV" ] || uv venv --quiet --python 3.12 "$VIRTUAL_ENV" || exit 1
uv pip sync --quiet backend/requirements.lock || exit 1
npm ci --prefix MobilitiExpo --no-audit --no-fund --loglevel=error || exit 1

failed=()
run() {
  local name=$1 start=$SECONDS; shift
  if "$@"; then echo "ok    $name ($((SECONDS - start)) s)"; else echo "FAIL  $name"; failed+=("$name"); fi
}
app() { (cd MobilitiExpo && "$@"); }
run "server lint" "$VIRTUAL_ENV/bin/ruff" check --quiet backend
run "server tests" "$VIRTUAL_ENV/bin/pytest" -q -p no:cacheprovider backend/tests
run "app versions" node scripts/check-expo-versions.mjs
run "app types" app npx tsc --noEmit
run "app lint" app npx eslint . --max-warnings 0
run "app bundle" app npx expo export --platform ios --no-bytecode --output-dir dist
[ ${#failed[@]} -eq 0 ] || { echo "check: failed: ${failed[*]}"; exit 1; }
echo "check: all good"
