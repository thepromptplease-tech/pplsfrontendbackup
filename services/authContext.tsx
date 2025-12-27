import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockApi } from './mockDb';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  login: (method: 'google' | 'otp' | 'anonymous') => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for persisted session in localStorage
    const storedUserId = localStorage.getItem('pp_session_user');
    if (storedUserId) {
      if (storedUserId === 'guest') {
          // Restore guest session
          setUser({
            id: 'guest',
            handle: 'Guest',
            bio: 'Just browsing.',
            ig_link: null,
            created_at: Date.now(),
            following: [],
            followers_count: 0,
            saved_posts: [],
            role: 'user', // Treat as basic user for types, but id is 'guest'
            avatar_color: '#9CA3AF', // Gray
            earnings: { balance: 0, lifetime: 0, last_month: 0 }
          });
          setIsLoading(false);
      } else {
          mockApi.getUser(storedUserId).then(u => {
            if (u) setUser(u);
            setIsLoading(false);
          });
      }
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (method: 'google' | 'otp' | 'anonymous') => {
    setIsLoading(true);
    // Simulate API Network Delay
    await new Promise(resolve => setTimeout(resolve, 800));

    if (method === 'anonymous') {
        const guestUser: User = {
            id: 'guest',
            handle: 'Guest',
            bio: 'Just browsing.',
            ig_link: null,
            created_at: Date.now(),
            following: [],
            followers_count: 0,
            saved_posts: [],
            role: 'user',
            avatar_color: '#9CA3AF',
            earnings: { balance: 0, lifetime: 0, last_month: 0 }
        };
        setUser(guestUser);
        localStorage.setItem('pp_session_user', 'guest');
        setIsLoading(false);
        return;
    }

    // For demo purposes, log in as the default 'me' user
    const currentUser = mockApi.getCurrentUser();
    setUser(currentUser);
    localStorage.setItem('pp_session_user', currentUser.id);
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('pp_session_user');
    // Force reload or redirect to landing handled by UI
    window.location.hash = '/';
  };

  const isGuest = user?.id === 'guest';

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isGuest, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};