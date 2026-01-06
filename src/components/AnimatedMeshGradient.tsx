import { memo } from "react";

const AnimatedMeshGradientComponent = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Main animated gradient layers - using CSS animations for better TBT */}
      <div
        className="absolute inset-0 opacity-70 animate-mesh-gradient-1"
        style={{
          background: `
            radial-gradient(at 0% 0%, hsl(var(--primary) / 0.4) 0px, transparent 50%),
            radial-gradient(at 100% 0%, hsl(var(--chart-2) / 0.3) 0px, transparent 50%),
            radial-gradient(at 100% 100%, hsl(var(--chart-3) / 0.4) 0px, transparent 50%),
            radial-gradient(at 0% 100%, hsl(var(--chart-1) / 0.3) 0px, transparent 50%)
          `,
        }}
      />

      {/* Second layer with different timing */}
      <div
        className="absolute inset-0 opacity-50 animate-mesh-gradient-2"
        style={{
          background: `
            radial-gradient(at 50% 50%, hsl(var(--accent) / 0.3) 0px, transparent 60%)
          `,
        }}
      />

      {/* Single floating gradient */}
      <div
        className="absolute top-1/3 left-1/3 w-96 h-96 rounded-full opacity-35 blur-2xl animate-mesh-gradient-3"
        style={{
          background: `radial-gradient(circle, hsl(var(--primary) / 0.35), transparent 70%)`,
        }}
      />

      {/* Overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/5 to-background/20" />
    </div>
  );
};

export const AnimatedMeshGradient = memo(AnimatedMeshGradientComponent);
