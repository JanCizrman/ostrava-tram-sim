param(
  [string]$SourcePath = "public/assets/shop_sheet.png",
  [string]$OutDir = "public/assets/shop"
)

Add-Type -AssemblyName System.Drawing

if (-not (Test-Path $SourcePath)) {
  throw "Source shop sheet not found: $SourcePath"
}

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$src = New-Object System.Drawing.Bitmap($SourcePath)

# Clean 3D model crop boxes for 1024x576 sheet (excluding card titles, spec text, prices, and buttons)
$crops = @(
  @{ Name = "t3-solo.png";       X = 48;  Y = 143; W = 286; H = 111 },
  @{ Name = "t3-souprava.png";   X = 368; Y = 143; W = 286; H = 111 },
  @{ Name = "variolf.png";       X = 688; Y = 143; W = 288; H = 111 },
  @{ Name = "stadler-nova.png";  X = 48;  Y = 357; W = 286; H = 106 },
  @{ Name = "vozovna-lv2.png";   X = 368; Y = 357; W = 286; H = 106 },
  @{ Name = "zastavka-modern.png"; X = 688; Y = 357; W = 288; H = 106 }
)

foreach ($c in $crops) {
  $rect = New-Object System.Drawing.Rectangle($c.X, $c.Y, $c.W, $c.H)
  $dst = New-Object System.Drawing.Bitmap($c.W, $c.H, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($dst)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($src, (New-Object System.Drawing.Rectangle(0, 0, $c.W, $c.H)), $rect, [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()

  # Soft edge vignette alpha fade so crops blend seamlessly onto #1f2c38 cards
  $padX = 16.0
  $padY = 12.0
  for ($py = 0; $py -lt $c.H; $py++) {
    $ay = 1.0
    if ($py -lt $padY) { $ay = $py / $padY }
    elseif ($py -gt ($c.H - 1 - $padY)) { $ay = ($c.H - 1 - $py) / $padY }
    for ($px = 0; $px -lt $c.W; $px++) {
      $ax = 1.0
      if ($px -lt $padX) { $ax = $px / $padX }
      elseif ($px -gt ($c.W - 1 - $padX)) { $ax = ($c.W - 1 - $px) / $padX }
      $alpha = [Math]::Max(0.0, [Math]::Min(1.0, $ax * $ay))
      if ($alpha -lt 0.999) {
        $col = $dst.GetPixel($px, $py)
        $dst.SetPixel($px, $py, [System.Drawing.Color]::FromArgb([int]($alpha * 255), $col.R, $col.G, $col.B))
      }
    }
  }

  $outPath = Join-Path $OutDir $c.Name
  $dst.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $dst.Dispose()
  Write-Output "Extracted $outPath ($($c.W)x$($c.H))"
}

$src.Dispose()
