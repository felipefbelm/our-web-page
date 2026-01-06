import { Button } from "@/components/ui/button";
import { Smartphone, Zap, Shield } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTelegramWebApp } from "@/hooks/useTelegramWebApp";
import { Link } from "react-router-dom";
import { useRef, useState, useEffect, lazy, Suspense } from "react";

// Lazy load heavy visual components
const AnimatedMeshGradient = lazy(() => import("./AnimatedMeshGradient").then(m => ({ default: m.AnimatedMeshGradient })));
const FloatingParticles = lazy(() => import("./FloatingParticles").then(m => ({ default: m.FloatingParticles })));
const Particles = lazy(() => import("./Particles").then(m => ({ default: m.Particles })));
const PhoneMockup = lazy(() => import("./PhoneMockup").then(m => ({ default: m.PhoneMockup })));

const features = [
  {
    icon: Smartphone,
    title: "Múltiplos Serviços",
    description: "160 serviços disponíveis",
  },
  {
    icon: Zap,
    title: "Rápido",
    description: "SMS em segundos",
  },
  {
    icon: Shield,
    title: "Seguro",
    description: "100% privado e anônimo",
  },
];

export const DesktopHero = () => {
  const { user } = useAuth();
  const { isInTelegram } = useTelegramWebApp();
  const [isPWA, setIsPWA] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches 
                      || (window.navigator as any).standalone === true
                      || document.referrer.includes('android-app://');
    setIsPWA(isStandalone);
  }, []);

  return (
    <section ref={containerRef} className="relative min-h-screen flex items-center justify-center overflow-hidden py-20 px-4">
      {/* Animated Background Layers - Lazy loaded */}
      <Suspense fallback={null}>
        <AnimatedMeshGradient />
        <FloatingParticles />
        <Particles />
      </Suspense>

      {/* Spotlight effect - CSS animation */}
      <div
        className="absolute inset-0 pointer-events-none animate-spotlight-pulse"
        style={{
          background: `radial-gradient(circle at 50% 30%, hsl(var(--primary) / 0.15) 0%, transparent 50%)`,
        }}
      />

      <div className="container mx-auto max-w-7xl relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="text-left animate-hero-slide-in-left">
            <div className="animate-hero-fade-in">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
                <span 
                  className="inline-block bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient-text"
                >
                  Receba SMS
                </span>
                <br />
                <span className="text-foreground relative">
                  de Qualquer Serviço
                  <span className="absolute -bottom-2 left-0 h-1 bg-gradient-to-r from-primary to-accent animate-underline-expand" />
                </span>
              </h1>

              <p className="text-xl text-muted-foreground mb-8 max-w-xl">
                Ative contas em WhatsApp, Telegram, Instagram e centenas de outros serviços com números virtuais de diversos países.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 animate-hero-fade-in-delay-1">
                {!user && !isInTelegram && (
                  <Link to="/auth">
                    <Button size="lg" className="w-full sm:w-auto text-lg px-8 py-6 shadow-glow hover:shadow-glow/70 transition-all hover-scale-button relative overflow-hidden group">
                      <span className="absolute inset-0 bg-gradient-to-r from-accent/20 to-primary/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                      <span className="relative flex items-center">
                        <Zap className="mr-2 h-5 w-5" />
                        Começar Agora
                      </span>
                    </Button>
                  </Link>
                )}
                {user && (
                  <Link to="/services">
                    <Button size="lg" className="w-full sm:w-auto text-lg px-8 py-6 shadow-glow hover:shadow-glow/70 transition-all hover-scale-button">
                      <Smartphone className="mr-2 h-5 w-5" />
                      Ver Serviços
                    </Button>
                  </Link>
                )}
                {!isPWA && !isInTelegram && (
                  <Link to="/install" className="flex flex-col items-center gap-2">
                    <Button size="default" variant="outline" className="w-full sm:w-auto px-6 py-3 border-primary/20 hover:border-primary/40 hover-scale-button">
                      Instalar App
                    </Button>
                    <span className="text-xs font-semibold bg-gradient-to-r from-accent via-primary to-accent bg-clip-text text-transparent animate-discount-pulse">
                      ⚡ 20% de desconto
                    </span>
                  </Link>
                )}
              </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-6 mt-12 animate-hero-fade-in-delay-2">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="glass-card p-4 rounded-xl transition-all cursor-pointer hover-feature-card relative overflow-hidden group"
                  style={{ animationDelay: `${0.5 + index * 0.1}s` }}
                >
                  {/* Hover gradient effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="relative z-10">
                    <div className="mb-3 inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 group-hover:from-primary/30 group-hover:to-accent/30 transition-all">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-sm font-semibold mb-1 text-foreground">
                      {feature.title}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right - Phone Mockup */}
          <div className="hidden lg:block animate-hero-slide-in-right">
            <Suspense fallback={null}>
              <PhoneMockup />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
};
