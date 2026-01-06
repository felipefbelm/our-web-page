import { useResellerBotContext } from "@/hooks/useResellerBot";
import { motion } from "framer-motion";
import { MessageSquare, Mail, Video, Music, ShoppingBag, Gamepad2 } from "lucide-react";

const services = [
  { name: "WhatsApp", icon: MessageSquare, color: "#25D366" },
  { name: "Google", icon: Mail, color: "#EA4335" },
  { name: "Telegram", icon: MessageSquare, color: "#0088cc" },
  { name: "TikTok", icon: Video, color: "#ff0050" },
  { name: "Spotify", icon: Music, color: "#1DB954" },
  { name: "Amazon", icon: ShoppingBag, color: "#FF9900" },
  { name: "Discord", icon: Gamepad2, color: "#5865F2" },
];

export const ResellerServicesCarousel = () => {
  const { botConfig } = useResellerBotContext();
  const primaryColor = botConfig?.theme?.primary_color || "#10b981";

  return (
    <section className="py-16 overflow-hidden">
      <div className="container mx-auto px-4 mb-10">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-2xl md:text-3xl font-bold text-center"
        >
          Serviços <span style={{ color: primaryColor }}>Disponíveis</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-muted-foreground text-center mt-2"
        >
          Mais de 500 serviços para você escolher
        </motion.p>
      </div>

      {/* Infinite scroll carousel */}
      <div className="relative">
        <motion.div
          className="flex gap-6"
          animate={{
            x: [0, -1400],
          }}
          transition={{
            x: {
              repeat: Infinity,
              repeatType: "loop",
              duration: 30,
              ease: "linear",
            },
          }}
        >
          {/* Double the services for seamless loop */}
          {[...services, ...services, ...services].map((service, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.05, y: -5 }}
              className="flex-shrink-0 w-40 h-48 rounded-2xl backdrop-blur-xl border border-white/10 p-6 flex flex-col items-center justify-center gap-4 transition-all duration-300"
              style={{
                background: `linear-gradient(135deg, ${service.color}15, ${service.color}05)`,
              }}
            >
              <div 
                className="w-16 h-16 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${service.color}20` }}
              >
                <service.icon 
                  className="w-8 h-8" 
                  style={{ color: service.color }}
                />
              </div>
              <span className="font-semibold text-foreground">{service.name}</span>
              <div 
                className="px-3 py-1 rounded-full text-xs font-medium"
                style={{ 
                  backgroundColor: `${primaryColor}20`,
                  color: primaryColor
                }}
              >
                Disponível
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Gradient overlays */}
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent pointer-events-none" />
      </div>
    </section>
  );
};
