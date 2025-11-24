# Script de déploiement automatisé Firebase pour Windows PowerShell
# Usage: .\deploy.ps1 [environnement]
# Exemples: .\deploy.ps1 dev, .\deploy.ps1 prod

param(
    [string]$Environment = "prod"
)

# Fonction pour afficher les messages avec couleurs
function Write-Info {
    param([string]$Message)
    Write-Host "ℹ $Message" -ForegroundColor Cyan
}

function Write-Success {
    param([string]$Message)
    Write-Host "✓ $Message" -ForegroundColor Green
}

function Write-Error {
    param([string]$Message)
    Write-Host "✗ $Message" -ForegroundColor Red
}

function Write-Warning {
    param([string]$Message)
    Write-Host "⚠ $Message" -ForegroundColor Yellow
}

Write-Info "Déploiement pour l'environnement: $Environment"

# 1. Vérifier que Firebase CLI est installé
try {
    $null = firebase --version
    Write-Success "Firebase CLI détecté"
} catch {
    Write-Error "Firebase CLI n'est pas installé!"
    Write-Info "Installez-le avec: npm install -g firebase-tools"
    exit 1
}

# 2. Vérifier que l'utilisateur est connecté à Firebase
try {
    $null = firebase projects:list 2>&1
    Write-Success "Utilisateur Firebase authentifié"
} catch {
    Write-Error "Vous n'êtes pas connecté à Firebase!"
    Write-Info "Connectez-vous avec: firebase login"
    exit 1
}

# 3. Nettoyer les builds précédents
Write-Info "Nettoyage des builds précédents..."
Set-Location recettes_front
if (Test-Path "dist") {
    Remove-Item -Recurse -Force dist
}
Write-Success "Nettoyage terminé"

# 4. Installer les dépendances frontend
Write-Info "Installation des dépendances frontend..."
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Error "Erreur lors de l'installation des dépendances"
    exit 1
}
Write-Success "Dépendances installées"

# 5. Build du frontend selon l'environnement
if ($Environment -eq "dev") {
    Write-Info "Build du frontend en mode développement..."
    npm run build:dev
} else {
    Write-Info "Build du frontend en mode production..."
    npm run build
}
if ($LASTEXITCODE -ne 0) {
    Write-Error "Erreur lors du build"
    exit 1
}
Write-Success "Build frontend terminé"

# Retour à la racine
Set-Location ..

# 6. Déployer les règles Firestore
Write-Info "Déploiement des règles Firestore..."
firebase deploy --only firestore:rules
Write-Success "Règles Firestore déployées"

# 7. Déployer les index Firestore
Write-Info "Déploiement des index Firestore..."
firebase deploy --only firestore:indexes
Write-Success "Index Firestore déployés"

# 8. Déployer les règles Storage
Write-Info "Déploiement des règles Storage..."
firebase deploy --only storage
Write-Success "Règles Storage déployées"

# 9. Déployer le site (Hosting)
Write-Info "Déploiement du site sur Firebase Hosting..."
firebase deploy --only hosting
Write-Success "Site déployé sur Firebase Hosting"

# 10. Afficher les URLs
Write-Success "═══════════════════════════════════════════════════════"
Write-Success "       🎉 DÉPLOIEMENT RÉUSSI ! 🎉"
Write-Success "═══════════════════════════════════════════════════════"
Write-Host ""
Write-Info "Votre application est maintenant en ligne!"
Write-Host ""

# Récupérer le project ID depuis .firebaserc
if (Test-Path ".firebaserc") {
    $firebaserc = Get-Content ".firebaserc" | ConvertFrom-Json
    $ProjectId = $firebaserc.projects.default
    
    if ($ProjectId) {
        Write-Host "🌐 URL de l'application:" -ForegroundColor Green
        Write-Host "   https://$ProjectId.web.app"
        Write-Host ""
        Write-Host "📊 Console Firebase:" -ForegroundColor Green
        Write-Host "   https://console.firebase.google.com/project/$ProjectId/overview"
    }
} else {
    Write-Warning "Impossible de récupérer l'URL. Vérifiez dans la console Firebase."
}

Write-Host ""
Write-Success "═══════════════════════════════════════════════════════"
