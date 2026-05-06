import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface SimpleSignUp {
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD
  password: string;
  email?: string;
}

interface SimpleSignIn {
  fullName: string;
  dateOfBirth: string;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  displayName: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  signUpSimple: (data: SimpleSignUp) => Promise<void>;
  signInSimple: (data: SimpleSignIn) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function slug(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");
}

// Build deterministic synthetic email so older patients don't have to remember one.
function syntheticEmail(fullName: string, dob: string) {
  const name = slug(fullName);
  return `${name}.${dob}@patient.zas.local`;
}

async function ensureProfile(user: User, extras?: { fullName?: string; dateOfBirth?: string; email?: string }) {
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const name =
    extras?.fullName ||
    (meta?.full_name as string | undefined) ||
    (meta?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Patient";

  await supabase.from("profiles").upsert(
    {
      user_id: user.id,
      display_name: name,
      date_of_birth: extras?.dateOfBirth || (meta?.date_of_birth as string | undefined) || null,
      email: extras?.email ?? (meta?.real_email as string | undefined) ?? null,
    },
    { onConflict: "user_id" },
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadName(u: User) {
      const { data } = await supabase.from("profiles").select("display_name").eq("user_id", u.id).maybeSingle();
      setDisplayName(data?.display_name ?? (u.user_metadata?.full_name as string) ?? null);
    }

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        void ensureProfile(session.user);
        void loadName(session.user);
      } else {
        setDisplayName(null);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        void ensureProfile(data.session.user);
        void loadName(data.session.user);
      }
      setLoading(false);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signUpSimple = useCallback(async ({ fullName, dateOfBirth, password, email }: SimpleSignUp) => {
    const realEmail = email?.trim() || syntheticEmail(fullName, dateOfBirth);
    const { data, error } = await supabase.auth.signUp({
      email: realEmail,
      password,
      options: {
        emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        data: { full_name: fullName, date_of_birth: dateOfBirth, real_email: email || null },
      },
    });
    if (error) throw error;
    if (data.user) await ensureProfile(data.user, { fullName, dateOfBirth, email });
    // With auto-confirm enabled, the user is signed in immediately.
    if (!data.session) {
      // Try to sign in with same credentials in case session not returned.
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: realEmail, password });
      if (signInError) throw signInError;
    }
  }, []);

  const signInSimple = useCallback(async ({ fullName, dateOfBirth, password }: SimpleSignIn) => {
    const synth = syntheticEmail(fullName, dateOfBirth);
    const { error } = await supabase.auth.signInWithPassword({ email: synth, password });
    if (error) throw error;
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setDisplayName(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      displayName,
      loading,
      isAuthenticated: !!user,
      signUpSimple,
      signInSimple,
      signInWithEmail,
      signOut,
    }),
    [displayName, loading, signInSimple, signInWithEmail, signOut, signUpSimple, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
