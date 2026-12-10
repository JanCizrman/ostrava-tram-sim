#!/usr/bin/env bash
set -euo pipefail

RAW="$(cat || true)"
if [[ -z "$RAW" ]]; then
  echo '{"decision":"allow"}'
  exit 0
fi

python3 - "$RAW" <<'PY'
import json
import re
import sys

try:
    payload = json.loads(sys.argv[1])
except Exception:
    print('{"decision":"allow"}')
    sys.exit(0)

cmd = str(payload.get("toolCall", {}).get("args", {}).get("CommandLine", "") or "")
if not cmd.strip():
    print('{"decision":"allow"}')
    sys.exit(0)

destructive = [
    r"(?i)\brm\s+-[^\s]*r[^\s]*f",
    r"(?i)\brm\s+-[^\s]*f[^\s]*r",
    r"(?i)\bgit\s+push\b[^\n]*(--force|-f\b)",
    r"(?i)\bgit\s+reset\s+--hard\b",
]
for pat in destructive:
    if re.search(pat, cmd):
        print(json.dumps({"decision": "deny", "reason": f"Zablokováno hookem guard-command: nebezpečný příkaz ({pat})."}))
        sys.exit(0)

if re.search(r"(?i)\b(cat|less|more|head|tail|grep)\b[^\n]*\.env(\b|\.)", cmd) and ".env.example" not in cmd.lower():
    print(json.dumps({"decision": "deny", "reason": "Zablokováno hookem guard-command: přímé čtení .env souborů je zakázáno."}))
    sys.exit(0)

if (re.search(r"(?i)\bvitest\b", cmd) and not re.search(r"(?i)--bail\b", cmd)) or (
    re.search(r"(?i)\bnpm\s+test\b", cmd) and not re.search(r"--\s+", cmd)
):
    print(json.dumps({"decision": "ask", "reason": "Nepoužívej nefiltrované testy: spusť cíleně 'npx vitest run <soubor> --bail 1' (s prefixem rtk)."}))
    sys.exit(0)

print('{"decision":"allow"}')
PY
