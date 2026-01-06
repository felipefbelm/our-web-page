import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Globe } from "lucide-react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { RippleButton } from "@/components/RippleButton";
import { cn } from "@/lib/utils";
import { useState, useRef, useEffect, useMemo, memo } from "react";
import { getCircleLogo } from "@/lib/circleLogos";

interface ServiceCardProps {
  service: {
    service_code: string;
    service_name: string;
    category?: string;
    price?: number;
    client_price?: number;
    available_count: number;
  };
  isFavorite: boolean;
  onToggleFavorite: (code: string) => void;
  onSelect: () => void;
}

export const ServiceCard = memo(({ service, isFavorite, onToggleFavorite, onSelect }: ServiceCardProps) => {
  const priceToShow = service.client_price ?? service.price ?? 0;
  const [isHovered, setIsHovered] = useState(false);
  
  // Get the real circle logo if available
  const CircleLogo = useMemo(() => {
    return getCircleLogo(service.service_code);
  }, [service.service_code]);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);
  
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);
  
  const rectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null);

  useEffect(() => {
    const updateRect = () => {
      const element = document.querySelector(`[data-service-card="${service.service_code}"]`) as HTMLElement;
      if (element) {
        const rect = element.getBoundingClientRect();
        rectRef.current = {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        };
      }
    };
    updateRect();
    window.addEventListener('resize', updateRect, { passive: true });
    return () => window.removeEventListener('resize', updateRect);
  }, [service.service_code]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isHovered || !rectRef.current) return;
    
    const { left, top, width, height } = rectRef.current;
    const mouseX = e.clientX - left;
    const mouseY = e.clientY - top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    
    x.set(xPct);
    y.set(yPct);
  };
  
  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };
  
  return (
    <motion.div
      data-service-card={service.service_code}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      transition={{ duration: 0.3 }}
      className="h-full perspective-1000"
    >
      <Card 
        className={cn(
          "h-full relative overflow-hidden transition-all duration-500",
          "bg-gradient-to-br from-card via-card to-card/80",
          "border border-border/50 hover:border-primary/60",
          "shadow-lg hover:shadow-2xl hover:shadow-primary/25",
          "backdrop-blur-xl"
        )} 
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Animated background gradient */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5"
          animate={{ 
            opacity: isHovered ? 1 : 0,
            scale: isHovered ? 1.1 : 1
          }}
          transition={{ duration: 0.4 }}
        />
        
        {/* Shimmer effect on hover */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12"
          initial={{ x: "-100%" }}
          animate={{ x: isHovered ? "200%" : "-100%" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        />
        
        {/* Top accent line */}
        <motion.div 
          className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary/80 to-primary"
          animate={{ 
            scaleX: isHovered ? 1 : 0,
            opacity: isHovered ? 1 : 0
          }}
          transition={{ duration: 0.3 }}
          style={{ originX: 0 }}
        />
        
        {/* Favorite button */}
        <motion.div
          animate={{ scale: isFavorite ? [1, 1.2, 1] : 1 }}
          transition={{ duration: 0.3 }}
          className="absolute top-3 right-3 z-10"
        >
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "h-7 w-7 rounded-full transition-all duration-300",
              "bg-background/60 backdrop-blur-md border border-border/50",
              "hover:bg-red-500/20 hover:border-red-500/50",
              isFavorite && "bg-red-500/20 border-red-500/50"
            )}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(service.service_code);
            }}
          >
            <motion.div
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
            >
              <Heart
                className={cn(
                  "h-3.5 w-3.5 transition-all duration-300",
                  isFavorite 
                    ? "fill-red-500 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]" 
                    : "text-muted-foreground"
                )}
              />
            </motion.div>
          </Button>
        </motion.div>
        
        <div className="relative p-4 flex flex-col h-full" style={{ transform: "translateZ(20px)" }}>
          {/* Icon and Title Section */}
          <div className="flex items-start gap-3 mb-4">
            <motion.div 
              className={cn(
                "flex-shrink-0 w-12 h-12 rounded-xl overflow-hidden",
                !CircleLogo && "bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20",
                "flex items-center justify-center",
                "shadow-md shadow-black/10"
              )}
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ duration: 0.3, type: "spring" }}
            >
              {CircleLogo ? (
                <CircleLogo className="w-12 h-12" />
              ) : (
                <Globe className="w-6 h-6 text-muted-foreground" />
              )}
            </motion.div>
            <div className="flex-1 min-w-0 pt-1">
              <h3 className="text-sm font-semibold text-foreground line-clamp-2 leading-tight">
                {service.service_name}
              </h3>
            </div>
          </div>
          
          {/* Price Section */}
          <div className="mt-auto space-y-3">
            <motion.div 
              className="flex items-baseline gap-1"
              animate={{ scale: isHovered ? 1.02 : 1 }}
              transition={{ duration: 0.2 }}
            >
              <span className="text-xs text-muted-foreground font-medium">R$</span>
              <span className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text">
                {priceToShow > 0 ? priceToShow.toFixed(2) : '—'}
              </span>
            </motion.div>
            
            {/* CTA Button */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <RippleButton 
                className={cn(
                  "w-full h-10 rounded-lg font-semibold text-sm",
                  "bg-gradient-to-r from-primary to-primary/90",
                  "text-primary-foreground",
                  "shadow-md shadow-primary/20",
                  "hover:shadow-lg hover:shadow-primary/30",
                  "transition-all duration-300",
                  "border-0"
                )}
                onClick={onSelect}
              >
                Escolher
              </RippleButton>
            </motion.div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
});
