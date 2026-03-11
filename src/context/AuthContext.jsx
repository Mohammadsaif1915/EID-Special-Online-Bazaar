import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

const ADMIN_EMAIL = 'mdsaifadmin@gmail.com';
const ADMIN_PASS = 'Mdsaifadmin@z6';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('eid_user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const register = (name, email, password, phone = '') => {
    if (email === ADMIN_EMAIL) return { success: false, error: 'This email is reserved.' };
    const users = JSON.parse(localStorage.getItem('eid_users') || '[]');
    if (users.find(u => u.email === email)) return { success: false, error: 'Email already registered' };
    const newUser = {
      id: Date.now(), name, email, password, phone,
      address: '', city: '', zip: '',
      joinedAt: new Date().toISOString(), role: 'user',
    };
    users.push(newUser);
    localStorage.setItem('eid_users', JSON.stringify(users));
    const { password: _, ...safeUser } = newUser;
    setUser(safeUser);
    localStorage.setItem('eid_user', JSON.stringify(safeUser));
    return { success: true };
  };

  const login = (email, password) => {
    if (email === ADMIN_EMAIL && password === ADMIN_PASS) {
      const adminUser = { id: 'admin', name: 'Admin', email: ADMIN_EMAIL, role: 'admin' };
      setUser(adminUser);
      localStorage.setItem('eid_user', JSON.stringify(adminUser));
      return { success: true, isAdmin: true };
    }
    const users = JSON.parse(localStorage.getItem('eid_users') || '[]');
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) return { success: false, error: 'Invalid email or password' };
    const { password: _, ...safeUser } = found;
    setUser(safeUser);
    localStorage.setItem('eid_user', JSON.stringify(safeUser));
    return { success: true, isAdmin: false };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('eid_user');
  };

  const updateProfile = (data) => {
    const updated = { ...user, ...data };
    setUser(updated);
    localStorage.setItem('eid_user', JSON.stringify(updated));
    const users = JSON.parse(localStorage.getItem('eid_users') || '[]');
    const idx = users.findIndex(u => u.id === user.id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...data };
      localStorage.setItem('eid_users', JSON.stringify(users));
    }
    return { success: true };
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, register, login, logout, updateProfile, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
