// frontend/js/api.js
class StreamMaxAPI {
  constructor() {
    this.baseURL = 'http://localhost:5000/api';
    this.token = localStorage.getItem('authToken');
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('authToken', token);
  }

  removeToken() {
    this.token = null;
    localStorage.removeItem('authToken');
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const config = {
      ...options,
      headers,
    };

    if (config.body) {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Erreur API');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Auth endpoints
  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  }

  async register(username, email, password) {
    return this.request('/auth/register', {
      method: 'POST',
      body: { username, email, password },
    });
  }

  // Content endpoints
  async getContent(params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    return this.request(`/content?${queryParams}`);
  }

  async getContentById(id) {
    return this.request(`/content/${id}`);
  }

  async getFeaturedContent() {
    return this.request('/content/featured');
  }

  async searchContent(query) {
    return this.request(`/content/search?q=${encodeURIComponent(query)}`);
  }

  // User endpoints
  async getProfile() {
    return this.request('/users/profile');
  }

  async updateProfile(updates) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: updates,
    });
  }

  async getWatchlist() {
    return this.request('/users/watchlist');
  }

  async addToWatchlist(contentId) {
    return this.request('/users/watchlist', {
      method: 'POST',
      body: { contentId },
    });
  }

  async removeFromWatchlist(contentId) {
    return this.request(`/users/watchlist/${contentId}`, {
      method: 'DELETE',
    });
  }
}

// Instance globale de l'API
window.StreamMaxAPI = new StreamMaxAPI();