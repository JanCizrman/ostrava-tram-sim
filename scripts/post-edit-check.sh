#!/usr/bin/env bash
set -u

RAW="$(cat || true)"
FILE_PATH="$(python3 - "$RAW" <<'PY'
import json, sys
try:
    data = json.loads(sys.argv[1]) if sys.argv[1].strip() else {}
    print(data.get("toolCall", {}).get("args", {}).get("Path", "") or "")
except Exception:
    print("")
PY
)"

if [[ -n "$FILE_PATH" && -f "$FILE_PATH" ]]; then
  case "${FILE_PATH,,}" in
    *.json)
      python3 -m json.tool "$FILE_PATH" >/dev/null 2>&1 || echo "post-edit-check: nevalidni JSON v $FILE_PATH" >&2
      ;;
    *.py)
      python3 -m py_compile "$FILE_PATH" 2>&1 || echo "post-edit-check: chyba syntaxe Python v $FILE_PATH" >&2
      ;;
    *.js|*.mjs)
      node --check "$FILE_PATH" 2>&1 || echo "post-edit-check: chyba syntaxe JS v $FILE_PATH" >&2
      ;;
  esac
fi

echo '{}'
exit 0
