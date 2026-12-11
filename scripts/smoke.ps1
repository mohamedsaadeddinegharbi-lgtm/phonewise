# Smoke test PhoneWise : vérifie en quelques secondes que l'application déployée répond.
# Résultat : PASSED (code de sortie 0) ou FAILED (code de sortie 1), écrit dans reports/smoke-result.txt
param(
    [string]$BaseUrl = 'http://localhost:5000',
    [string]$OutFile = 'reports/smoke-result.txt',
    [int]$TimeoutSec = 60
)

$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force -Path (Split-Path $OutFile) | Out-Null

$checks = @(
    @{ Name = 'API health (API + base de donnees)'; Path = '/api/health';          Expect = '"status":"UP"' },
    @{ Name = 'Liste des smartphones';               Path = '/api/phones';          Expect = '"model"' },
    @{ Name = 'Filtre budget';                        Path = '/api/phones?maxPrice=1000'; Expect = '[' },
    @{ Name = 'Liste des marques';                    Path = '/api/brands';          Expect = '"name"' },
    @{ Name = 'Filtre ecran (120 Hz)';                Path = '/api/phones/display?minHz=120'; Expect = '"model"' },
    @{ Name = 'Front React (index.html)';             Path = '/';                    Expect = '<div id="root">' },
    @{ Name = 'Route protegee sans jeton -> 401';     Path = '/api/auth/me';         Status = 401 }
)

function Invoke-Check($url) {
    try {
        $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 5
        return @{ Status = [int]$r.StatusCode; Body = $r.Content }
    } catch [System.Net.WebException] {
        if ($_.Exception.Response) { return @{ Status = [int]$_.Exception.Response.StatusCode; Body = '' } }
        return @{ Status = 0; Body = $_.Exception.Message }
    }
}

# 1) Attendre que l'application soit prête (le conteneur peut mettre quelques secondes à démarrer)
Write-Host "=== Smoke test sur $BaseUrl ==="
$deadline = (Get-Date).AddSeconds($TimeoutSec)
do {
    $h = Invoke-Check "$BaseUrl/api/health"
    if ($h.Status -eq 200) { break }
    Start-Sleep -Seconds 2
} while ((Get-Date) -lt $deadline)

# 2) Exécuter chaque vérification
$lines = @("Smoke test PhoneWise - $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')", "URL : $BaseUrl", '')
$failed = 0
foreach ($c in $checks) {
    $res = Invoke-Check "$BaseUrl$($c.Path)"
    $expectedStatus = if ($c.Status) { $c.Status } else { 200 }
    $ok = ($res.Status -eq $expectedStatus) -and (-not $c.Expect -or $res.Body.Contains($c.Expect))
    $status = if ($ok) { 'PASSED' } else { 'FAILED'; $failed++ }
    $line = '{0,-7} {1,-38} GET {2} -> HTTP {3}' -f $status, $c.Name, $c.Path, $res.Status
    Write-Host $line
    $lines += $line
}

$global = if ($failed -eq 0) { 'PASSED' } else { 'FAILED' }
$lines += '', "RESULTAT GLOBAL : $global ($($checks.Count - $failed)/$($checks.Count) verifications reussies)"
$lines | Set-Content -Path $OutFile -Encoding UTF8
Write-Host "=== SMOKE TEST $global ==="

if ($failed -gt 0) { exit 1 } else { exit 0 }
