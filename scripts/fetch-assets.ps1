# Telecharge les images Unsplash en WebP local (performance + fiabilite, plus de dependance CDN au rendu)
# Usage: powershell -File scripts\fetch-assets.ps1
[CmdletBinding()]
param()

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$destDir = Join-Path $PSScriptRoot "..\public\assets"
if (-not (Test-Path $destDir)) { New-Item -ItemType Directory -Path $destDir | Out-Null }

# name -> unsplash photo id
$images = [ordered]@{
  # --- Hero / ambiance ---
  'hero_architecture' = 'photo-1486406146926-c627a92ad1ab'   # tour de verre bleu, premium
  'img_dashboard'     = 'photo-1551288049-bebda4e38f71'      # laptop dashboard sombre
  'img_analytics'     = 'photo-1460925895917-afdab827c52f'   # graphiques laptop
  # --- Produits ---
  'img_savings'       = 'photo-1579621970563-ebec7560ff3e'   # pieces / epargne (personale)
  'img_car'           = 'photo-1449965408869-eaa3f722e40d'   # voiture route crepuscule (auto)
  'img_car2'          = 'photo-1555215695-3004980ad54e'      # BMW bleue (auto alt)
  'img_home'          = 'photo-1560518883-ce09059eeffa'      # maison (immobiliare)
  'img_interior'      = 'photo-1484154218962-a197022b5858'   # interieur renovation
  'img_calc'          = 'photo-1554224155-6726b3ff858f'      # calculatrice (consolidamento)
  'img_moto'          = 'photo-1558618666-fcd25c85f82e'      # moto
  # --- Business / humain ---
  'img_meeting'       = 'photo-1600880292203-757bb62b4baf'   # reunion business
  'img_team'          = 'photo-1522071820081-009f0129c71c'   # equipe
  'img_signing'       = 'photo-1450101499163-c8848c66ca85'   # signature contrat
  'img_handshake'     = 'photo-1521791136064-7986c2920216'   # poignee de main
  'img_payment'       = 'photo-1556742049-0cfed4f6a45d'      # paiement POS
  'img_planning'      = 'photo-1454165804606-c3d57bc86b40'   # bureau planning
  'img_growth'        = 'photo-1553729459-efe14ef6055d'      # croissance
  'img_advisor'       = 'photo-1573497019940-1c28c88b4f3e'   # conseillere pro
  'img_support'       = 'photo-1573164713988-8665fc963095'   # femme laptop bureau
  'img_office'        = 'photo-1497366216548-37526070297c'   # bureau lumineux
  # --- Villes (landings SEO) ---
  'city_milano'       = 'photo-1513542789411-b6a5d4f31634'
  'city_roma'         = 'photo-1552832230-c0197dd311b5'
  'city_torino'       = 'photo-1594489428504-5c0c480a15fd'
  'city_napoli'       = 'photo-1534308983496-4fabb1a015ee'
  'city_firenze'      = 'photo-1543429776-2782f8f3e2b4'
}

$results = @()
foreach ($entry in $images.GetEnumerator()) {
  $name = $entry.Key
  $url  = "https://images.unsplash.com/$($entry.Value)?q=80&w=2400&fm=webp&fit=crop"
  $out  = Join-Path $destDir "$name.webp"
  try {
    Invoke-WebRequest -Uri $url -OutFile $out -UseBasicParsing -TimeoutSec 60
    $size = (Get-Item $out).Length
    $kb = [math]::Round($size / 1KB, 0)
    $results += [pscustomobject]@{ Name = $name; Status = 'OK'; KB = $kb }
    Write-Host ("OK   {0,-20} {1,6} KB" -f $name, $kb) -ForegroundColor Green
  } catch {
    $results += [pscustomobject]@{ Name = $name; Status = 'FAIL'; KB = 0 }
    Write-Host ("FAIL {0,-20} {1}" -f $name, $_.Exception.Message) -ForegroundColor Red
  }
}

$failed = $results | Where-Object { $_.Status -eq 'FAIL' }
Write-Host ""
Write-Host ("Termine : {0} OK, {1} echecs" -f ($results.Count - $failed.Count), $failed.Count)
