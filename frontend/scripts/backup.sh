#!/bin/bash

# OmegaStream - Script de sauvegarde
# Usage: ./scripts/backup.sh [full|db|uploads|logs]

set -e

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BACKUP_TYPE=${1:-full}
APP_NAME="omegastream"
BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=7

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
    
    # Vérifier MongoDB tools pour la sauvegarde
    if [ "$BACKUP_TYPE" = "full" ] || [ "$BACKUP_TYPE" = "db" ]; then
        if ! command -v mongodump &> /dev/null; then
            log_error "mongodump n'est pas installé"
            exit 1
        fi
    fi
    
    log_success "Prérequis vérifiés"
}

# Sauvegarde de la base de données
backup_database() {
    log_info "Sauvegarde de la base de données..."
    
    if [ -z "$DB_URI" ]; then
        log_warning "DB_URI non définie, impossible de sauvegarder la base de données"
        return 1
    fi
    
    mkdir -p "$BACKUP_DIR/db"
    mongodump --uri="$DB_URI" --out="$BACKUP_DIR/db/${APP_NAME}_db_$TIMESTAMP"
    
    if [ $? -eq 0 ]; then
        # Compresser la sauvegarde
        tar -czf "$BACKUP_DIR/${APP_NAME}_db_$TIMESTAMP.tar.gz" -C "$BACKUP_DIR/db" "${APP_NAME}_db_$TIMESTAMP"
        rm -rf "$BACKUP_DIR/db/${APP_NAME}_db_$TIMESTAMP"
        log_success "Sauvegarde de la base de données complétée: $BACKUP_DIR/${APP_NAME}_db_$TIMESTAMP.tar.gz"
    else
        log_error "Échec de la sauvegarde de la base de données"
        return 1
    fi
}

# Sauvegarde des fichiers uploads
backup_uploads() {
    log_info "Sauvegarde des fichiers uploads..."
    
    if [ -d "./uploads" ]; then
        tar -czf "$BACKUP_DIR/${APP_NAME}_uploads_$TIMESTAMP.tar.gz" ./uploads
        log_success "Sauvegarde des uploads complétée: $BACKUP_DIR/${APP_NAME}_uploads_$TIMESTAMP.tar.gz"
    else
        log_warning "Dossier uploads non trouvé"
    fi
}

# Sauvegarde des logs
backup_logs() {
    log_info "Sauvegarde des logs..."
    
    if [ -d "./logs" ]; then
        tar -czf "$BACKUP_DIR/${APP_NAME}_logs_$TIMESTAMP.tar.gz" ./logs
        log_success "Sauvegarde des logs complétée: $BACKUP_DIR/${APP_NAME}_logs_$TIMESTAMP.tar.gz"
    else
        log_warning "Dossier logs non trouvé"
    fi
}

# Sauvegarde de la configuration
backup_config() {
    log_info "Sauvegarde de la configuration..."
    
    # Sauvegarder les fichiers de configuration
    tar -czf "$BACKUP_DIR/${APP_NAME}_config_$TIMESTAMP.tar.gz" \
        ./backend/.env \
        ./backend/package.json \
        ./frontend/package.json \
        ./docker-compose.yml \
        ./nginx.conf 2>/dev/null || true
    
    log_success "Sauvegarde de la configuration complétée: $BACKUP_DIR/${APP_NAME}_config_$TIMESTAMP.tar.gz"
}

# Nettoyage des anciennes sauvegardes
cleanup_old_backups() {
    log_info "Nettoyage des sauvegardes de plus de $RETENTION_DAYS jours..."
    
    find "$BACKUP_DIR" -name "${APP_NAME}_*.tar.gz" -type f -mtime +$RETENTION_DAYS -delete
    
    log_success "Nettoyage des anciennes sauvegardes complété"
}

# Fonction principale
main() {
    log_info "Début de la sauvegarde d'OmegaStream (type: $BACKUP_TYPE)"
    
    # Vérifier les prérequis
    check_prerequisites
    
    # Créer le dossier de sauvegarde s'il n'existe pas
    mkdir -p "$BACKUP_DIR"
    
    # Exécuter la sauvegarde selon le type
    case $BACKUP_TYPE in
        full)
            backup_database
            backup_uploads
            backup_logs
            backup_config
            ;;
        db)
            backup_database
            ;;
        uploads)
            backup_uploads
            ;;
        logs)
            backup_logs
            ;;
        config)
            backup_config
            ;;
        *)
            log_error "Type de sauvegarde non reconnu: $BACKUP_TYPE"
            exit 1
            ;;
    esac
    
    # Nettoyer les anciennes sauvegardes
    cleanup_old_backups
    
    # Afficher le résumé des sauvegardes
    log_info "Résumé des sauvegardes créées:"
    find "$BACKUP_DIR" -name "${APP_NAME}_*_$TIMESTAMP.tar.gz" -exec ls -lh {} \;
    
    log_success "Sauvegarde terminée avec succès!"
}

# Point d'entrée du script
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi