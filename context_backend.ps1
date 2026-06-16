# context_backend.ps1
# Chemin : MINFI-VERIFICATION/context_backend.ps1
# Usage  : .\context_backend.ps1

$output = "backend_context.txt"
$sep    = "=" * 64

Set-Content $output "" -Encoding UTF8

Add-Content $output $sep -Encoding UTF8
Add-Content $output "CONTEXTE BACKEND - Systeme de Verification MINFI" -Encoding UTF8
Add-Content $output "Auteur  : STEVE ULRICH FOTSEU - GI 2026 - ENSPY" -Encoding UTF8
Add-Content $output "Backend : FastAPI + PostgreSQL + XLM-RoBERTa" -Encoding UTF8
Add-Content $output $sep -Encoding UTF8

$files = @(
    "backend\.env",
    "backend\requirements.txt",
    "backend\create_admin.py",
    "backend\app\config.py",
    "backend\app\main.py",
    "backend\app\core\database.py",
    "backend\app\core\security.py",
    "backend\app\models\user.py",
    "backend\app\models\historique.py",
    "backend\app\schemas\user.py",
    "backend\app\schemas\verification.py",
    "backend\app\services\classifier.py",
    "backend\app\services\decision_engine.py",
    "backend\app\middleware\jwt_middleware.py",
    "backend\app\routes\auth.py",
    "backend\app\routes\verification.py",
    "backend\app\routes\historique.py"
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
Write-Host "OK - Contexte backend genere : $output" -ForegroundColor Green
Write-Host "   Taille : $((Get-Item $output).Length / 1KB -as [int]) Ko"
Write-Host "Ouvre backend_context.txt et copie le contenu dans Claude."