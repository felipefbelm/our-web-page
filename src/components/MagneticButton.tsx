import { motion, useMotionValue, useSpring } from "framer-motion";
import { ReactNode, useRef, useEffect } from "react";
import { useThrottledCallback } from "@/hooks/useThrottledCallback";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  strength?: number;
}

export const MagneticButton = ({ 
  children, 
  className = "", 
  onClick,
  strength = 0.3 
}: MagneticButtonProps) => {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 15, stiffness: 150 };
  const xSpring = useSpring(x, springConfig);
  const ySpring = useSpring(y, springConfig);

  const rectRef = useRef<{ centerX: number; centerY: number } | null>(null);

  useEffect(() => {
    const updateRect = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        rectRef.current = {
          centerX: rect.left + rect.width / 2,
          centerY: rect.top + rect.height / 2,
        };
      }
    };
    updateRect();
    window.addEventListener('resize', updateRect, { passive: true });
    return () => window.removeEventListener('resize', updateRect);
  }, []);

  const handleMouseMoveRaw = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!rectRef.current) return;

    const { centerX, centerY } = rectRef.current;
    const distanceX = e.clientX - centerX;
    const distanceY = e.clientY - centerY;

    x.set(distanceX * strength);
    y.set(distanceY * strength);
  };

  const handleMouseMove = useThrottledCallback(handleMouseMoveRaw, 16);

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      style={{ x: xSpring, y: ySpring }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`${className} will-change-transform gpu-accelerated`}
    >
      {children}
    </motion.button>
  );
};
