#!/bin/bash

# Script de déploiement automatisé Firebase
# Usage: ./deploy.sh [environnement]
# Exemples: ./deploy.sh dev, ./deploy.sh prod

set -e  # Arrêter le script en cas d'erreur

# Couleurs pour les messages
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Fonction pour afficher les messages
log_info() {
    echo -e "${BLUE}ℹ ${1}${NC}"
}

log_success() {
    echo -e "${GREEN}✓ ${1}${NC}"
}

log_error() {
    echo -e "${RED}✗ ${1}${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠ ${1}${NC}"
}

# Vérifier les arguments
ENVIRONMENT=${1:-"prod"}

log_info "Déploiement pour l'environnement: $ENVIRONMENT"

# 1. Vérifier que Firebase CLI est installé
if ! command -v firebase &> /dev/null; then
    log_error "Firebase CLI n'est pas installé!"
    log_info "Installez-le avec: npm install -g firebase-tools"
    exit 1
fi

log_success "Firebase CLI détecté"

# 2. Vérifier que l'utilisateur est connecté à Firebase
if ! firebase projects:list &> /dev/null; then
    log_error "Vous n'êtes pas connecté à Firebase!"
    log_info "Connectez-vous avec: firebase login"
    exit 1
fi

log_success "Utilisateur Firebase authentifié"

# 3. Nettoyer les builds précédents
log_info "Nettoyage des builds précédents..."
cd recettes_front
rm -rf dist
log_success "Nettoyage terminé"

# 4. Installer les dépendances frontend
log_info "Installation des dépendances frontend..."
npm install
log_success "Dépendances installées"

# 5. Build du frontend selon l'environnement
if [ "$ENVIRONMENT" == "dev" ]; then
    log_info "Build du frontend en mode développement..."
    npm run build:dev
else
    log_info "Build du frontend en mode production..."
    npm run build
fi
log_success "Build frontend terminé"

# Retour à la racine
cd ..

# 6. Déployer les règles Firestore
log_info "Déploiement des règles Firestore..."
firebase deploy --only firestore:rules
log_success "Règles Firestore déployées"

# 7. Déployer les index Firestore
log_info "Déploiement des index Firestore..."
firebase deploy --only firestore:indexes
log_success "Index Firestore déployés"

# 8. Déployer les règles Storage
log_info "Déploiement des règles Storage..."
firebase deploy --only storage
log_success "Règles Storage déployées"

# 9. Déployer le site (Hosting)
log_info "Déploiement du site sur Firebase Hosting..."
firebase deploy --only hosting
log_success "Site déployé sur Firebase Hosting"

# 10. Afficher les URLs
log_success "═══════════════════════════════════════════════════════"
log_success "       🎉 DÉPLOIEMENT RÉUSSI ! 🎉"
log_success "═══════════════════════════════════════════════════════"
echo ""
log_info "Votre application est maintenant en ligne!"
echo ""

# Récupérer le project ID
PROJECT_ID=$(firebase projects:list | grep "│" | head -n 2 | tail -n 1 | awk '{print $2}')

if [ ! -z "$PROJECT_ID" ]; then
    echo -e "${GREEN}🌐 URL de l'application:${NC}"
    echo -e "   https://${PROJECT_ID}.web.app"
    echo ""
    echo -e "${GREEN}📊 Console Firebase:${NC}"
    echo -e "   https://console.firebase.google.com/project/${PROJECT_ID}/overview"
else
    log_warning "Impossible de récupérer l'URL. Vérifiez dans la console Firebase."
fi

echo ""
log_success "═══════════════════════════════════════════════════════"
