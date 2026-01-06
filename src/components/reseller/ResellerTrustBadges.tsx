import { useResellerBotContext } from "@/hooks/useResellerBot";
import { motion } from "framer-motion";
import { Shield, Zap, Headphones } from "lucide-react";

const badges = [
  {
    icon: Shield,
    title: "Pagamento Seguro",
    description: "PIX instantâneo e protegido",
  },
  {
    icon: Zap,
    title: "SMS Instantâneo",
    description: "Receba em segundos",
  },
  {
    icon: Headphones,
    title: "Suporte 24h",
    description: "Estamos sempre disponíveis",
  },
];

export const ResellerTrustBadges = () => {
  const { botConfig } = useResellerBotContext();
  const primaryColor = botConfig?.theme?.primary_color || "#10b981";

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {badges.map((badge, index) => (
            <motion.div
              key={badge.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="relative p-6 rounded-2xl backdrop-blur-xl border border-white/10 text-center group"
              style={{
                background: `linear-gradient(135deg, ${primaryColor}08, transparent)`,
              }}
            >
              {/* Glow effect on hover */}
              <div 
                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                  boxShadow: `0 0 40px ${primaryColor}20`,
                }}
              />
              
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4"
                style={{ 
                  backgroundColor: `${primaryColor}20`,
                }}
              >
                <badge.icon 
                  className="w-8 h-8"
                  style={{ color: primaryColor }}
                />
              </motion.div>
              
              <h3 className="text-lg font-bold text-foreground mb-2">
                {badge.title}
              </h3>
              <p className="text-muted-foreground text-sm">
                {badge.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
