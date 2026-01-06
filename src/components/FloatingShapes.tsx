import { motion } from "framer-motion";
import { memo } from "react";

const FloatingShapesComponent = () => {
  // Reduced from 5 to 3 shapes for better performance
  const shapes = [
    { id: 1, size: 120, left: "10%", top: "20%", duration: 25, delay: 0, rotate: 45 },
    { id: 2, size: 100, left: "70%", top: "60%", duration: 28, delay: 4, rotate: 90 },
    { id: 3, size: 90, left: "50%", top: "40%", duration: 26, delay: 3, rotate: 180 },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {shapes.map((shape) => (
        <motion.div
          key={shape.id}
          className="absolute opacity-10 will-change-transform gpu-accelerated"
          style={{
            left: shape.left,
            top: shape.top,
            width: shape.size,
            height: shape.size,
          }}
          animate={{
            y: [0, -40, 0],
            x: [0, 20, 0],
            rotate: [shape.rotate, shape.rotate + 360, shape.rotate],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: shape.duration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: shape.delay,
          }}
        >
          <div
            className="w-full h-full rounded-2xl backdrop-blur-sm"
            style={{
              background: `linear-gradient(135deg, hsl(var(--primary) / 0.2), hsl(var(--chart-2) / 0.15))`,
              border: "1px solid hsl(var(--primary) / 0.1)",
              filter: "blur(2px)",
            }}
          />
        </motion.div>
      ))}
    </div>
  );
};

export const FloatingShapes = memo(FloatingShapesComponent);
