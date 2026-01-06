import { Smartphone, Zap, Shield } from "lucide-react";

// Ultra-light mobile hero - no heavy hooks, pure CSS animations
// User/auth state passed as props to avoid importing useAuth
interface MobileHeroProps {
  isLoggedIn?: boolean;
}

export const MobileHero = ({ isLoggedIn }: MobileHeroProps) => {
  // Detect PWA/Telegram via CSS media query and simple checks (no hooks)
  const isStandalone = typeof window !== 'undefined' && (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
  );
  const isInTelegram = typeof window !== 'undefined' && !!window.Telegram?.WebApp?.initData;

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden py-20 px-4">
      {/* Simple CSS gradient background */}
      <div className="absolute inset-0 pointer-events-none animate-spotlight-pulse" 
        style={{
          background: `radial-gradient(circle at 50% 30%, hsl(var(--primary) / 0.15) 0%, transparent 50%)`,
        }}
      />

      <div className="container mx-auto max-w-7xl relative z-10">
        <div className="text-left animate-hero-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            <span className="inline-block bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient-text">
              Receba SMS
            </span>
            <br />
            <span className="text-foreground relative">
              de Qualquer Serviço
              <span className="absolute -bottom-2 left-0 h-1 bg-gradient-to-r from-primary to-accent animate-underline-expand" />
            </span>
          </h1>

          <p className="text-xl text-muted-foreground mb-8 max-w-xl animate-hero-fade-in-delay-1">
            Ative contas em WhatsApp, Telegram, Instagram e centenas de outros serviços com números virtuais de diversos países.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 animate-hero-fade-in-delay-2">
            {!isLoggedIn && !isInTelegram && (
              <a 
                href="/auth"
                className="inline-flex items-center justify-center w-full sm:w-auto text-lg px-8 py-4 bg-primary text-primary-foreground rounded-lg font-medium shadow-glow hover:shadow-glow/70 transition-all hover-scale-button"
              >
                <Zap className="mr-2 h-5 w-5" />
                Começar Agora
              </a>
            )}
            {isLoggedIn && (
              <a 
                href="/services"
                className="inline-flex items-center justify-center w-full sm:w-auto text-lg px-8 py-4 bg-primary text-primary-foreground rounded-lg font-medium shadow-glow hover:shadow-glow/70 transition-all hover-scale-button"
              >
                <Smartphone className="mr-2 h-5 w-5" />
                Ver Serviços
              </a>
            )}
            {!isStandalone && !isInTelegram && (
              <a href="/install" className="flex flex-col items-center gap-2">
                <span className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3 border border-primary/20 hover:border-primary/40 rounded-lg font-medium transition-colors hover-scale-button">
                  Instalar App
                </span>
                <span className="text-xs font-semibold bg-gradient-to-r from-accent via-primary to-accent bg-clip-text text-transparent animate-discount-pulse">
                  ⚡ 20% de desconto
                </span>
              </a>
            )}
          </div>

          {/* Features - CSS only */}
          <div className="grid grid-cols-3 gap-4 mt-12 animate-hero-fade-in-delay-3">
            <div className="glass-card p-4 rounded-xl transition-all cursor-pointer hover-feature-card">
              <div className="mb-3 inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20">
                <Smartphone className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-sm font-semibold mb-1 text-foreground">Múltiplos Serviços</h3>
              <p className="text-xs text-muted-foreground">160 serviços disponíveis</p>
            </div>
            <div className="glass-card p-4 rounded-xl transition-all cursor-pointer hover-feature-card">
              <div className="mb-3 inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-sm font-semibold mb-1 text-foreground">Rápido</h3>
              <p className="text-xs text-muted-foreground">SMS em segundos</p>
            </div>
            <div className="glass-card p-4 rounded-xl transition-all cursor-pointer hover-feature-card">
              <div className="mb-3 inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-sm font-semibold mb-1 text-foreground">Seguro</h3>
              <p className="text-xs text-muted-foreground">100% privado e anônimo</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
