import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Zap, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useResellerBotContext } from "@/hooks/useResellerBot";

export const ResellerHero = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { botConfig } = useResellerBotContext();

  const theme = botConfig?.theme;
  const brandName = theme?.brand_name || botConfig?.bot_name || "Números Virtuais";
  const primaryColor = theme?.primary_color || "#10B981";
  const welcomeMessage = theme?.welcome_message || "Números virtuais para verificação SMS";
  const tagline = theme?.tagline || "Receba códigos de verificação de qualquer serviço";

  const handleGetStarted = () => {
    if (user) {
      navigate("/services");
    } else {
      navigate("/auth");
    }
  };

  return (
    <section className="relative min-h-[80vh] flex items-center overflow-hidden">
      {/* Background gradient */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${primaryColor} 0%, transparent 70%)`
        }}
      />
      
      {/* Animated circles */}
      <motion.div
        className="absolute top-20 right-10 w-64 h-64 rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: primaryColor }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.2, 0.1],
        }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-20 left-10 w-48 h-48 rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: primaryColor }}
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.2, 0.1, 0.2],
        }}
        transition={{ duration: 4, repeat: Infinity }}
      />

      <div className="container mx-auto px-4 py-20 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          {/* Brand badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8"
            style={{ 
              backgroundColor: `${primaryColor}15`,
              border: `1px solid ${primaryColor}30`
            }}
          >
            <span className="text-sm font-medium" style={{ color: primaryColor }}>
              ✨ {brandName}
            </span>
          </motion.div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-6xl font-bold mb-6"
          >
            <span style={{ color: primaryColor }}>{welcomeMessage.split(' ').slice(0, 2).join(' ')}</span>
            <br />
            <span className="text-foreground">{welcomeMessage.split(' ').slice(2).join(' ') || 'para SMS'}</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground mb-10 max-w-xl mx-auto"
          >
            {tagline}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          >
            <Button
              size="lg"
              onClick={handleGetStarted}
              className="text-lg px-8 py-6 gap-2 text-white"
              style={{ backgroundColor: primaryColor }}
            >
              {user ? "Ver Serviços" : "Começar Agora"}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <div 
              className="p-6 rounded-xl border backdrop-blur-sm"
              style={{ 
                backgroundColor: `${primaryColor}05`,
                borderColor: `${primaryColor}20`
              }}
            >
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto"
                style={{ backgroundColor: `${primaryColor}20` }}
              >
                <Zap className="h-6 w-6" style={{ color: primaryColor }} />
              </div>
              <h3 className="font-semibold mb-2">Instantâneo</h3>
              <p className="text-sm text-muted-foreground">
                Receba seu número em segundos
              </p>
            </div>

            <div 
              className="p-6 rounded-xl border backdrop-blur-sm"
              style={{ 
                backgroundColor: `${primaryColor}05`,
                borderColor: `${primaryColor}20`
              }}
            >
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto"
                style={{ backgroundColor: `${primaryColor}20` }}
              >
                <Shield className="h-6 w-6" style={{ color: primaryColor }} />
              </div>
              <h3 className="font-semibold mb-2">100% Seguro</h3>
              <p className="text-sm text-muted-foreground">
                Pagamento via PIX protegido
              </p>
            </div>

            <div 
              className="p-6 rounded-xl border backdrop-blur-sm"
              style={{ 
                backgroundColor: `${primaryColor}05`,
                borderColor: `${primaryColor}20`
              }}
            >
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto"
                style={{ backgroundColor: `${primaryColor}20` }}
              >
                <Clock className="h-6 w-6" style={{ color: primaryColor }} />
              </div>
              <h3 className="font-semibold mb-2">24/7 Disponível</h3>
              <p className="text-sm text-muted-foreground">
                Compre a qualquer hora
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
