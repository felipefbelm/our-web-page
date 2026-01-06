import { motion } from "framer-motion";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GlowButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  glowColor?: string;
  disabled?: boolean;
}

export const GlowButton = ({ 
  children, 
  className = "",
  onClick,
  glowColor = "hsl(var(--primary))",
  disabled = false
}: GlowButtonProps) => {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "relative inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2",
        className
      )}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Glow effect */}
      <motion.div
        className="absolute inset-0 rounded-md -z-10"
        style={{
          background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`,
          filter: "blur(20px)",
        }}
        initial={{ opacity: 0 }}
        whileHover={{ 
          opacity: 0.6,
          scale: 1.5,
          transition: { duration: 0.3 }
        }}
      />
      
      {/* Shimmer effect */}
      <motion.div
        className="absolute inset-0 rounded-md overflow-hidden"
        initial={{ x: "-100%" }}
        whileHover={{
          x: "100%",
          transition: { duration: 0.6, ease: "linear" }
        }}
      >
        <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12" />
      </motion.div>
      
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
};
