$ErrorActionPreference = 'SilentlyContinue'

function Write-Decision([string]$decision, [string]$reason = '') {
  if ($reason) {
    $obj = @{ decision = $decision; reason = $reason }
  } else {
    $obj = @{ decision = $decision }
  }
  [Console]::Out.WriteLine(($obj | ConvertTo-Json -Compress))
  exit 0
}

$raw = [Console]::In.ReadToEnd()
if ([string]::IsNullOrWhiteSpace($raw)) {
  Write-Decision 'allow'
}

try {
  $payload = $raw | ConvertFrom-Json
} catch {
  Write-Decision 'allow'
}

$cmd = ''
if ($payload.toolCall -and $payload.toolCall.args -and $payload.toolCall.args.CommandLine) {
  $cmd = [string]$payload.toolCall.args.CommandLine
}

if ([string]::IsNullOrWhiteSpace($cmd)) {
  Write-Decision 'allow'
}

# 1. Blokace destruktivních příkazů
$destructivePatterns = @(
  '(?i)\brm\s+-[^\s]*r[^\s]*f',
  '(?i)\brm\s+-[^\s]*f[^\s]*r',
  '(?i)\bRemove-Item\b[^\n]*-Recurse[^\n]*-Force',
  '(?i)\bRemove-Item\b[^\n]*-Force[^\n]*-Recurse',
  '(?i)\brd\s+/s\s+/q',
  '(?i)\bdel\s+/f\s+/s',
  '(?i)\bgit\s+push\b[^\n]*(--force|-f\b)',
  '(?i)\bgit\s+reset\s+--hard\b'
)

foreach ($pat in $destructivePatterns) {
  if ($cmd -match $pat) {
    Write-Decision 'deny' "Zablokováno hookem guard-command: nebezpečný nebo destruktivní příkaz ($pat)."
  }
}

# 2. Blokace čtení tajných .env souborů (povolí .env.example)
if ($cmd -match '(?i)\b(cat|type|Get-Content|gc|more|head|tail|Select-String)\b[^\n]*\.env(\b|\.)' -and $cmd -notmatch '(?i)\.env\.example') {
  Write-Decision 'deny' 'Zablokováno hookem guard-command: přímé čtení .env souborů je zakázáno.'
}

# 3. Upozornění na nefiltrované spouštění testů bez --bail
if (($cmd -match '(?i)\bvitest\b' -and $cmd -notmatch '(?i)--bail\b') -or ($cmd -match '(?i)\bnpm\s+test\b' -and $cmd -notmatch '(?i)--\s+')) {
  Write-Decision 'ask' "Nepoužívej nefiltrované testy: spusť cíleně 'npx vitest run <soubor> --bail 1' (s prefixem rtk)."
}

Write-Decision 'allow'
