import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useResellerBotContext } from "@/hooks/useResellerBot";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Zap } from "lucide-react";
import { motion } from "framer-motion";
import { EmailConfirmationAlert } from "@/components/EmailConfirmationAlert";
import { useTelegramWebApp } from "@/hooks/useTelegramWebApp";
import { ResellerAuth } from "@/components/reseller/ResellerAuth";

const Auth = () => {
  const { isResellerBot } = useResellerBotContext();
  const { isInTelegram } = useTelegramWebApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [showEmailConfirmation, setShowEmailConfirmation] = useState(false);
  const [signupEmail, setSignupEmail] = useState("");
  const [showTelegramEmailForm, setShowTelegramEmailForm] = useState(false);
  const [telegramEmail, setTelegramEmail] = useState("");
  const [telegramInitData, setTelegramInitData] = useState("");
  const { signIn, signUp, signInWithGoogle, signInWithTelegram, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const referrerId = searchParams.get("ref");

  useEffect(() => {
    // Don't redirect for reseller - ResellerAuth handles its own flow
    if (user && !isResellerBot) {
      navigate("/services");
    }
  }, [user, navigate, isResellerBot]);

  // Use simplified Telegram-only auth for reseller sites
  if (isResellerBot) {
    return <ResellerAuth />;
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const { error } = await signIn(email, password);
    
    if (!error) {
      navigate("/services");
    }
    
    setIsLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast({
        title: "Erro",
        description: "As senhas não coincidem. Por favor, verifique.",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);
    
    const signupData: any = {
      email,
      password,
      fullName
    };
    
    if (referrerId) {
      signupData.referrerId = referrerId;
    }
    
    const { error } = await signUp(
      signupData.email, 
      signupData.password, 
      signupData.fullName,
      signupData.referrerId
    );
    
    if (!error) {
      setSignupEmail(email);
      setShowEmailConfirmation(true);
      
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setFullName("");
    }
    
    setIsLoading(false);
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    await signInWithGoogle();
    setIsLoading(false);
  };

  const handleTelegramSignIn = async () => {
    setIsLoading(true);
    const tg = window.Telegram?.WebApp;
    
    try {
      if (!tg?.initData) {
        toast({
          title: "Erro",
          description: "Abra este app através do Telegram para fazer login com sua conta.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }
      
      await signInWithTelegram(tg.initData);
      navigate("/services");
    } catch (error: any) {
      console.error("Telegram login error:", error);
      
      // Check if this is a new user that needs email
      if (error?.message?.includes('EMAIL_REQUIRED') || error?.error === 'EMAIL_REQUIRED') {
        setTelegramInitData(tg?.initData || '');
        setShowTelegramEmailForm(true);
        setIsLoading(false);
        return;
      }
      
      toast({
        title: "Erro no login",
        description: error?.message || "Erro ao autenticar com Telegram",
        variant: "destructive",
      });
    } finally {
      if (!showTelegramEmailForm) {
        setIsLoading(false);
      }
    }
  };

  const handleTelegramEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!telegramEmail || !telegramInitData) {
      toast({
        title: "Erro",
        description: "Por favor, insira um email válido",
        variant: "destructive",
      });
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(telegramEmail)) {
      toast({
        title: "Email inválido",
        description: "Por favor, insira um email no formato correto (exemplo@dominio.com)",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await signInWithTelegram(telegramInitData, telegramEmail);
      navigate("/services");
      setShowTelegramEmailForm(false);
    } catch (error: any) {
      console.error("Telegram email submit error:", error);
      
      let errorMessage = "Erro ao criar conta";
      if (error?.message?.includes('EMAIL_IN_USE') || error?.error === 'EMAIL_IN_USE') {
        errorMessage = "Este email já está em uso. Por favor, use outro email.";
      } else if (error?.message?.includes('INVALID_EMAIL') || error?.error === 'INVALID_EMAIL') {
        errorMessage = "Email inválido. Por favor, insira um email válido.";
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) {
      toast({
        title: "Erro",
        description: "Por favor, insira seu email",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        throw error;
      }

      toast({
        title: "E-mail enviado!",
        description: "Verifique sua caixa de entrada para redefinir sua senha.",
      });
      setShowResetPassword(false);
      setResetEmail("");
    } catch (error: any) {
      console.error("Error in password reset:", error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao enviar email de recuperação",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {showEmailConfirmation && (
        <EmailConfirmationAlert 
          email={signupEmail} 
          onDismiss={() => setShowEmailConfirmation(false)}
        />
      )}
      
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="flex flex-col items-center gap-6 mb-8">
            <div className="flex items-center gap-2">
              <Zap className="h-10 w-10 text-primary" />
              <span className="text-3xl font-bold">CHIP FÁCIL BOT</span>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>
                {showResetPassword 
                  ? "Recuperar Senha" 
                  : showTelegramEmailForm 
                  ? "Complete seu cadastro" 
                  : "Acesse sua conta"
                }
              </CardTitle>
              <CardDescription>
                {showResetPassword 
                  ? "Digite seu e-mail para receber o link de recuperação"
                  : showTelegramEmailForm
                  ? "Para finalizar seu cadastro via Telegram, precisamos do seu e-mail"
                  : "Entre ou crie uma nova conta para começar"
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {showTelegramEmailForm ? (
                <form onSubmit={handleTelegramEmailSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="telegram-email">Email</Label>
                    <Input
                      id="telegram-email"
                      type="email"
                      placeholder="seu@email.com"
                      value={telegramEmail}
                      onChange={(e) => setTelegramEmail(e.target.value)}
                      required
                      autoFocus
                    />
                    <p className="text-xs text-muted-foreground">
                      Este email será usado para suas recargas e notificações
                    </p>
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading}
                  >
                    {isLoading ? "Criando conta..." : "Continuar"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => {
                      setShowTelegramEmailForm(false);
                      setTelegramEmail("");
                      setTelegramInitData("");
                    }}
                  >
                    Voltar
                  </Button>
                </form>
              ) : showResetPassword ? (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reset-email">Email</Label>
                    <Input
                      id="reset-email"
                      type="email"
                      placeholder="seu@email.com"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading}
                  >
                    {isLoading ? "Enviando..." : "Enviar Link de Recuperação"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => setShowResetPassword(false)}
                  >
                    Voltar para o login
                  </Button>
                </form>
              ) : (
                <Tabs defaultValue="login" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="login">Login</TabsTrigger>
                    <TabsTrigger value="register">Criar Conta</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="login">
                    <form onSubmit={handleSignIn} className="space-y-4">
                      {isInTelegram ? (
                        <>
                          <div className="space-y-3">
                            <div className="text-center text-sm text-muted-foreground">
                              Login rápido e seguro
                            </div>
                            <Button
                              type="button"
                              variant="default"
                              size="lg"
                              className="w-full h-14 gap-3 bg-[#0088cc] hover:bg-[#0077b3] text-white shadow-lg shadow-[#0088cc]/30 hover:shadow-xl hover:shadow-[#0088cc]/40 transition-all duration-300 hover:scale-[1.02] animate-fade-in"
                              onClick={handleTelegramSignIn}
                              disabled={isLoading}
                            >
                              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
                              </svg>
                              <span className="font-semibold text-base">
                                {isLoading ? "Autenticando..." : "Continuar com Telegram"}
                              </span>
                            </Button>
                          </div>

                          <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                              <Separator className="w-full" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                              <span className="bg-card px-2 text-muted-foreground">
                                Ou use email
                              </span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={handleGoogleSignIn}
                            disabled={isLoading}
                          >
                            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                            </svg>
                            Continuar com Google
                          </Button>

                          <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                              <Separator className="w-full" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                              <span className="bg-card px-2 text-muted-foreground">
                                Ou continue com email
                              </span>
                            </div>
                          </div>
                        </>
                      )}

                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="seu@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password">Senha</Label>
                        <Input
                          id="password"
                          type="password"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={isLoading}
                      >
                        {isLoading ? "Entrando..." : "Entrar"}
                      </Button>
                      <Button
                        type="button"
                        variant="link"
                        className="w-full text-sm text-muted-foreground"
                        onClick={() => setShowResetPassword(true)}
                      >
                        Esqueci minha senha
                      </Button>
                    </form>
                  </TabsContent>
                  
                  <TabsContent value="register">
                    <form onSubmit={handleSignUp} className="space-y-4">
                      {isInTelegram ? (
                        <>
                          <div className="space-y-3">
                            <div className="text-center text-sm text-muted-foreground">
                              Cadastro rápido com Telegram
                            </div>
                            <Button
                              type="button"
                              variant="default"
                              size="lg"
                              className="w-full h-14 gap-3 bg-[#0088cc] hover:bg-[#0077b3] text-white shadow-lg shadow-[#0088cc]/30 hover:shadow-xl hover:shadow-[#0088cc]/40 transition-all duration-300 hover:scale-[1.02] animate-fade-in"
                              onClick={handleTelegramSignIn}
                              disabled={isLoading}
                            >
                              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
                              </svg>
                              <span className="font-semibold text-base">
                                {isLoading ? "Autenticando..." : "Continuar com Telegram"}
                              </span>
                            </Button>
                          </div>

                          <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                              <Separator className="w-full" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                              <span className="bg-card px-2 text-muted-foreground">
                                Ou cadastre-se com email
                              </span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={handleGoogleSignIn}
                            disabled={isLoading}
                          >
                            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                            </svg>
                            Continuar com Google
                          </Button>

                          <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                              <Separator className="w-full" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                              <span className="bg-card px-2 text-muted-foreground">
                                Ou continue com email
                              </span>
                            </div>
                          </div>
                        </>
                      )}

                      <div className="space-y-2">
                        <Label htmlFor="fullname">Nome Completo</Label>
                        <Input
                          id="fullname"
                          type="text"
                          placeholder="João Silva"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signup-email">Email</Label>
                        <Input
                          id="signup-email"
                          type="email"
                          placeholder="seu@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signup-password">Senha</Label>
                        <Input
                          id="signup-password"
                          type="password"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          minLength={6}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirm-password">Confirmar Senha</Label>
                        <Input
                          id="confirm-password"
                          type="password"
                          placeholder="••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                          minLength={6}
                        />
                      </div>
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={isLoading}
                      >
                        {isLoading ? "Criando..." : "Criar Conta"}
                      </Button>
                    </form>
                  </TabsContent>
                </Tabs>
              )}
            </CardContent>
          </Card>

          <Button
            variant="ghost"
            className="w-full mt-4"
            onClick={() => navigate("/")}
          >
            Voltar para o início
          </Button>
        </motion.div>
      </div>
    </>
  );
};

export default Auth;
