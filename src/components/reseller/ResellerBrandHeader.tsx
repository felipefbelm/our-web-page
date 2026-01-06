import { useResellerBotContext } from '@/hooks/useResellerBot';
import { Smartphone } from 'lucide-react';
import { motion } from 'framer-motion';

export const ResellerBrandHeader = () => {
  const { botConfig } = useResellerBotContext();

  // Use brand_name from theme, fallback to bot_name
  const brandName = botConfig?.theme?.brand_name || botConfig?.bot_name || 'SMS Fácil';
  const logoUrl = botConfig?.theme?.logo_url;

  return (
    <motion.header 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="sticky top-0 z-50 relative bg-gradient-to-b from-black via-black/95 to-black/90 backdrop-blur-xl border-b border-white/[0.08]"
    >
      <div className="px-4 py-3.5 relative flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          className="flex items-center gap-2.5"
        >
          {logoUrl ? (
            <motion.img 
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              src={logoUrl} 
              alt={brandName} 
              className="h-7 w-7 rounded-lg object-cover"
            />
          ) : (
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center"
            >
              <Smartphone className="h-4 w-4 text-white/80" />
            </motion.div>
          )}
          <h1 className="text-lg font-semibold text-white tracking-tight">
            {brandName}
          </h1>
        </motion.div>
      </div>
      {/* Blue glow effect */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-[1px]">
        <motion.div 
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 0.6 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="h-full w-full"
          style={{ 
            transformOrigin: 'center',
            background: 'linear-gradient(90deg, transparent, hsl(var(--primary)), transparent)',
          }}
        />
      </div>
    </motion.header>
  );
};
