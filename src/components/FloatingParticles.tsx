import { memo } from "react";

// Pre-generate particle positions for CSS animation
const particles = [
  { x: 15, y: 20, size: 3, delay: 0, duration: 18 },
  { x: 85, y: 15, size: 4, delay: 1, duration: 20 },
  { x: 45, y: 80, size: 2, delay: 2, duration: 15 },
  { x: 70, y: 45, size: 5, delay: 0.5, duration: 22 },
  { x: 25, y: 60, size: 3, delay: 1.5, duration: 17 },
  { x: 90, y: 75, size: 4, delay: 2.5, duration: 19 },
  { x: 10, y: 85, size: 2, delay: 3, duration: 16 },
  { x: 55, y: 25, size: 3, delay: 0.8, duration: 21 },
  { x: 35, y: 55, size: 4, delay: 1.8, duration: 18 },
  { x: 80, y: 35, size: 2, delay: 2.8, duration: 20 },
  { x: 5, y: 40, size: 3, delay: 0.3, duration: 17 },
  { x: 60, y: 70, size: 5, delay: 1.3, duration: 19 },
  { x: 40, y: 10, size: 2, delay: 2.3, duration: 16 },
  { x: 95, y: 55, size: 4, delay: 3.3, duration: 22 },
  { x: 20, y: 90, size: 3, delay: 0.6, duration: 18 },
  { x: 75, y: 5, size: 2, delay: 1.6, duration: 15 },
  { x: 50, y: 50, size: 4, delay: 2.6, duration: 20 },
  { x: 30, y: 30, size: 3, delay: 3.6, duration: 17 },
  { x: 65, y: 95, size: 5, delay: 0.9, duration: 21 },
  { x: 12, y: 65, size: 2, delay: 1.9, duration: 19 },
];

const FloatingParticlesComponent = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle, i) => (
        <div
          key={i}
          className="absolute rounded-full animate-floating-particle"
          style={{
            width: particle.size,
            height: particle.size,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            background: `radial-gradient(circle, hsl(var(--primary) / 0.6), hsl(var(--accent) / 0.3))`,
            filter: "blur(1px)",
            animationDelay: `${particle.delay}s`,
            animationDuration: `${particle.duration}s`,
          }}
        />
      ))}
    </div>
  );
};

export const FloatingParticles = memo(FloatingParticlesComponent);
