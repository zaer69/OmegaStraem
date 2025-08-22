// ===== GESTION DES FORMULAIRES =====
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
        initPasswordValidation();
    }
});

// ===== CONNEXION =====
function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const credentials = {
        email: formData.get('email'),
        password: formData.get('password')
    };
    
    // Validation basique
    if (!credentials.email || !credentials.password) {
        showNotification('Veuillez remplir tous les champs', 'error');
        return;
    }
    
    // Désactiver le bouton de soumission
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connexion...';
    submitBtn.disabled = true;
    
    // Envoyer la requête
    fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(credentials)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Stocker le token et les informations utilisateur
            localStorage.setItem('authToken', data.data.token);
            currentUser = data.data.user;
            
            showNotification('Connexion réussie!', 'success');
            
            // Rediriger vers la page d'accueil après un court délai
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            showNotification(data.message, 'error');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    })
    .catch(error => {
        console.error('Erreur de connexion:', error);
        showNotification('Erreur de connexion', 'error');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    });
}

// ===== INSCRIPTION =====
function handleRegister(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = {
        email: formData.get('email'),
        password: formData.get('password'),
        confirmPassword: formData.get('confirmPassword')
    };
    
    // Validation
    if (!userData.email || !userData.password || !userData.confirmPassword) {
        showNotification('Veuillez remplir tous les champs', 'error');
        return;
    }
    
    if (userData.password !== userData.confirmPassword) {
        showNotification('Les mots de passe ne correspondent pas', 'error');
        return;
    }
    
    if (!validatePassword(userData.password)) {
        showNotification('Le mot de passe ne respecte pas les exigences de sécurité', 'error');
        return;
    }
    
    // Désactiver le bouton de soumission
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Création du compte...';
    submitBtn.disabled = true;
    
    // Envoyer la requête
    fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email: userData.email,
            password: userData.password
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Compte créé avec succès!', 'success');
            
            // Rediriger vers la page de connexion après un court délai
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        } else {
            showNotification(data.message, 'error');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    })
    .catch(error => {
        console.error('Erreur d\'inscription:', error);
        showNotification('Erreur d\'inscription', 'error');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    });
}

// ===== VALIDATION DU MOT DE PASSE =====
function initPasswordValidation() {
    const passwordInput = document.getElementById('password');
    if (!passwordInput) return;
    
    passwordInput.addEventListener('input', validatePasswordRealtime);
}

function validatePasswordRealtime() {
    const password = this.value;
    const requirements = {
        length: document.getElementById('length'),
        uppercase: document.getElementById('uppercase'),
        number: document.getElementById('number')
    };
    
    // Longueur minimale
    if (password.length >= 6) {
        requirements.length.classList.remove('invalid');
        requirements.length.classList.add('valid');
    } else {
        requirements.length.classList.remove('valid');
        requirements.length.classList.add('invalid');
    }
    
    // Lettre majuscule
    if (/[A-Z]/.test(password)) {
        requirements.uppercase.classList.remove('invalid');
        requirements.uppercase.classList.add('valid');
    } else {
        requirements.uppercase.classList.remove('valid');
        requirements.uppercase.classList.add('invalid');
    }
    
    // Chiffre
    if (/[0-9]/.test(password)) {
        requirements.number.classList.remove('invalid');
        requirements.number.classList.add('valid');
    } else {
        requirements.number.classList.remove('valid');
        requirements.number.classList.add('invalid');
    }
}

function validatePassword(password) {
    const hasMinLength = password.length >= 6;
    const hasUppercase = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    
    return hasMinLength && hasUppercase && hasNumber;
}

// ===== DÉCONNEXION =====
function logout() {
    localStorage.removeItem('authToken');
    currentUser = null;
    showNotification('Déconnexion réussie', 'success');
    
    // Rediriger vers la page d'accueil
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// Exposer la fonction de déconnexion
window.logout = logout;

// frontend/js/auth.js
function checkAuth() {
  const token = localStorage.getItem('authToken');
  const currentPage = window.location.pathname.split('/').pop();
  
  // Pages qui nécessitent une authentification
  const protectedPages = ['profile.html', 'mylist.html'];
  
  if (protectedPages.includes(currentPage) && !token) {
    window.location.href = 'login.html';
    return false;
  }
  
  // Pages d'authentification - rediriger si déjà connecté
  const authPages = ['login.html', 'register.html'];
  if (authPages.includes(currentPage) && token) {
    window.location.href = 'index.html';
    return false;
  }
  
  return !!token;
}

// Vérifier l'authentification au chargement de la page
document.addEventListener('DOMContentLoaded', function() {
  const isAuthenticated = checkAuth();
  
  // Mettre à jour l'interface en fonction de l'état d'authentification
  const loginBtn = document.querySelector('.btn-signin');
  if (loginBtn) {
    if (isAuthenticated) {
      loginBtn.textContent = 'Déconnexion';
      loginBtn.href = '#';
      loginBtn.addEventListener('click', function() {
        localStorage.removeItem('authToken');
        window.location.href = 'index.html';
      });
    } else {
      loginBtn.textContent = 'Connexion';
      loginBtn.href = 'login.html';
    }
  }
});