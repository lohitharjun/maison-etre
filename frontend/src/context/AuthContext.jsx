import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase.js";
import { api } from "../lib/api.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(Boolean(supabase));
  const [profileLoading, setProfileLoading] = useState(false);

  // 1. Restore the saved session and keep it in sync (login, logout, token refresh, other tabs).
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  // 2. Load the profile (and role) from OUR API, which reads it from the database.
  //    The role is never taken from the token or from anything the browser could edit.
  const userId = session?.user?.id;
  useEffect(() => {
    if (!userId) {
      setProfile(null);
      return;
    }
    let cancelled = false;
    setProfileLoading(true);
    api("/me")
      .then((res) => !cancelled && setProfile(res.data))
      .catch(() => !cancelled && setProfile(null))
      .finally(() => !cancelled && setProfileLoading(false));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const signUp = useCallback(async ({ email, password, fullName }) => {
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
    if (error) throw error;
    return { needsConfirmation: !data.session };
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const requestPasswordReset = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (password) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  }, []);

  const updateProfile = useCallback(async (values) => {
    const res = await api("/me", { method: "PATCH", body: values });
    setProfile(res.data);
    return res.data;
  }, []);

  const value = useMemo(
    () => ({
      configured: isSupabaseConfigured,
      user: session?.user ?? null,
      profile,
      isAdmin: profile?.role === "admin",
      loading: sessionLoading || (Boolean(userId) && profileLoading),
      signUp,
      signIn,
      signOut,
      updateProfile,
      requestPasswordReset,
      updatePassword,
    }),
    [session, profile, sessionLoading, profileLoading, userId, signUp, signIn, signOut, updateProfile, requestPasswordReset, updatePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
