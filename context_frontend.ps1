# context_frontend.ps1
# Chemin : MINFI-VERIFICATION/context_frontend.ps1
# Usage  : .\context_frontend.ps1

$output = "frontend_context.txt"
$sep    = "=" * 64

Set-Content $output "" -Encoding UTF8

Add-Content $output $sep -Encoding UTF8
Add-Content $output "CONTEXTE FRONTEND - Systeme de Verification MINFI" -Encoding UTF8
Add-Content $output "Auteur   : STEVE ULRICH FOTSEU - GI 2026 - ENSPY" -Encoding UTF8
Add-Content $output "Frontend : Next.js (TypeScript) + Tailwind CSS" -Encoding UTF8
Add-Content $output $sep -Encoding UTF8

$files = @(
    "frontend\.env.local",
    "frontend\next.config.ts",
    "frontend\src\types\index.ts",
    "frontend\src\lib\api.ts",
    "frontend\src\lib\auth.ts",
    "frontend\src\app\globals.css",
    "frontend\src\app\layout.tsx",
    "frontend\src\app\page.tsx",
    "frontend\src\app\login\page.tsx",
    "frontend\src\app\dashboard\page.tsx",
    "frontend\src\app\historique\page.tsx",
    "frontend\src\app\admin\page.tsx",
    "frontend\src\components\Layout.tsx"
)

foreach ($file in $files) {
    $fullPath = "$PSScriptRoot\$file"
    if (Test-Path $fullPath) {
        Add-Content $output "" -Encoding UTF8
        Add-Content $output $sep -Encoding UTF8
        Add-Content $output "FICHIER : $file" -Encoding UTF8
        Add-Content $output $sep -Encoding UTF8
        Get-Content $fullPath -Encoding UTF8 | Add-Content $output -Encoding UTF8
        Write-Host "  OK : $file" -ForegroundColor Green
    } else {
        Write-Host "  MANQUANT : $file" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "OK - Contexte frontend genere : $output" -ForegroundColor Green
Write-Host "   Taille : $((Get-Item $output).Length / 1KB -as [int]) Ko"
Write-Host "Ouvre frontend_context.txt et copie le contenu dans Claude."