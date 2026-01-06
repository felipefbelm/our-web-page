import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useResellerBotContext } from "@/hooks/useResellerBot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Smartphone, ArrowLeft, Mail, Sparkles } from "lucide-react";

export const ResellerAuth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [telegramEmail, setTelegramEmail] = useState("");
  const [telegramInitData, setTelegramInitData] = useState("");
  const { signInWithTelegram } = useAuth();
  const { botConfig } = useResellerBotContext();
  const { toast } = useToast();

  const theme = botConfig?.theme;
  const brandName = theme?.brand_name || botConfig?.bot_name || "SMS Fácil";
  const logoUrl = theme?.logo_url;
  const tagline = theme?.tagline || theme?.bot_description || "Números virtuais";

  const handleTelegramSignIn = async () => {
    setIsLoading(true);
    const tg = window.Telegram?.WebApp;
    
    try {
      if (!tg?.initData) {
        toast({
          title: "Abra pelo Telegram",
          description: "Para fazer login, abra este app através do bot no Telegram.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }
      
      await signInWithTelegram(tg.initData, undefined, botConfig?.bot_username);
    } catch (error: any) {
      console.error("Telegram login error:", error);
      
      if (error?.message?.includes('EMAIL_REQUIRED') || error?.error === 'EMAIL_REQUIRED') {
        setTelegramInitData(tg?.initData || '');
        setShowEmailForm(true);
        setIsLoading(false);
        return;
      }
      
      toast({
        title: "Erro no login",
        description: error?.message || "Erro ao autenticar com Telegram",
        variant: "destructive",
      });
    } finally {
      if (!showEmailForm) {
        setIsLoading(false);
      }
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!telegramEmail || !telegramInitData) {
      toast({
        title: "Erro",
        description: "Por favor, insira um email válido",
        variant: "destructive",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(telegramEmail)) {
      toast({
        title: "Email inválido",
        description: "Por favor, insira um email válido",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await signInWithTelegram(telegramInitData, telegramEmail, botConfig?.bot_username);
      setShowEmailForm(false);
    } catch (error: any) {
      console.error("Telegram email submit error:", error);
      
      let errorMessage = "Erro ao criar conta";
      if (error?.message?.includes('EMAIL_IN_USE') || error?.error === 'EMAIL_IN_USE') {
        errorMessage = "Este email já está em uso.";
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

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-black">
      {/* Subtle gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent" />
      
      {/* Animated glow effect */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-white/[0.02] rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-sm relative z-10"
      >
        {/* Brand Header */}
        <div className="flex flex-col items-center gap-5 mb-10">
          {logoUrl ? (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="w-24 h-24 rounded-3xl overflow-hidden shadow-2xl shadow-white/5 ring-1 ring-white/10"
            >
              <img 
                src={logoUrl} 
                alt={brandName}
                className="w-full h-full object-cover"
              />
            </motion.div>
          ) : (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="w-24 h-24 rounded-3xl flex items-center justify-center bg-gradient-to-br from-white/10 to-white/5 shadow-2xl shadow-white/5 ring-1 ring-white/10"
            >
              <Smartphone className="w-12 h-12 text-white/80" />
            </motion.div>
          )}
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-center"
          >
            <h1 className="text-3xl font-bold text-white tracking-tight">
              {brandName}
            </h1>
            <p className="text-white/40 text-sm mt-1">{tagline}</p>
          </motion.div>
        </div>

        {/* Auth Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="rounded-2xl p-6 bg-white/[0.03] border border-white/[0.08] backdrop-blur-xl"
        >
          {showEmailForm ? (
            <motion.form 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onSubmit={handleEmailSubmit} 
              className="space-y-5"
            >
              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-6 h-6 text-white/60" />
                </div>
                <h2 className="text-lg font-semibold text-white">
                  Complete seu cadastro
                </h2>
                <p className="text-sm text-white/50 mt-1">
                  Precisamos do seu email para finalizar
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-white/60 text-sm">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={telegramEmail}
                  onChange={(e) => setTelegramEmail(e.target.value)}
                  required
                  autoFocus
                  className="h-12 rounded-xl bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-white/20 focus:ring-white/10"
                />
                <p className="text-xs text-white/40">
                  Usado para notificações e comprovantes
                </p>
              </div>

              <Button
                type="submit"
                className="w-full h-12 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition-all"
                disabled={isLoading}
              >
                {isLoading ? "Criando conta..." : "Continuar"}
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full text-white/50 hover:text-white hover:bg-white/5"
                onClick={() => {
                  setShowEmailForm(false);
                  setTelegramEmail("");
                  setTelegramInitData("");
                }}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </motion.form>
          ) : (
            <div className="space-y-5">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1.5 text-white/40 text-xs mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Rápido e seguro</span>
                </div>
                <h2 className="text-lg font-semibold text-white">
                  Entrar com Telegram
                </h2>
                <p className="text-sm text-white/50 mt-1">
                  Use sua conta do Telegram para começar
                </p>
              </div>

              <Button
                type="button"
                className="w-full h-14 rounded-xl gap-3 bg-[#2AABEE] hover:bg-[#229ED9] text-white font-semibold transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                onClick={handleTelegramSignIn}
                disabled={isLoading}
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
                </svg>
                <span>
                  {isLoading ? "Autenticando..." : "Continuar com Telegram"}
                </span>
              </Button>

              <p className="text-xs text-center text-white/30 pt-2">
                Ao continuar, você concorda com nossos termos de uso
              </p>
            </div>
          )}
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="text-center text-white/20 text-xs mt-8"
        >
          {tagline}
        </motion.p>
      </motion.div>
    </div>
  );
};
