import API from '../api';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  referredBy?: string;
}

export interface AuthResponse {
  message: string;
  token: string;
}

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await API.post('/auth/login', credentials);
    return response.data;
  },

  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await API.post('/auth/register', data);
    return response.data;
  },

  getUserInfo: async () => {
    const response = await API.get('/rbac/me');
    return response.data;
  },

  logout: () => {
    localStorage.clear();
    window.location.href = '/login';
  }
};