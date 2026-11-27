import { createContext, useContext, useEffect, useMemo, useState, useCallback, type ReactNode } from 'react';
import type { Profile } from '@/types';

// ---------------------------------------------------------------------------
// Minimal local types that mirror the Supabase User / Session shape consumed
// by every component. When Supabase Auth is plugged in later, swap these back
// to the real `@supabase/supabase-js` types.
// ---------------------------------------------------------------------------

interface LocalUser {
  id: string;
  email: string;
}

interface LocalSession {
  user: LocalUser;
}

interface AuthState {
  session: LocalSession | null;
  user: LocalUser | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
}

// ---------------------------------------------------------------------------
// localStorage helpers
// ---------------------------------------------------------------------------

const USERS_KEY = 'closetmuse_users';
const SESSION_KEY = 'closetmuse_session';
const PROFILES_KEY = 'closetmuse_profiles';

interface StoredUser {
  id: string;
  email: string;
  password: string;
  display_name: string;
}

function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getStoredUsers(): StoredUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function getStoredProfiles(): Profile[] {
  try {
    return JSON.parse(localStorage.getItem(PROFILES_KEY) || '[]');
  } catch {
    return [];
  }
}

function getStoredSession(): LocalSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<LocalSession | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback((userId: string) => {
    const profiles = getStoredProfiles();
    const existing = profiles.find((p) => p.id === userId);
    if (existing) {
      setProfile(existing);
    } else {
      const blank: Profile = {
        id: userId,
        display_name: '',
        style_preferences: [],
        gender_presentation: 'neutral',
        body_type: 'average',
        skin_tone: 'medium',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      profiles.push(blank);
      localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
      setProfile(blank);
    }
  }, []);

  // Restore session on mount
  useEffect(() => {
    const stored = getStoredSession();
    if (stored) {
      setSession(stored);
      loadProfile(stored.user.id);
    }
    setLoading(false);
  }, [loadProfile]);

  const signUp = async (email: string, password: string, displayName: string) => {
    const users = getStoredUsers();
    if (users.find((u) => u.email === email)) {
      return { error: 'An account with this email already exists.' };
    }
    if (password.length < 6) {
      return { error: 'Password must be at least 6 characters.' };
    }
    const id = generateId();
    const newUser: StoredUser = { id, email, password, display_name: displayName || 'Stylist' };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    const newProfile: Profile = {
      id,
      display_name: displayName || 'Stylist',
      style_preferences: [],
      gender_presentation: 'neutral',
      body_type: 'average',
      skin_tone: 'medium',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const profiles = getStoredProfiles();
    profiles.push(newProfile);
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));

    const sess: LocalSession = { user: { id, email } };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    setSession(sess);
    setProfile(newProfile);

    return { error: null };
  };

  const signIn = async (email: string, password: string) => {
    const users = getStoredUsers();
    const found = users.find((u) => u.email === email && u.password === password);
    if (!found) {
      return { error: 'Invalid email or password.' };
    }
    const sess: LocalSession = { user: { id: found.id, email: found.email } };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    setSession(sess);
    loadProfile(found.id);
    return { error: null };
  };

  const signOut = async () => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (session?.user) {
      loadProfile(session.user.id);
    }
  };

  const updateProfile = async (patch: Partial<Profile>) => {
    if (!session?.user) return;
    const profiles = getStoredProfiles();
    const idx = profiles.findIndex((p) => p.id === session.user.id);
    if (idx >= 0) {
      profiles[idx] = { ...profiles[idx], ...patch, updated_at: new Date().toISOString() };
      localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
      setProfile(profiles[idx]);
    }
  };

  const value = useMemo<AuthState>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      loading,
      signUp,
      signIn,
      signOut,
      refreshProfile,
      updateProfile,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session, profile, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
