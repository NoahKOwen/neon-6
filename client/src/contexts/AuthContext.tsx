import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, UserProfile } from '../services/userService';

interface JwtPayload {
  userId: number;
  email: string;
  exp: number;
}

interface UserInfo {
  userId: number;
  email: string;
  role: string;
  permissions: string[];
  isActive: boolean;
  kycStatus: string;
}

interface AuthContextType {
  userInfo: UserInfo | null;
  userProfile: UserProfile | null;
  token: string | null;
  logout: () => void;
  login: (email: string, password: string) => Promise<boolean>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const decodeToken = (token: string): JwtPayload | null => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  };

  const fetchUserInfo = async (authToken: string) => {
    try {
      // Fetch RBAC user info
      const response = await fetch('/api/rbac/me', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUserInfo(data);
        
        // Also fetch detailed user profile
        try {
          const userProfileData = await getCurrentUser(authToken);
          setUserProfile(userProfileData);
        } catch (profileError) {
          console.error('Error fetching user profile:', profileError);
          // Don't logout if profile fetch fails, as RBAC info is more critical
        }
      } else {
        logout();
      }
    } catch (error) {
      console.error('Error fetching user info:', error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const checkToken = () => {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      const decoded = decodeToken(storedToken);
      if (!decoded || decoded.exp * 1000 < Date.now()) {
        logout();
        return;
      }

      setToken(storedToken);
      fetchUserInfo(storedToken);
    };

    checkToken();
    const interval = setInterval(checkToken, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        const { token: newToken } = data;
        
        localStorage.setItem('token', newToken);
        setToken(newToken);
        await fetchUserInfo(newToken);
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    localStorage.clear();
    setUserInfo(null);
    setUserProfile(null);
    setToken(null);
    setIsLoading(false);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ userInfo, userProfile, token, logout, login, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};