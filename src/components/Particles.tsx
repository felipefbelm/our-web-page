import { memo } from "react";

// Pre-generate particle data for CSS animations
const particles = [
  { x: 8, y: 12, size: 4, delay: 0, duration: 12 },
  { x: 92, y: 8, size: 3, delay: 0.5, duration: 15 },
  { x: 23, y: 78, size: 5, delay: 1, duration: 18 },
  { x: 67, y: 34, size: 3, delay: 1.5, duration: 14 },
  { x: 45, y: 56, size: 4, delay: 2, duration: 16 },
  { x: 78, y: 89, size: 2, delay: 2.5, duration: 13 },
  { x: 34, y: 23, size: 5, delay: 3, duration: 17 },
  { x: 56, y: 67, size: 3, delay: 3.5, duration: 15 },
  { x: 12, y: 45, size: 4, delay: 4, duration: 19 },
  { x: 89, y: 56, size: 2, delay: 4.5, duration: 12 },
  { x: 45, y: 12, size: 3, delay: 0.8, duration: 14 },
  { x: 67, y: 78, size: 4, delay: 1.8, duration: 16 },
];

const ParticlesComponent = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-primary/20 animate-particle-float"
          style={{
            width: particle.size,
            height: particle.size,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${particle.duration}s`,
          }}
        />
      ))}
    </div>
  );
};

export const Particles = memo(ParticlesComponent);
