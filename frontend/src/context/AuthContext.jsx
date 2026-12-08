import { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'swiftparcel_auth';

function loadInitialAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { customer: null, token: null, role: null };
    }
    const parsed = JSON.parse(raw);
    return {
      customer: parsed.customer || null,
      token: parsed.token || null,
      role: parsed.role || null,
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export const AuthContext = createContext({
  customer: null,
  token: null,
  role: null,
  login: () => { },
  logout: () => { },
});

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadInitialAuth);

  const login = (customerData, token) => {
    const nextAuth = {
      customer: customerData,
      token,
      role: customerData?.role || 'customer',
    };
    setAuth(nextAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
  };

  const logout = () => {
    const emptyAuth = { customer: null, token: null, role: null };
    setAuth(emptyAuth);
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

export function useAuth() {
  return useContext(AuthContext);
}

