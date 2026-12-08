// frontend/src/context/AuthContext.jsx
import { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'swiftparcel_auth';

const AuthContext = createContext(null);

// Reads persisted session from localStorage so page refreshes preserve login state
function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { customer: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    return {
      customer: parsed.customer || null,
      token: parsed.token || null,
      role: parsed.customer?.role || parsed.role || null,
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => loadStoredAuth());

  // Saves user + JWT to React state and localStorage after login
  const login = ({ customer, token }) => {
    const nextAuth = {
      customer,
      token,
      role: customer?.role || 'customer',
    };
    setAuth(nextAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
  };

  // Clears React state and localStorage on logout or 401 expiration
  const logout = () => {
    setAuth({ customer: null, token: null, role: null });
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        customer: auth.customer,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for clean access to auth state and helpers across components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
