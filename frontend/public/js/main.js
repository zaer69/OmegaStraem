// ===== CONFIGURATION =====
const API_BASE_URL = 'http://localhost:3000/api';
let currentUser = null;

// ===== FONCTIONS D'INITIALISATION =====
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadTemplates();
    checkAuthStatus();
});

function initializeApp() {
    // Header scroll effect
    window.addEventListener('scroll', handleHeaderScroll);
    
    // Initialize tooltips
    initTooltips();
    
    // Initialize modals
    initModals();
    
    // Load featured content
    loadFeaturedContent();
    
    console.log('OmegaStream initialisé');
}

// ===== GESTION DU HEADER =====
function handleHeaderScroll() {
    const header = document.querySelector('header');
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

// ===== GESTION DE L'AUTHENTIFICATION =====
function checkAuthStatus() {
    const token = localStorage.getItem('authToken');
    if (token) {
        // Vérifier si le token est toujours valide
        verifyToken(token);
    } else {
        updateUIForGuest();
    }
}

function verifyToken(token) {
    fetch(`${API_BASE_URL}/auth/verify`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            currentUser = data.user;
            updateUIForUser();
        } else {
            localStorage.removeItem('authToken');
            updateUIForGuest();
        }
    })
    .catch(error => {
        console.error('Erreur de vérification du token:', error);
        updateUIForGuest();
    });
}

function updateUIForUser() {
    // Mettre à jour l'UI pour un utilisateur connecté
    const loginBtn = document.querySelector('a[href="login.html"]');
    const registerBtn = document.querySelector('a[href="register.html"]');
    const userAvatar = document.querySelector('.user-avatar');
    
    if (loginBtn) loginBtn.style.display = 'none';
    if (registerBtn) registerBtn.style.display = 'none';
    if (userAvatar) userAvatar.textContent = currentUser.username?.charAt(0) || 'U';
}

function updateUIForGuest() {
    // Mettre à jour l'UI pour un invité
    const loginBtn = document.querySelector('a[href="login.html"]');
    const registerBtn = document.querySelector('a[href="register.html"]');
    
    if (loginBtn) loginBtn.style.display = 'block';
    if (registerBtn) registerBtn.style.display = 'block';
}

// ===== GESTION DES MODALES =====
function initModals() {
    // Fermer les modales en cliquant à l'extérieur
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target.id);
        }
    });
    
    // Fermer les modales avec la touche Échap
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                if (modal.style.display === 'block') {
                    closeModal(modal.id);
                }
            });
        }
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// ===== GESTION DES CONTENUS =====
function loadFeaturedContent() {
    fetch(`${API_BASE_URL}/content/featured`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayFeaturedContent(data.data);
            }
        })
        .catch(error => {
            console.error('Erreur lors du chargement du contenu:', error);
        });
}

function displayFeaturedContent(content) {
    const featuredContainer = document.getElementById('featured-content');
    if (!featuredContainer) return;
    
    featuredContainer.innerHTML = content.map(item => `
        <div class="content-card" data-id="${item._id}">
            <img src="${item.thumbnail || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?ixlib=rb-4.0.3'}" alt="${item.title}">
            <div class="card-overlay">
                <h3 class="card-title">${item.title}</h3>
                <div class="card-info">
                    <span><i class="fas fa-star"></i> ${item.rating || '4.0'}</span>
                    <span><i class="fas fa-clock"></i> ${item.duration || '2h'}</span>
                </div>
                <div class="card-actions">
                    <button class="action-btn play-btn" onclick="playContent('${item._id}')">
                        <i class="fas fa-play"></i>
                    </button>
                    <button class="action-btn add-btn" onclick="addToList('${item._id}')">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// ===== FONCTIONNALITÉS DE LECTURE =====
function playContent(contentId) {
    fetch(`${API_BASE_URL}/content/${contentId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                openPlayerModal(data.data);
            }
        })
        .catch(error => {
            console.error('Erreur lors du chargement du contenu:', error);
            showNotification('Erreur lors du chargement du contenu', 'error');
        });
}

function openPlayerModal(content) {
    const playerModal = document.getElementById('player-modal');
    const playerContent = document.getElementById('player-content');
    
    if (playerModal && playerContent) {
        playerContent.innerHTML = `
            <div class="player-header">
                <h2>${content.title}</h2>
                <button class="close-btn" onclick="closeModal('player-modal')">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="video-container">
                <iframe src="${content.embed_url}" frameborder="0" allowfullscreen></iframe>
            </div>
            <div class="player-info">
                <p>${content.description || 'Aucune description disponible.'}</p>
                <div class="player-meta">
                    <span><i class="fas fa-star"></i> ${content.rating || '4.0'}</span>
                    <span><i class="fas fa-clock"></i> ${content.duration || '2h'}</span>
                    <span><i class="fas fa-film"></i> ${content.type || 'Film'}</span>
                </div>
            </div>
        `;
        openModal('player-modal');
    }
}

// ===== GESTION DE LA LISTE =====
function addToList(contentId) {
    const token = localStorage.getItem('authToken');
    if (!token) {
        showNotification('Veuillez vous connecter pour ajouter à votre liste', 'warning');
        openModal('login-modal');
        return;
    }
    
    fetch(`${API_BASE_URL}/user/list`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ contentId })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Contenu ajouté à votre liste', 'success');
        } else {
            showNotification(data.message, 'error');
        }
    })
    .catch(error => {
        console.error('Erreur lors de l\'ajout à la liste:', error);
        showNotification('Erreur lors de l\'ajout à la liste', 'error');
    });
}

// ===== NOTIFICATIONS =====
function showNotification(message, type = 'info') {
    // Créer l'élément de notification s'il n'existe pas
    let notificationContainer = document.getElementById('notification-container');
    if (!notificationContainer) {
        notificationContainer = document.createElement('div');
        notificationContainer.id = 'notification-container';
        notificationContainer.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;
        document.body.appendChild(notificationContainer);
    }
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    notificationContainer.appendChild(notification);
    
    // Supprimer automatiquement après 5 secondes
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// ===== RECHERCHE =====
function initSearch() {
    const searchBox = document.querySelector('.search-box');
    if (searchBox) {
        searchBox.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch(this.value);
            }
        });
        
        // Ajouter un bouton de recherche si nécessaire
        const searchIcon = document.querySelector('.search-icon');
        if (searchIcon) {
            searchIcon.addEventListener('click', function() {
                performSearch(searchBox.value);
            });
        }
    }
}

function performSearch(query) {
    if (query.length < 2) {
        showNotification('Veuillez entrer au moins 2 caractères', 'warning');
        return;
    }
    
    window.location.href = `search.html?q=${encodeURIComponent(query)}`;
}

// ===== UTILITAIRES =====
function initTooltips() {
    const elements = document.querySelectorAll('[data-tooltip]');
    elements.forEach(element => {
        element.addEventListener('mouseenter', showTooltip);
        element.addEventListener('mouseleave', hideTooltip);
    });
}

function showTooltip(e) {
    const tooltipText = this.getAttribute('data-tooltip');
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    tooltip.textContent = tooltipText;
    document.body.appendChild(tooltip);
    
    const rect = this.getBoundingClientRect();
    tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
    tooltip.style.top = `${rect.top - tooltip.offsetHeight - 5}px`;
}

function hideTooltip() {
    const tooltip = document.querySelector('.tooltip');
    if (tooltip) {
        tooltip.remove();
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===== GESTION DES TEMPLATES =====
function loadTemplates() {
    loadTemplate('header', 'templates/header.html');
    loadTemplate('footer', 'templates/footer.html');
}

function loadTemplate(elementId, templateUrl) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    fetch(templateUrl)
        .then(response => response.text())
        .then(data => {
            element.innerHTML = data;
            // Réinitialiser les écouteurs d'événements après le chargement du template
            if (elementId === 'header') {
                initSearch();
            }
        })
        .catch(error => {
            console.error(`Erreur lors du chargement du template ${templateUrl}:`, error);
        });
}

// Exposer les fonctions globales
window.openModal = openModal;
window.closeModal = closeModal;
window.playContent = playContent;
window.addToList = addToList;
window.showNotification = showNotification;