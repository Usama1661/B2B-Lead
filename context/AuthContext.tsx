import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useEffect,
  ReactNode,
} from "react";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  companyName: string;
  industry: string;
  location: string;
  website: string;
  description: string;
  createdAt: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_KEY = "leadflow_auth";
const USERS_KEY = "leadflow_users";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(AUTH_KEY);
        if (stored) {
          setUser(JSON.parse(stored));
        }
      } catch {}
      setIsLoading(false);
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const usersRaw = await AsyncStorage.getItem(USERS_KEY);
    const users: Array<UserProfile & { password: string }> = usersRaw
      ? JSON.parse(usersRaw)
      : [];
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) throw new Error("Invalid email or password.");
    const { password: _p, ...profile } = found;
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(profile));
    setUser(profile);
  };

  const signup = async (email: string, password: string, name: string) => {
    const usersRaw = await AsyncStorage.getItem(USERS_KEY);
    const users: Array<UserProfile & { password: string }> = usersRaw
      ? JSON.parse(usersRaw)
      : [];
    const exists = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) throw new Error("An account with this email already exists.");
    const newUser: UserProfile & { password: string } = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 9),
      email,
      name,
      password,
      companyName: "",
      industry: "",
      location: "",
      website: "",
      description: "",
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
    const { password: _p, ...profile } = newUser;
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(profile));
    setUser(profile);
  };

  const logout = async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setUser(null);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    const usersRaw = await AsyncStorage.getItem(USERS_KEY);
    const users: Array<UserProfile & { password: string }> = usersRaw
      ? JSON.parse(usersRaw)
      : [];
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...updates };
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(updated));
    setUser(updated);
  };

  const value = useMemo(
    () => ({ user, isLoading, login, signup, logout, updateProfile }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
