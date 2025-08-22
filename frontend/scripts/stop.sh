#!/bin/bash

# OmegaStream - Script d'arrêt
# Usage: ./scripts/stop.sh

set -e

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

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

# Arrêt des applications en mode développement
stop_dev() {
    log_info "Arrêt des applications en mode développement..."
    
    # Arrêter le backend
    if [ -f /tmp/omegastream_backend.pid ]; then
        BACKEND_PID=$(cat /tmp/omegastream_backend.pid)
        if kill -0 $BACKEND_PID 2>/dev/null; then
            kill $BACKEND_PID
            log_info "Backend arrêté (PID: $BACKEND_PID)"
        else
            log_warning "Processus backend $BACKEND_PID non trouvé"
        fi
        rm -f /tmp/omegastream_backend.pid
    else
        log_warning "Fichier PID backend non trouvé"
    fi
    
    # Arrêter le frontend
    if [ -f /tmp/omegastream_frontend.pid ]; then
        FRONTEND_PID=$(cat /tmp/omegastream_frontend.pid)
        if kill -0 $FRONTEND_PID 2>/dev/null; then
            kill $FRONTEND_PID
            log_info "Frontend arrêté (PID: $FRONTEND_PID)"
        else
            log_warning "Processus frontend $FRONTEND_PID non trouvé"
        fi
        rm -f /tmp/omegastream_frontend.pid
    else
        log_warning "Fichier PID frontend non trouvé"
    fi
    
    log_success "Applications arrêtées"
}

# Arrêt des applications en mode production
stop_prod() {
    log_info "Arrêt des applications en mode production..."
    
    if command -v pm2 &> /dev/null; then
        pm2 stop "omegastream" 2>/dev/null && log_success "Application PM2 arrêtée" || log_warning "Application PM2 non trouvée"
    else
        log_warning "PM2 n'est pas installé"
    fi
}

# Fonction principale
main() {
    log_info "Arrêt d'OmegaStream"
    
    # Essayer d'arrêter en mode production d'abord
    stop_prod
    
    # Essayer d'arrêter en mode développement ensuite
    stop_dev
    
    # Vérifier les processus Node.js restants
    NODE_PROCESSES=$(pgrep -f "node" || true)
    if [ -n "$NODE_PROCESSES" ]; then
        log_info "Processus Node.js restants:"
        echo "$NODE_PROCESSES"
        log_info "Pour les arrêter: pkill -f node"
    fi
    
    log_success "Arrêt terminé avec succès!"
}

# Point d'entrée du script
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi