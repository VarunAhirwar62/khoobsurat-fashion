import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase, isSupabaseConfigured } from "../config/supabaseClient";
import { friendlyAuthError } from "../utils/authErrors";
import { normalizePhone } from "../utils/validators";

const AuthContext = createContext(null);

function client() {
  if (!supabase) throw new Error("Accounts are not available right now.");
  return supabase;
}

async function signUp({ fullName, email, password, phone }) {
  const { data, error } = await client().auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { full_name: fullName.trim(), phone: normalizePhone(phone) || null },
      emailRedirectTo: `${window.location.origin}/login`,
    },
  });
  if (error) throw new Error(friendlyAuthError(error));
  return { needsConfirmation: !data.session };
}

async function signIn(email, password) {
  const { error } = await client().auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new Error(friendlyAuthError(error));
}

async function signOut() {
  await client().auth.signOut();
}

async function sendPasswordReset(email) {
  const { error } = await client().auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error && error.status === 429) throw new Error(friendlyAuthError(error));
  // Baaki errors chhupate hain: koi ye na jaan sake ki email registered hai ya nahi.
}

async function updatePassword(newPassword) {
  const { error } = await client().auth.updateUser({ password: newPassword });
  if (error) throw new Error(friendlyAuthError(error));
}

async function fetchProfile(userId) {
  const { data } = await supabase
    .from("profiles")
    .select("full_name, phone, role")
    .eq("id", userId)
    .maybeSingle();
  return data ?? null;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [profile, setProfile] = useState(null);
  const [profileReady, setProfileReady] = useState(false);
  const userId = session?.user?.id ?? null;

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session);
        setLoading(false);
      }
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;
    setProfileReady(false);
    if (!supabase || !userId) {
      setProfile(null);
      setProfileReady(true);
      return;
    }
    fetchProfile(userId)
      .then((p) => active && setProfile(p))
      .catch(() => active && setProfile(null))
      .finally(() => active && setProfileReady(true));
    return () => {
      active = false;
    };
  }, [userId]);

  const refreshProfile = useCallback(async () => {
    if (supabase && userId) setProfile(await fetchProfile(userId));
  }, [userId]);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      profile,
      // Sirf UI ke liye. Asli security database ki RLS policies deti hain.
      isAdmin: profile?.role === "admin",
      loading,
      ready: !loading && profileReady,
      refreshProfile,
      signUp,
      signIn,
      signOut,
      sendPasswordReset,
      updatePassword,
    }),
    [session, profile, loading, profileReady, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}