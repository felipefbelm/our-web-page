import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  balance: number;
  unique_id: number | null;
  created_at: string;
  updated_at: string;
  referred_by: string | null;
  accepted_terms: boolean | null;
  accepted_terms_at: string | null;
  telegram_id: number | null;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  emailConfirmed: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, fullName: string, referrerId?: string) => Promise<{ error: any }>;
  signInWithGoogle: () => Promise<{ error: any }>;
  signInWithTelegram: (initData: string, email?: string, botUsername?: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [emailConfirmed, setEmailConfirmed] = useState(false);
  const { toast } = useToast();

  const fetchProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("Error fetching profile:", error);
      return;
    }

    setProfile(data);
  };

  // Validate that the current session is still valid on the server
  const validateSession = async () => {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) {
        console.warn("Session validation failed, forcing logout:", error?.message);
        // Session is invalid, force logout
        await supabase.auth.signOut();
        setUser(null);
        setSession(null);
        setProfile(null);
        return false;
      }
      return true;
    } catch (e) {
      console.error("Session validation error:", e);
      return false;
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id);
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        const isTelegramUser = !!session?.user?.user_metadata?.telegram_id;
        setEmailConfirmed(isTelegramUser || !!session?.user?.email_confirmed_at);
        
        // Defer profile fetch
        if (session?.user) {
          setTimeout(() => {
            fetchProfile(session.user.id);
          }, 0);
        } else {
          setProfile(null);
        }
      }
    );

    // THEN check for existing session and validate it
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        // Validate that the session is still valid on the server
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error || !user) {
          console.warn("Stored session is invalid, clearing:", error?.message);
          // Clear the invalid session
          await supabase.auth.signOut();
          setUser(null);
          setSession(null);
          setProfile(null);
          setEmailConfirmed(false);
          setLoading(false);
          return;
        }
        
        // Session is valid
        setSession(session);
        setUser(user);
        const isTelegramUser = !!user.user_metadata?.telegram_id;
        setEmailConfirmed(isTelegramUser || !!user.email_confirmed_at);
        fetchProfile(user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast({
        title: "Erro ao fazer login",
        description: error.message,
        variant: "destructive",
      });
    }

    return { error };
  };

  const signUp = async (email: string, password: string, fullName: string, referrerId?: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const metadata: any = {
      full_name: fullName,
    };
    
    if (referrerId) {
      metadata.referred_by = referrerId;
    }
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: metadata,
      },
    });

    if (error) {
      toast({
        title: "Erro ao criar conta",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }

    // Email será enviado automaticamente pelo webhook do Supabase
    toast({
      title: "Conta criada com sucesso!",
      description: "Verifique seu email para confirmar sua conta.",
    });

    return { error: null };
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/services`,
      },
    });

    if (error) {
      toast({
        title: "Erro ao fazer login com Google",
        description: error.message,
        variant: "destructive",
      });
    }

    return { error };
  };

  const signInWithTelegram = async (initData: string, email?: string, botUsername?: string) => {
    try {
      const body: any = { initData };
      if (email) {
        body.email = email;
      }
      if (botUsername) {
        body.bot_username = botUsername;
      }

      const { data, error } = await supabase.functions.invoke('telegram-auth', {
        body,
      });

      if (error) throw error;

      // Check if email is required for new user
      if (data?.error === 'EMAIL_REQUIRED') {
        throw { error: 'EMAIL_REQUIRED', message: data.message, userData: data.userData };
      }

      if (data?.error === 'INVALID_EMAIL') {
        throw { error: 'INVALID_EMAIL', message: data.message || 'Email inválido' };
      }

      if (data?.error === 'EMAIL_IN_USE') {
        throw { error: 'EMAIL_IN_USE', message: data.message || 'Email já está em uso' };
      }

      if (data?.access_token && data?.refresh_token) {
        // Set session with tokens
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: data.access_token,
          refresh_token: data.refresh_token,
        });

        if (sessionError) throw sessionError;

        // Only show toast for new user signup
        if (email) {
          toast({
            title: "Bem-vindo!",
            description: "Conta criada com sucesso!",
          });
        }
      }
    } catch (error: any) {
      console.error("Erro no login com Telegram:", error);
      
      // Re-throw EMAIL_REQUIRED errors without showing toast
      if (error?.error === 'EMAIL_REQUIRED') {
        throw error;
      }
      
      toast({
        variant: "destructive",
        title: "Erro no login",
        description: error.message,
      });
      throw error;
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    
    // Clear Telegram CloudStorage if available
    if (window.Telegram?.WebApp?.CloudStorage) {
      try {
        const storageKey = 'sb-ozkbpkobuihzfyxkqfup-auth-token';
        window.Telegram.WebApp.CloudStorage.removeItem(storageKey, (error) => {
          if (error) {
            console.error('Error clearing Telegram CloudStorage:', error);
          }
        });
      } catch (error) {
        console.error('Error accessing Telegram CloudStorage:', error);
      }
    }
    
    toast({
      title: "Logout realizado",
      description: "Até logo!",
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        emailConfirmed,
      signIn,
      signUp,
      signInWithGoogle,
      signInWithTelegram,
      signOut,
      refreshProfile,
    }}
  >
    {children}
  </AuthContext.Provider>
  );
};