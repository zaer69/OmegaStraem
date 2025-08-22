#!/bin/bash

# OmegaStream - Script de déploiement
# Usage: ./scripts/deploy.sh [environment]

set -e  # Arrêter en cas d'erreur

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-production}
APP_NAME="omegastream"
BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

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
        exit 1
    fi
    
    # Vérifier npm
    if ! command -v npm &> /dev/null; then
        log_error "npm n'est pas installé"
        exit 1
    fi
    
    # Vérifier Git
    if ! command -v git &> /dev/null; then
        log_error "Git n'est pas installé"
        exit 1
    fi
    
    log_success "Prérequis vérifiés"
}

# Installation des dépendances
install_dependencies() {
    log_info "Installation des dépendances..."
    
    cd backend
    npm install
    if [ $? -ne 0 ]; then
        log_error "Échec de l'installation des dépendances backend"
        exit 1
    fi
    
    cd ../frontend
    npm install
    if [ $? -ne 0 ]; then
        log_error "Échec de l'installation des dépendances frontend"
        exit 1
    fi
    
    cd ..
    log_success "Dépendances installées"
}

# Construction de l'application
build_app() {
    log_info "Construction de l'application..."
    
    cd frontend
    npm run build
    if [ $? -ne 0 ]; then
        log_error "Échec de la construction du frontend"
        exit 1
    fi
    
    cd ..
    log_success "Application construite"
}

# Exécution des tests
run_tests() {
    log_info "Exécution des tests..."
    
    cd backend
    npm test
    if [ $? -ne 0 ]; then
        log_error "Les tests ont échoué"
        exit 1
    fi
    
    cd ..
    log_success "Tests passés avec succès"
}

# Déploiement en production
deploy_production() {
    log_info "Déploiement en production..."
    
    # Arrêter l'application existante
    log_info "Arrêt de l'application existante..."
    pm2 stop $APP_NAME || true
    pm2 delete $APP_NAME || true
    
    # Déployer la nouvelle version
    log_info "Démarrage de la nouvelle version..."
    cd backend
    pm2 start server.js --name $APP_NAME --env production
    pm2 save
    
    log_success "Application déployée en production"
}

# Déploiement en staging
deploy_staging() {
    log_info "Déploiement en staging..."
    
    # Ici vous ajouteriez la logique spécifique au déploiement staging
    # Par exemple, déploiement sur un serveur de test
    
    log_success "Application déployée en staging"
}

# Sauvegarde avant déploiement
backup() {
    log_info "Création d'une sauvegarde..."
    
    # Créer le dossier de sauvegarde s'il n'existe pas
    mkdir -p $BACKUP_DIR
    
    # Sauvegarder la base de données (exemple pour MongoDB)
    log_info "Sauvegarde de la base de données..."
    mongodump --uri="$DB_URI" --out="$BACKUP_DIR/db_$TIMESTAMP" 2>/dev/null || log_warning "Sauvegarde MongoDB échouée ou non configurée"
    
    # Sauvegarder les fichiers uploads
    log_info "Sauvegarde des fichiers uploads..."
    tar -czf "$BACKUP_DIR/uploads_$TIMESTAMP.tar.gz" ./uploads 2>/dev/null || log_warning "Sauvegarde des uploads échouée ou non configurée"
    
    # Sauvegarder les logs
    log_info "Sauvegarde des logs..."
    tar -czf "$BACKUP_DIR/logs_$TIMESTAMP.tar.gz" ./logs 2>/dev/null || log_warning "Sauvegarde des logs échouée ou non configurée"
    
    log_success "Sauvegarde complétée: $BACKUP_DIR/*_$TIMESTAMP.*"
}

# Nettoyage des anciennes sauvegardes
cleanup_backups() {
    log_info "Nettoyage des anciennes sauvegardes..."
    
    # Garder seulement les 5 dernières sauvegardes
    ls -t $BACKUP_DIR/db_* 2>/dev/null | tail -n +6 | xargs rm -f --
    ls -t $BACKUP_DIR/uploads_* 2>/dev/null | tail -n +6 | xargs rm -f --
    ls -t $BACKUP_DIR/logs_* 2>/dev/null | tail -n +6 | xargs rm -f --
    
    log_success "Nettoyage des sauvegardes complété"
}

# Fonction principale
main() {
    log_info "Début du déploiement d'OmegaStream en environnement $ENVIRONMENT"
    
    # Vérifier les prérequis
    check_prerequisites
    
    # Sauvegarde
    backup
    
    # Mettre à jour depuis Git
    log_info "Mise à jour depuis Git..."
    git pull origin main
    
    # Installer les dépendances
    install_dependencies
    
    # Exécuter les tests
    run_tests
    
    # Construire l'application
    build_app
    
    # Déployer selon l'environnement
    case $ENVIRONMENT in
        production)
            deploy_production
            ;;
        staging)
            deploy_staging
            ;;
        *)
            log_error "Environnement non reconnu: $ENVIRONMENT"
            exit 1
            ;;
    esac
    
    # Nettoyer les anciennes sauvegardes
    cleanup_backups
    
    log_success "Déploiement terminé avec succès!"
    log_info "Vérifiez l'application à l'adresse: http://localhost:3000"
}

# Point d'entrée du script
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi