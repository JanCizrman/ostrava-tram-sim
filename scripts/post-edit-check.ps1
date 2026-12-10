$ErrorActionPreference = 'SilentlyContinue'

$raw = [Console]::In.ReadToEnd()
$filePath = ''

if (-not [string]::IsNullOrWhiteSpace($raw)) {
  try {
    $payload = $raw | ConvertFrom-Json
    if ($payload.toolCall -and $payload.toolCall.args -and $payload.toolCall.args.Path) {
      $filePath = [string]$payload.toolCall.args.Path
    }
  } catch {
  }
}

if (-not [string]::IsNullOrWhiteSpace($filePath) -and (Test-Path -LiteralPath $filePath)) {
  $ext = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
  switch ($ext) {
    '.json' {
      try {
        Get-Content -LiteralPath $filePath -Raw | ConvertFrom-Json | Out-Null
      } catch {
        [Console]::Error.WriteLine("post-edit-check: nevalidni JSON v $filePath`: $_")
      }
    }
    '.py' {
      $pyCmd = Get-Command python -ErrorAction SilentlyContinue
      if ($pyCmd) {
        $err = & python -m py_compile $filePath 2>&1
        if ($LASTEXITCODE -ne 0) {
          [Console]::Error.WriteLine("post-edit-check: chyba syntaxe Python v $filePath`: $err")
        }
      }
    }
    '.js' {
      $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
      if ($nodeCmd) {
        $err = & node --check $filePath 2>&1
        if ($LASTEXITCODE -ne 0) {
          [Console]::Error.WriteLine("post-edit-check: chyba syntaxe JS v $filePath`: $err")
        }
      }
    }
    '.mjs' {
      $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
      if ($nodeCmd) {
        $err = & node --check $filePath 2>&1
        if ($LASTEXITCODE -ne 0) {
          [Console]::Error.WriteLine("post-edit-check: chyba syntaxe MJS v $filePath`: $err")
        }
      }
    }
    '.ts' {
      $repoRoot = Split-Path -Parent $PSScriptRoot
      $esbuildDir = Join-Path $repoRoot 'node_modules\esbuild'
      if ((Test-Path $esbuildDir) -and (Get-Command node -ErrorAction SilentlyContinue)) {
        $err = & node -e "const fs=require('fs'),es=require(process.argv[1]);es.transformSync(fs.readFileSync(process.argv[2],'utf8'),{loader:'ts'});" $esbuildDir $filePath 2>&1
        if ($LASTEXITCODE -ne 0) {
          [Console]::Error.WriteLine("post-edit-check: chyba syntaxe TS v $filePath`: $err")
        }
      }
    }
  }
}

[Console]::Out.WriteLine('{}')
exit 0
