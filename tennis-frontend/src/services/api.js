// Detecta automaticamente o ambiente
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://tennis-backend-vercel.vercel.app/api'  // URL será atualizada após deploy
  : 'http://localhost:8080/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getAuthHeaders(),
      ...options
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || `HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      
      return await response.text();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Auth endpoints
  async login(credentials) {
    return this.request('/auth/signin', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  }

  async register(userData) {
    return this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  // Courts endpoints
  async getCourts() {
    return this.request('/courts');
  }

  async getCourt(id) {
    return this.request(`/courts/${id}`);
  }

  // Bookings endpoints
  async createBooking(bookingData) {
    return this.request('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData)
    });
  }

  async getAvailableBookings() {
    return this.request('/bookings/available');
  }

  async joinBooking(bookingId) {
    return this.request(`/bookings/${bookingId}/join`, {
      method: 'POST'
    });
  }

  async getUserBookings() {
    return this.request('/bookings/my');
  }
}

export default new ApiService();

