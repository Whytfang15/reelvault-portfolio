'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from './supabase-client';

export type AuthUser = User | {
  id: string;
  email?: string;
  user_metadata?: Record<string, any>;
};

interface AuthContextType {
  user: AuthUser | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password?: string) => Promise<{ data?: any; error?: any }>;
  signUp: (email: string, password?: string) => Promise<{ data?: any; error?: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signIn: async () => ({ error: new Error('AuthProvider not initialized') }),
  signUp: async () => ({ error: new Error('AuthProvider not initialized') }),
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    // Initial session load
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!isMounted) return;
        const currentSession = (data as any)?.session ?? null;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);
      })
      .catch((err) => {
        console.warn('Error fetching session:', err);
        if (isMounted) setLoading(false);
      });

    // Listen for auth state changes
    const { data } = supabase.auth.onAuthStateChange((_event: string, newSession: any) => {
      if (!isMounted) return;
      setSession(newSession ?? null);
      setUser(newSession?.user ?? null);
      setLoading(false);
    });

    return () => {
      isMounted = false;
      if (data?.subscription) {
        data.subscription.unsubscribe();
      }
    };
  }, []);

  const signIn = async (email: string, password?: string) => {
    try {
      const res = await supabase.auth.signInWithPassword({
        email,
        password: password || 'editor2026!',
      });
      if (res.data?.user) {
        setUser(res.data.user as any);
        setSession((res.data as any).session ?? null);
      }
      return res;
    } catch (err: any) {
      return { data: null, error: err };
    }
  };

  const signUp = async (email: string, password?: string) => {
    try {
      const res = await supabase.auth.signUp({
        email,
        password: password || 'editor2026!',
      });
      if (res.data?.user) {
        setUser(res.data.user as any);
        setSession((res.data as any).session ?? null);
      }
      return res;
    } catch (err: any) {
      return { data: null, error: err };
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
    } catch (err) {
      console.warn('Error signing out:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
