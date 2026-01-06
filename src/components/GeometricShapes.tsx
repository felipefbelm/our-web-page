import { motion } from "framer-motion";
import { memo } from "react";

const GeometricShapesComponent = () => {
  const shapes = [
    { id: 1, type: "square", size: 120, left: "8%", top: "15%", rotation: 12 },
    { id: 2, type: "circle", size: 80, left: "85%", top: "20%", rotation: 0 },
    { id: 3, type: "triangle", size: 100, left: "75%", top: "65%", rotation: 45 },
    { id: 4, type: "square", size: 60, left: "15%", top: "75%", rotation: 25 },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {shapes.map((shape) => (
        <motion.div
          key={shape.id}
          className="absolute will-change-transform"
          style={{
            left: shape.left,
            top: shape.top,
            width: shape.size,
            height: shape.size,
          }}
          animate={{
            rotate: [shape.rotation, shape.rotation + 360],
            y: [0, -20, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {shape.type === "square" && (
            <div 
              className="w-full h-full border-4 border-primary"
              style={{ transform: `rotate(${shape.rotation}deg)` }}
            />
          )}
          {shape.type === "circle" && (
            <div 
              className="w-full h-full rounded-full border-4 border-accent"
            />
          )}
          {shape.type === "triangle" && (
            <div 
              className="w-full h-full"
              style={{
                clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)",
                border: "4px solid hsl(var(--secondary))",
              }}
            />
          )}
        </motion.div>
      ))}
    </div>
  );
};

export const GeometricShapes = memo(GeometricShapesComponent);
