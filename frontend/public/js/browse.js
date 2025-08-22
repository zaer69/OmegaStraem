// ===== VARIABLES GLOBALES =====
let currentPage = 1;
let totalPages = 1;
let currentFilters = {
    type: [],
    genre: [],
    year: new Date().getFullYear(),
    sort: 'newest'
};

// ===== INITIALISATION =====
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('browse.html')) {
        initBrowsePage();
    }
    
    if (window.location.pathname.includes('search.html')) {
        initSearchPage();
    }
});

function initBrowsePage() {
    // Charger les contenus initiaux
    loadContent();
    
    // Configurer les écouteurs d'événements
    setupFilterListeners();
    setupSortListeners();
    setupPaginationListeners();
}

function initSearchPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const query = urlParams.get('q');
    
    if (query) {
        document.getElementById('search-query').textContent = query;
        performSearch(query);
    } else {
        window.location.href = 'browse.html';
    }
}

// ===== CHARGEMENT DES CONTENUS =====
function loadContent() {
    const loadingElement = document.getElementById('loading');
    const contentElement = document.getElementById('browse-content');
    
    if (loadingElement) loadingElement.style.display = 'block';
    if (contentElement) contentElement.innerHTML = '';
    
    // Construire les paramètres de requête
    const params = new URLSearchParams({
        page: currentPage,
        limit: 20
    });
    
    // Ajouter les filtres
    if (currentFilters.type.length > 0) {
        params.append('type', currentFilters.type.join(','));
    }
    
    if (currentFilters.genre.length > 0) {
        params.append('genre', currentFilters.genre.join(','));
    }
    
    if (currentFilters.year) {
        params.append('year', currentFilters.year);
    }
    
    params.append('sort', currentFilters.sort);
    
    // Faire la requête
    fetch(`${API_BASE_URL}/content?${params}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayContent(data.data);
                updatePagination(data.pagination);
            }
        })
        .catch(error => {
            console.error('Erreur lors du chargement du contenu:', error);
            showNotification('Erreur lors du chargement du contenu', 'error');
        })
        .finally(() => {
            if (loadingElement) loadingElement.style.display = 'none';
        });
}

function displayContent(content) {
    const contentElement = document.getElementById('browse-content');
    if (!contentElement) return;
    
    if (content.length === 0) {
        contentElement.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-film"></i>
                <h3>Aucun contenu trouvé</h3>
                <p>Essayez de modifier vos filtres de recherche</p>
            </div>
        `;
        return;
    }
    
    contentElement.innerHTML = content.map(item => `
        <div class="content-card" data-id="${item._id}">
            <img src="${item.thumbnail || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?ixlib=rb-4.0.3'}" alt="${item.title}">
            <div class="card-overlay">
                <h3 class="card-title">${item.title}</h3>
                <div class="card-info">
                    <span><i class="fas fa-star"></i> ${item.rating || '4.0'}</span>
                    <span><i class="fas fa-clock"></i> ${item.duration || '2h'}</span>
                    <span><i class="fas fa-film"></i> ${item.type || 'Film'}</span>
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

// ===== FILTRES =====
function setupFilterListeners() {
    // Filtres par type
    document.querySelectorAll('input[name="type"]').forEach(checkbox => {
        checkbox.addEventListener('change', handleTypeFilter);
    });
    
    // Filtres par genre
    document.querySelectorAll('input[name="genre"]').forEach(checkbox => {
        checkbox.addEventListener('change', handleGenreFilter);
    });
    
    // Filtre par année
    const yearSlider = document.getElementById('year-range');
    const yearValue = document.getElementById('year-value');
    
    if (yearSlider && yearValue) {
        yearSlider.addEventListener('input', function() {
            yearValue.textContent = this.value;
        });
        
        yearSlider.addEventListener('change', function() {
            currentFilters.year = parseInt(this.value);
            applyFilters();
        });
    }
    
    // Boutons Appliquer/Réinitialiser
    const applyBtn = document.getElementById('apply-filters');
    const resetBtn = document.getElementById('reset-filters');
    
    if (applyBtn) {
        applyBtn.addEventListener('click', applyFilters);
    }
    
    if (resetBtn) {
        resetBtn.addEventListener('click', resetFilters);
    }
}

function handleTypeFilter(e) {
    const type = e.target.value;
    
    if (e.target.checked) {
        if (!currentFilters.type.includes(type)) {
            currentFilters.type.push(type);
        }
    } else {
        currentFilters.type = currentFilters.type.filter(t => t !== type);
    }
}

function handleGenreFilter(e) {
    const genre = e.target.value;
    
    if (e.target.checked) {
        if (!currentFilters.genre.includes(genre)) {
            currentFilters.genre.push(genre);
        }
    } else {
        currentFilters.genre = currentFilters.genre.filter(g => g !== genre);
    }
}

function applyFilters() {
    currentPage = 1; // Reset to first page
    loadContent();
}

function resetFilters() {
    // Réinitialiser les cases à cocher
    document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Réinitialiser le slider d'année
    const yearSlider = document.getElementById('year-range');
    const yearValue = document.getElementById('year-value');
    const currentYear = new Date().getFullYear();
    
    if (yearSlider && yearValue) {
        yearSlider.value = currentYear;
        yearValue.textContent = currentYear;
    }
    
    // Réinitialiser les filtres
    currentFilters = {
        type: [],
        genre: [],
        year: currentYear,
        sort: 'newest'
    };
    
    // Réinitialiser le tri
    const sortSelect = document.getElementById('sort-by');
    if (sortSelect) {
        sortSelect.value = 'newest';
    }
    
    // Recharger le contenu
    applyFilters();
}

// ===== TRI =====
function setupSortListeners() {
    const sortSelect = document.getElementById('sort-by');
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            currentFilters.sort = this.value;
            applyFilters();
        });
    }
}

// ===== PAGINATION =====
function setupPaginationListeners() {
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', goToPrevPage);
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', goToNextPage);
    }
}

function updatePagination(pagination) {
    totalPages = pagination.pages;
    currentPage = pagination.page;
    
    const pageInfo = document.getElementById('page-info');
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');
    
    if (pageInfo) {
        pageInfo.textContent = `Page ${currentPage} sur ${totalPages}`;
    }
    
    if (prevBtn) {
        prevBtn.disabled = currentPage === 1;
    }
    
    if (nextBtn) {
        nextBtn.disabled = currentPage === totalPages;
    }
}

function goToPrevPage() {
    if (currentPage > 1) {
        currentPage--;
        loadContent();
        window.scrollTo(0, 0);
    }
}

function goToNextPage() {
    if (currentPage < totalPages) {
        currentPage++;
        loadContent();
        window.scrollTo(0, 0);
    }
}

// ===== RECHERCHE =====
function performSearch(query) {
    const loadingElement = document.getElementById('loading');
    const contentElement = document.getElementById('search-results');
    
    if (loadingElement) loadingElement.style.display = 'block';
    if (contentElement) contentElement.innerHTML = '';
    
    fetch(`${API_BASE_URL}/content/search?q=${encodeURIComponent(query)}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displaySearchResults(data.data, query);
            }
        })
        .catch(error => {
            console.error('Erreur lors de la recherche:', error);
            showNotification('Erreur lors de la recherche', 'error');
        })
        .finally(() => {
            if (loadingElement) loadingElement.style.display = 'none';
        });
}

function displaySearchResults(results, query) {
    const resultsElement = document.getElementById('search-results');
    if (!resultsElement) return;
    
    if (results.length === 0) {
        resultsElement.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h3>Aucun résultat pour "${query}"</h3>
                <p>Essayez avec d'autres termes de recherche</p>
            </div>
        `;
        return;
    }
    
    resultsElement.innerHTML = results.map(item => `
        <div class="content-card large" data-id="${item._id}">
            <img src="${item.thumbnail || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?ixlib=rb-4.0.3'}" alt="${item.title}">
            <div class="card-overlay">
                <h3 class="card-title">${item.title}</h3>
                <div class="card-info">
                    <span><i class="fas fa-star"></i> ${item.rating || '4.0'}</span>
                    <span><i class="fas fa-clock"></i> ${item.duration || '2h'}</span>
                    <span><i class="fas fa-film"></i> ${item.type || 'Film'}</span>
                </div>
                <p class="card-description">${item.description || 'Aucune description disponible.'}</p>
                <div class="card-actions">
                    <button class="action-btn play-btn" onclick="playContent('${item._id}')">
                        <i class="fas fa-play"></i> Regarder
                    </button>
                    <button class="action-btn add-btn" onclick="addToList('${item._id}')">
                        <i class="fas fa-plus"></i> Ma liste
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}