import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useResellerBotContext } from "@/hooks/useResellerBot";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

export const ResellerCTA = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { botConfig } = useResellerBotContext();
  const primaryColor = botConfig?.theme?.primary_color || "#10b981";

  const handleClick = () => {
    if (user) {
      navigate("/services");
    } else {
      navigate("/auth");
    }
  };

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background gradient */}
      <div 
        className="absolute inset-0"
        style={{
          background: `linear-gradient(135deg, ${primaryColor}15, ${primaryColor}05)`,
        }}
      />

      {/* Decorative elements */}
      <motion.div
        className="absolute top-10 left-10 w-20 h-20 rounded-full opacity-20"
        style={{ backgroundColor: primaryColor }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.2, 0.3, 0.2],
        }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-10 right-10 w-32 h-32 rounded-full opacity-10"
        style={{ backgroundColor: primaryColor }}
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.1, 0.2, 0.1],
        }}
        transition={{ duration: 5, repeat: Infinity }}
      />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto"
        >
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-6"
            style={{ backgroundColor: `${primaryColor}20` }}
          >
            <Sparkles className="w-8 h-8" style={{ color: primaryColor }} />
          </motion.div>

          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Pronto para começar?
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Junte-se a milhares de usuários satisfeitos. Receba seu primeiro SMS em menos de 1 minuto!
          </p>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleClick}
            className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl text-white font-bold text-lg transition-all duration-300"
            style={{ 
              backgroundColor: primaryColor,
              boxShadow: `0 10px 40px ${primaryColor}40`
            }}
          >
            {user ? "Escolher Serviço" : "Criar Conta Grátis"}
            <ArrowRight className="w-5 h-5" />
          </motion.button>

          <p className="mt-6 text-sm text-muted-foreground">
            ✓ Sem mensalidade &nbsp; ✓ Pague apenas o que usar &nbsp; ✓ Suporte 24h
          </p>
        </motion.div>
      </div>
    </section>
  );
};
