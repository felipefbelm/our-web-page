import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useResellerBotContext } from "@/hooks/useResellerBot";
import { motion } from "framer-motion";
import { Smartphone, Zap, Shield } from "lucide-react";

export const ResellerHeroGlass = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { botConfig } = useResellerBotContext();

  const handleGetStarted = () => {
    if (user) {
      navigate("/services");
    } else {
      navigate("/auth");
    }
  };

  const theme = botConfig?.theme;
  const primaryColor = theme?.primary_color || "#10b981";
  const brandName = theme?.brand_name || botConfig?.bot_name || "SMS Fácil";
  const welcomeMessage = theme?.welcome_message || "Números virtuais instantâneos";
  const tagline = theme?.tagline || "Receba SMS de qualquer serviço em segundos";
  const logoUrl = theme?.logo_url;

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Animated gradient background */}
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(ellipse at 30% 20%, ${primaryColor}40 0%, transparent 50%),
                       radial-gradient(ellipse at 70% 80%, ${primaryColor}30 0%, transparent 50%),
                       radial-gradient(ellipse at 50% 50%, ${primaryColor}20 0%, transparent 70%)`
        }}
      />

      {/* Floating geometric shapes */}
      <motion.div
        className="absolute top-20 left-10 w-32 h-32 rounded-full opacity-20"
        style={{ backgroundColor: primaryColor }}
        animate={{
          y: [0, -20, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-32 right-20 w-24 h-24 rounded-2xl opacity-15 rotate-45"
        style={{ backgroundColor: primaryColor }}
        animate={{
          y: [0, 20, 0],
          rotate: [45, 55, 45],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/3 right-10 w-16 h-16 rounded-full opacity-25"
        style={{ backgroundColor: primaryColor }}
        animate={{
          x: [0, 15, 0],
          y: [0, -10, 0],
        }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Main content */}
      <div className="relative z-10 container mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center"
        >
          {/* Logo or Brand Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mb-8"
          >
            {logoUrl ? (
              <div 
                className="w-28 h-28 rounded-3xl p-1 shadow-2xl"
                style={{ 
                  background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}80)`,
                  boxShadow: `0 20px 60px ${primaryColor}40`
                }}
              >
                <img 
                  src={logoUrl} 
                  alt={brandName}
                  className="w-full h-full object-contain rounded-2xl bg-white/10 backdrop-blur-sm"
                />
              </div>
            ) : (
              <div 
                className="w-28 h-28 rounded-3xl flex items-center justify-center shadow-2xl"
                style={{ 
                  background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}80)`,
                  boxShadow: `0 20px 60px ${primaryColor}40`
                }}
              >
                <Smartphone className="w-14 h-14 text-white" />
              </div>
            )}
          </motion.div>

          {/* Brand Name */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-7xl font-bold mb-4"
            style={{ color: primaryColor }}
          >
            {brandName}
          </motion.h1>

          {/* Welcome Message */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-2xl md:text-3xl font-semibold text-foreground mb-4"
          >
            {welcomeMessage}
          </motion.h2>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-lg md:text-xl text-muted-foreground max-w-xl mb-10"
          >
            {tagline}
          </motion.p>

          {/* CTA Button with glow effect */}
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGetStarted}
            className="relative px-10 py-4 rounded-2xl text-white font-bold text-lg transition-all duration-300"
            style={{ 
              backgroundColor: primaryColor,
              boxShadow: `0 10px 40px ${primaryColor}50`
            }}
          >
            <span className="relative z-10 flex items-center gap-2">
              <Zap className="w-5 h-5" />
              {user ? "Ver Serviços" : "Começar Agora"}
            </span>
            {/* Glow animation */}
            <motion.div
              className="absolute inset-0 rounded-2xl opacity-50"
              style={{ backgroundColor: primaryColor }}
              animate={{
                boxShadow: [
                  `0 0 20px ${primaryColor}60`,
                  `0 0 40px ${primaryColor}40`,
                  `0 0 20px ${primaryColor}60`,
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.button>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground"
          >
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" style={{ color: primaryColor }} />
              <span>100% Seguro</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4" style={{ color: primaryColor }} />
              <span>SMS Instantâneo</span>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Glass card decorative element */}
      <motion.div
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1, duration: 0.8 }}
        className="hidden lg:block absolute right-10 top-1/2 -translate-y-1/2 w-72 h-80 rounded-3xl backdrop-blur-xl border border-white/20"
        style={{
          background: `linear-gradient(135deg, ${primaryColor}10, ${primaryColor}05)`,
        }}
      >
        <div className="p-6 h-full flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-12 h-2 rounded-full bg-white/20" />
            <div className="w-20 h-2 rounded-full bg-white/10" />
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.2 + i * 0.1 }}
                className="h-12 rounded-xl flex items-center px-4 gap-3"
                style={{ backgroundColor: `${primaryColor}15` }}
              >
                <div 
                  className="w-8 h-8 rounded-lg"
                  style={{ backgroundColor: `${primaryColor}30` }}
                />
                <div className="flex-1 space-y-1">
                  <div className="w-16 h-2 rounded bg-white/20" />
                  <div className="w-10 h-2 rounded bg-white/10" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
};
