#!/bin/bash

# OmegaStream - Script d'installation
# Usage: ./scripts/install.sh

set -e

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="omegastream"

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

# Vérification des prérequis
check_prerequisites() {
    log_info "Vérification des prérequis..."
    
    # Vérifier Node.js
    if ! command -v node &> /dev/null; then
        log_error "Node.js n'est pas installé"
        log_info "Veuillez installer Node.js depuis https://nodejs.org/"
        exit 1
    fi
    
    # Vérifier npm
    if ! command -v npm &> /dev/null; then
        log_error "npm n'est pas installé"
        exit 1
    fi
    
    # Vérifier la version de Node.js
    NODE_VERSION=$(node -v | cut -d'v' -f2)
    REQUIRED_VERSION="14.0.0"
    
    if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" = "$REQUIRED_VERSION" ]; then
        log_success "Node.js version $NODE_VERSION (>= $REQUIRED_VERSION)"
    else
        log_error "Node.js version $NODE_VERSION est trop ancienne. Version minimum requise: $REQUIRED_VERSION"
        exit 1
    fi
    
    log_success "Prérequis vérifiés"
}

# Installation des dépendances
install_dependencies() {
    log_info "Installation des dépendances..."
    
    # Backend
    log_info "Installation des dépendances backend..."
    cd backend
    npm install
    if [ $? -ne 0 ]; then
        log_error "Échec de l'installation des dépendances backend"
        exit 1
    fi
    cd ..
    
    # Frontend
    log_info "Installation des dépendances frontend..."
    cd frontend
    npm install
    if [ $? -ne 0 ]; then
        log_error "Échec de l'installation des dépendances frontend"
        exit 1
    fi
    cd ..
    
    log_success "Dépendances installées"
}

# Configuration de l'environnement
setup_environment() {
    log_info "Configuration de l'environnement..."
    
    # Créer le fichier .env s'il n'existe pas
    if [ ! -f ./backend/.env ]; then
        log_info "Création du fichier .env..."
        cp ./backend/.env.example ./backend/.env
        log_warning "Veuillez configurer le fichier ./backend/.env avant de démarrer l'application"
    else
        log_info "Fichier .env déjà existant"
    fi
    
    # Créer les dossiers nécessaires
    log_info "Création des dossiers nécessaires..."
    mkdir -p ./uploads/images/avatars
    mkdir -p ./uploads/images/thumbnails
    mkdir -p ./uploads/images/banners
    mkdir -p ./uploads/videos/trailers
    mkdir -p ./uploads/videos/previews
    mkdir -p ./logs
    mkdir -p ./backups
    
    log_success "Environnement configuré"
}

# Construction de l'application
build_app() {
    log_info "Construction de l'application frontend..."
    
    cd frontend
    npm run build
    if [ $? -ne 0 ]; then
        log_error "Échec de la construction du frontend"
        exit 1
    fi
    cd ..
    
    log_success "Application construite"
}

# Configuration des scripts
setup_scripts() {
    log_info "Configuration des scripts..."
    
    # Rendre les scripts exécutables
    chmod +x ./scripts/*.sh
    
    log_success "Scripts configurés"
}

# Fonction principale
main() {
    log_info "Début de l'installation d'OmegaStream"
    
    # Vérifier les prérequis
    check_prerequisites
    
    # Installer les dépendances
    install_dependencies
    
    # Configurer l'environnement
    setup_environment
    
    # Construire l'application
    build_app
    
    # Configurer les scripts
    setup_scripts
    
    log_success "Installation terminée avec succès!"
    log_info "Pour démarrer l'application:"
    log_info "1. Configurez le fichier ./backend/.env"
    log_info "2. Démarrez le backend: cd backend && npm start"
    log_info "3. Démarrez le frontend: cd frontend && npm start"
    log_info "4. Ouvrez http://localhost:3000 dans votre navigateur"
}

# Point d'entrée du script
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi