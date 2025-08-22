#!/bin/bash

# OmegaStream - Script de démarrage
# Usage: ./scripts/start.sh [dev|prod]

set -e

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
MODE=${1:-dev}
APP_NAME="omegastream"
BACKEND_DIR="./backend"
FRONTEND_DIR="./frontend"

# Fonctions d'affichage
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Vérification de l'environnement
check_environment() {
    log_info "Vérification de l'environnement..."
    
    # Vérifier que le fichier .env existe
    if [ ! -f "$BACKEND_DIR/.env" ]; then
        log_error "Fichier .env non trouvé dans $BACKEND_DIR"
        log_info "Veuillez copier .env.example en .env et le configurer"
        exit 1
    fi
    
    log_success "Environnement vérifié"
}

# Démarrage en mode développement
start_dev() {
    log_info "Démarrage en mode développement..."
    
    # Démarrer le backend
    log_info "Démarrage du backend..."
    cd "$BACKEND_DIR"
    npm run dev &
    BACKEND_PID=$!
    cd ..
    
    # Attendre un peu que le backend démarre
    sleep 3
    
    # Démarrer le frontend
    log_info "Démarrage du frontend..."
    cd "$FRONTEND_DIR"
    npm start &
    FRONTEND_PID=$!
    cd ..
    
    # Enregistrer les PID pour pouvoir les arrêter plus tard
    echo $BACKEND_PID > /tmp/omegastream_backend.pid
    echo $FRONTEND_PID > /tmp/omegastream_frontend.pid
    
    log_success "Applications démarrées (Backend PID: $BACKEND_PID, Frontend PID: $FRONTEND_PID)"
    log_info "Backend: http://localhost:3000"
    log_info "Frontend: http://localhost:3001"
    log_info "Utilisez ./scripts/stop.sh pour arrêter les applications"
}

# Démarrage en mode production
start_prod() {
    log_info "Démarrage en mode production..."
    
    # Vérifier que l'application est construite
    if [ ! -d "$FRONTEND_DIR/build" ]; then
        log_error "L'application frontend n'est pas construite"
        log_info "Exécutez d'abord: ./scripts/deploy.sh"
        exit 1
    fi
    
    # Démarrer avec PM2
    if command -v pm2 &> /dev/null; then
        log_info "Démarrage avec PM2..."
        cd "$BACKEND_DIR"
        pm2 start server.js --name "$APP_NAME" --env production
        pm2 save
        cd ..
        
        log_success "Application démarrée avec PM2"
        log_info "Application: http://localhost:3000"
        log_info "Utilisez 'pm2 stop $APP_NAME' pour arrêter l'application"
    else
        log_error "PM2 n'est pas installé"
        log_info "Installez PM2 avec: npm install -g pm2"
        exit 1
    fi
}

# Fonction principale
main() {
    log_info "Démarrage d'OmegaStream en mode $MODE"
    
    # Vérifier l'environnement
    check_environment
    
    # Démarrer selon le mode
    case $MODE in
        dev)
            start_dev
            ;;
        prod)
            start_prod
            ;;
        *)
            log_error "Mode non reconnu: $MODE"
            exit 1
            ;;
    esac
    
    log_success "Démarrage terminé avec succès!"
}

# Point d'entrée du script
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi