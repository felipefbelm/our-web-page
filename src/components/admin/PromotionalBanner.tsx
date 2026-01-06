import { forwardRef } from "react";
import { Smartphone, MessageSquare, Check, Zap, Shield, Sparkles, Clock, Globe, Star, Flame, Gift, Crown, Rocket, BadgeCheck, Timer, PhoneCall, LockKeyhole, CreditCard } from "lucide-react";
import WhatsAppCircle from "@/components/icons/circle-logos/WhatsAppCircle";
import TelegramCircle from "@/components/icons/circle-logos/TelegramCircle";
import GoogleCircle from "@/components/icons/circle-logos/GoogleCircle";
import FacebookCircle from "@/components/icons/circle-logos/FacebookCircle";
import InstagramCircle from "@/components/icons/circle-logos/InstagramCircle";
import UberCircle from "@/components/icons/circle-logos/UberCircle";

export type PromoBannerFormat = "story" | "square" | "wide";
export type PromoBannerTheme = "gradient" | "dark" | "neon" | "minimal" | "vibrant";
export type PromoBannerTemplate = 
  | "receba-sms" 
  | "ative-whatsapp" 
  | "numeros-virtuais" 
  | "verificacao" 
  | "multi-servicos"
  | "sms-instantaneo"
  | "24-horas"
  | "melhor-preco"
  | "telegram-oficial"
  | "google-verificado"
  | "sem-complicacao"
  | "promocao-especial"
  | "pix-instantaneo"
  | "privacidade-total"
  | "uber-99-apps";

interface PromotionalBannerProps {
  template: PromoBannerTemplate;
  resellerName: string;
  resellerLogo?: string | null;
  primaryColor?: string;
  bannerFormat: PromoBannerFormat;
  theme: PromoBannerTheme;
  tagline?: string;
  customTitle?: string;
  customSubtitle?: string;
}

type TemplateIcon = "sms" | "whatsapp" | "multi" | "telegram" | "google" | "clock" | "star" | "gift" | "pix" | "lock" | "apps";

const templates: Record<PromoBannerTemplate, { title: string; subtitle: string; icon: TemplateIcon; features?: string[] }> = {
  "receba-sms": { 
    title: "Receba SMS", 
    subtitle: "De qualquer serviço", 
    icon: "sms",
    features: ["Instantâneo", "Seguro"]
  },
  "ative-whatsapp": { 
    title: "Ative seu WhatsApp", 
    subtitle: "Número virtual instantâneo", 
    icon: "whatsapp",
    features: ["Rápido", "Fácil"]
  },
  "numeros-virtuais": { 
    title: "Números Virtuais", 
    subtitle: "Premium e Seguros", 
    icon: "multi",
    features: ["Premium", "Garantido"]
  },
  "verificacao": { 
    title: "Verificação SMS", 
    subtitle: "Rápido e Seguro", 
    icon: "sms",
    features: ["Verificado", "Confiável"]
  },
  "multi-servicos": { 
    title: "+160 Serviços", 
    subtitle: "WhatsApp, Google, Telegram...", 
    icon: "multi",
    features: ["Completo", "Atualizado"]
  },
  "sms-instantaneo": {
    title: "SMS Instantâneo",
    subtitle: "Receba em segundos!",
    icon: "clock",
    features: ["< 30s", "Garantido"]
  },
  "24-horas": {
    title: "Disponível 24h",
    subtitle: "Atendimento automático",
    icon: "clock",
    features: ["24/7", "Automático"]
  },
  "melhor-preco": {
    title: "Melhor Preço",
    subtitle: "Garantia de menor valor",
    icon: "star",
    features: ["Econômico", "Garantido"]
  },
  "telegram-oficial": {
    title: "Ative Telegram",
    subtitle: "Número virtual exclusivo",
    icon: "telegram",
    features: ["Exclusivo", "Seguro"]
  },
  "google-verificado": {
    title: "Conta Google",
    subtitle: "Verificação garantida",
    icon: "google",
    features: ["Verificado", "100%"]
  },
  "sem-complicacao": {
    title: "Sem Complicação",
    subtitle: "Simples e direto",
    icon: "sms",
    features: ["Fácil", "Rápido"]
  },
  "promocao-especial": {
    title: "Promoção Especial",
    subtitle: "Ofertas imperdíveis",
    icon: "gift",
    features: ["Desconto", "Limitado"]
  },
  "pix-instantaneo": {
    title: "Pague com PIX",
    subtitle: "Liberação instantânea",
    icon: "pix",
    features: ["PIX", "Automático"]
  },
  "privacidade-total": {
    title: "Privacidade Total",
    subtitle: "Seu número, sua escolha",
    icon: "lock",
    features: ["Privado", "Anônimo"]
  },
  "uber-99-apps": {
    title: "Apps de Transporte",
    subtitle: "Uber, 99, DiDi...",
    icon: "apps",
    features: ["Apps", "Verificado"]
  },
};

export const PromotionalBanner = forwardRef<HTMLDivElement, PromotionalBannerProps>(
  ({ template, resellerName, resellerLogo, primaryColor = "#10B981", bannerFormat, theme, tagline, customTitle, customSubtitle }, ref) => {
    
    const templateData = templates[template];
    const title = customTitle || templateData.title;
    const subtitle = customSubtitle || templateData.subtitle;
    const features = templateData.features || ["Instantâneo", "Seguro"];
    
    const formatDimensions: Record<PromoBannerFormat, { width: number; height: number }> = {
      story: { width: 360, height: 640 },
      square: { width: 400, height: 400 },
      wide: { width: 600, height: 315 },
    };

    const getThemeStyles = () => {
      switch (theme) {
        case "gradient":
          return {
            background: `linear-gradient(135deg, ${primaryColor}, #0f172a)`,
            textColor: "text-white",
            accentBg: "rgba(255,255,255,0.15)",
            priceBg: "rgba(0,50,50,0.6)",
            borderColor: "rgba(255,255,255,0.2)",
          };
        case "dark":
          return {
            background: "linear-gradient(135deg, #0f0f0f, #1a1a2e, #0f0f0f)",
            textColor: "text-white",
            accentBg: "rgba(255,255,255,0.1)",
            priceBg: "rgba(16,185,129,0.25)",
            borderColor: "rgba(255,255,255,0.1)",
          };
        case "neon":
          return {
            background: "#0a0a0a",
            textColor: "text-white",
            accentBg: "rgba(6,182,212,0.2)",
            priceBg: "rgba(6,182,212,0.15)",
            borderColor: primaryColor,
            glow: `0 0 60px ${primaryColor}66`,
          };
        case "minimal":
          return {
            background: "#ffffff",
            textColor: "text-gray-900",
            accentBg: "#f3f4f6",
            priceBg: primaryColor,
            borderColor: "#e5e7eb",
          };
        case "vibrant":
          return {
            background: `linear-gradient(135deg, #ff006e, #8338ec, #3a86ff)`,
            textColor: "text-white",
            accentBg: "rgba(255,255,255,0.2)",
            priceBg: "rgba(255,255,255,0.2)",
            borderColor: "rgba(255,255,255,0.3)",
          };
        default:
          return {
            background: "#000",
            textColor: "text-white",
            accentBg: "rgba(255,255,255,0.1)",
            priceBg: "rgba(255,255,255,0.1)",
            borderColor: "rgba(255,255,255,0.1)",
          };
      }
    };

    const themeStyles = getThemeStyles();

    const renderMainIcon = (size: "sm" | "md" | "lg" = "lg") => {
      const sizeClasses = {
        sm: "w-12 h-12",
        md: "w-20 h-20",
        lg: "w-28 h-28"
      };
      const iconSizeClasses = {
        sm: "w-6 h-6",
        md: "w-10 h-10",
        lg: "w-14 h-14"
      };
      const multiSizeClasses = {
        sm: "w-10 h-10",
        md: "w-16 h-16",
        lg: "w-20 h-20"
      };

      switch (templateData.icon) {
        case "whatsapp":
          return <WhatsAppCircle className={sizeClasses[size]} />;
        case "telegram":
          return <TelegramCircle className={sizeClasses[size]} />;
        case "google":
          return <GoogleCircle className={sizeClasses[size]} />;
        case "multi":
          return (
            <div className="flex items-center justify-center gap-1">
              <WhatsAppCircle className={multiSizeClasses[size]} />
              <GoogleCircle className={multiSizeClasses[size]} />
              <TelegramCircle className={multiSizeClasses[size]} />
            </div>
          );
        case "apps":
          return (
            <div className="flex items-center justify-center gap-1">
              <UberCircle className={multiSizeClasses[size]} />
              <FacebookCircle className={multiSizeClasses[size]} />
              <InstagramCircle className={multiSizeClasses[size]} />
            </div>
          );
        case "clock":
          return (
            <div 
              className={`${sizeClasses[size]} rounded-full flex items-center justify-center`}
              style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}88)` }}
            >
              <Timer className={`${iconSizeClasses[size]} text-white`} />
            </div>
          );
        case "star":
          return (
            <div 
              className={`${sizeClasses[size]} rounded-full flex items-center justify-center`}
              style={{ background: `linear-gradient(135deg, #f59e0b, #eab308)` }}
            >
              <Crown className={`${iconSizeClasses[size]} text-white`} />
            </div>
          );
        case "gift":
          return (
            <div 
              className={`${sizeClasses[size]} rounded-full flex items-center justify-center`}
              style={{ background: `linear-gradient(135deg, #ec4899, #f43f5e)` }}
            >
              <Gift className={`${iconSizeClasses[size]} text-white`} />
            </div>
          );
        case "pix":
          return (
            <div 
              className={`${sizeClasses[size]} rounded-full flex items-center justify-center`}
              style={{ background: `linear-gradient(135deg, #00bcd4, #009688)` }}
            >
              <CreditCard className={`${iconSizeClasses[size]} text-white`} />
            </div>
          );
        case "lock":
          return (
            <div 
              className={`${sizeClasses[size]} rounded-full flex items-center justify-center`}
              style={{ background: `linear-gradient(135deg, #6366f1, #8b5cf6)` }}
            >
              <LockKeyhole className={`${iconSizeClasses[size]} text-white`} />
            </div>
          );
        default:
          return (
            <div 
              className={`${sizeClasses[size]} rounded-full flex items-center justify-center`}
              style={{ background: themeStyles.accentBg }}
            >
              <MessageSquare className={`${iconSizeClasses[size]} ${themeStyles.textColor}`} />
            </div>
          );
      }
    };

    const getFeatureIcon = (index: number) => {
      const icons = [Zap, Shield, Check, Star, Rocket, BadgeCheck];
      const Icon = icons[index % icons.length];
      return <Icon className="w-4 h-4" style={{ color: theme === "minimal" ? primaryColor : "#fff" }} />;
    };

    const renderStoryFormat = () => (
      <div 
        ref={ref}
        className="relative overflow-hidden flex flex-col"
        style={{
          width: formatDimensions.story.width,
          height: formatDimensions.story.height,
          background: themeStyles.background,
          boxShadow: themeStyles.glow,
        }}
      >
        {theme === "neon" && (
          <>
            <div className="absolute top-0 left-0 w-full h-1" style={{ background: `linear-gradient(90deg, transparent, ${primaryColor}, transparent)` }} />
            <div className="absolute bottom-0 left-0 w-full h-1" style={{ background: `linear-gradient(90deg, transparent, ${primaryColor}, transparent)` }} />
          </>
        )}

        {/* Decorative elements */}
        {theme === "vibrant" && (
          <>
            <div className="absolute top-20 -left-20 w-40 h-40 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute bottom-40 -right-20 w-60 h-60 rounded-full bg-white/10 blur-3xl" />
          </>
        )}
        
        {/* Top section with branding */}
        <div className="p-6 flex items-center gap-3 relative z-10">
          {resellerLogo ? (
            <img src={resellerLogo} alt={resellerName} className="w-12 h-12 rounded-full object-cover" />
          ) : (
            <div 
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ background: themeStyles.accentBg }}
            >
              <Smartphone className={`w-6 h-6 ${themeStyles.textColor}`} />
            </div>
          )}
          <div>
            <p className={`font-bold text-lg ${themeStyles.textColor}`}>{resellerName}</p>
            <p className={`text-sm ${themeStyles.textColor}`} style={{ opacity: 0.7 }}>Números Virtuais</p>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center relative z-10">
          {/* Icon */}
          <div className="mb-6 relative">
            {renderMainIcon("lg")}
            {templateData.icon === "gift" && (
              <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center animate-bounce">
                <Sparkles className="w-4 h-4 text-yellow-900" />
              </div>
            )}
          </div>

          {/* Title */}
          <h2 className={`text-4xl font-bold mb-3 ${themeStyles.textColor}`}>
            {title}
          </h2>
          
          <p className={`text-xl mb-8 ${themeStyles.textColor}`} style={{ opacity: 0.8 }}>
            {subtitle}
          </p>

          {/* CTA */}
          <div 
            className="rounded-2xl px-8 py-4 transform hover:scale-105 transition-transform"
            style={{ 
              background: theme === "minimal" ? primaryColor : themeStyles.priceBg, 
              border: `1px solid ${themeStyles.borderColor}` 
            }}
          >
            <p className={`text-xl font-bold ${theme === "minimal" ? "text-white" : themeStyles.textColor}`}>
              Acesse agora!
            </p>
          </div>
        </div>

        {/* Bottom section */}
        <div className="p-6 relative z-10">
          <div 
            className="rounded-xl p-4"
            style={{ 
              background: themeStyles.accentBg, 
              border: `1px solid ${themeStyles.borderColor}` 
            }}
          >
            <div className="flex items-center justify-center gap-6">
              {features.map((feature, i) => (
                <div key={i} className="flex items-center gap-2">
                  {getFeatureIcon(i)}
                  <span className={`text-sm ${themeStyles.textColor}`}>{feature}</span>
                </div>
              ))}
            </div>
          </div>
          {tagline && (
            <p className={`text-center mt-3 text-sm ${themeStyles.textColor}`} style={{ opacity: 0.6 }}>{tagline}</p>
          )}
        </div>
      </div>
    );

    const renderSquareFormat = () => (
      <div 
        ref={ref}
        className="relative overflow-hidden flex flex-col"
        style={{
          width: formatDimensions.square.width,
          height: formatDimensions.square.height,
          background: themeStyles.background,
          boxShadow: themeStyles.glow,
        }}
      >
        {theme === "neon" && (
          <div className="absolute inset-0 border-2 rounded-none" style={{ borderColor: primaryColor, opacity: 0.3 }} />
        )}

        {/* Decorative elements */}
        {theme === "vibrant" && (
          <div className="absolute -bottom-20 -right-20 w-60 h-60 rounded-full bg-white/10 blur-3xl" />
        )}

        {/* Header */}
        <div className="p-5 flex items-center justify-between relative z-10 gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {resellerLogo ? (
              <img src={resellerLogo} alt={resellerName} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
            ) : (
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: themeStyles.accentBg }}
              >
                <Smartphone className={`w-4 h-4 ${themeStyles.textColor}`} />
              </div>
            )}
            <span className={`font-semibold ${themeStyles.textColor} truncate`}>{resellerName}</span>
          </div>
          <div 
            className="px-3 py-1 rounded-full flex-shrink-0"
            style={{ background: themeStyles.accentBg, border: `1px solid ${themeStyles.borderColor}` }}
          >
            <span className={`text-xs font-medium ${themeStyles.textColor} whitespace-nowrap`}>SMS Virtual</span>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10">
          <div className="mb-4 relative">
            {renderMainIcon("md")}
          </div>

          <h2 className={`text-3xl font-bold mb-2 text-center ${themeStyles.textColor}`}>{title}</h2>
          <p className={`text-lg mb-6 text-center ${themeStyles.textColor}`} style={{ opacity: 0.8 }}>{subtitle}</p>

          <div 
            className="px-8 py-3 rounded-2xl"
            style={{ 
              background: theme === "minimal" ? primaryColor : themeStyles.priceBg,
              border: theme === "neon" ? `1px solid ${primaryColor}` : undefined
            }}
          >
            <p className={`text-lg font-bold ${theme === "minimal" ? "text-white" : themeStyles.textColor}`}>
              Acesse agora!
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 relative z-10">
          <div className="flex items-center justify-center gap-4">
            {features.map((feature, i) => (
              <div key={i} className="flex items-center gap-1">
                {getFeatureIcon(i)}
                <span className={`text-xs ${themeStyles.textColor}`}>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );

    const renderWideFormat = () => (
      <div 
        ref={ref}
        className="relative overflow-hidden flex"
        style={{
          width: formatDimensions.wide.width,
          height: formatDimensions.wide.height,
          background: themeStyles.background,
          boxShadow: themeStyles.glow,
        }}
      >
        {theme === "neon" && (
          <>
            <div className="absolute top-0 left-0 w-full h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${primaryColor}, transparent)` }} />
            <div className="absolute bottom-0 left-0 w-full h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${primaryColor}, transparent)` }} />
          </>
        )}

        {/* Decorative elements */}
        {theme === "vibrant" && (
          <div className="absolute -bottom-20 right-20 w-60 h-60 rounded-full bg-white/10 blur-3xl" />
        )}

        {/* Left section */}
        <div className="flex-1 flex flex-col justify-center p-8 relative z-10">
          {/* Branding */}
          <div className="flex items-center gap-2 mb-4">
            {resellerLogo ? (
              <img src={resellerLogo} alt={resellerName} className="w-10 h-10 rounded-full object-cover" />
            ) : (
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: themeStyles.accentBg }}
              >
                <Smartphone className={`w-5 h-5 ${themeStyles.textColor}`} />
              </div>
            )}
            <span className={`font-bold text-lg ${themeStyles.textColor}`}>{resellerName}</span>
          </div>

          {/* Title */}
          <h2 className={`text-4xl font-bold mb-2 ${themeStyles.textColor}`}>{title}</h2>
          <p className={`text-xl mb-6 ${themeStyles.textColor}`} style={{ opacity: 0.7 }}>{subtitle}</p>

          {/* Features */}
          <div className="flex items-center gap-4">
            {features.map((feature, i) => (
              <div 
                key={i} 
                className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                style={{ background: themeStyles.accentBg, border: `1px solid ${themeStyles.borderColor}` }}
              >
                {getFeatureIcon(i)}
                <span className={`text-sm ${themeStyles.textColor}`}>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right section */}
        <div className="w-[260px] flex flex-col items-center justify-center relative z-10">
          <div className="relative z-10 flex flex-col items-center">
            <div className="mb-4">
              {renderMainIcon("md")}
            </div>
            
            <div 
              className="px-6 py-3 rounded-xl"
              style={{ 
                background: theme === "minimal" ? primaryColor : themeStyles.priceBg,
                border: theme === "neon" ? `1px solid ${primaryColor}` : undefined
              }}
            >
              <p className={`text-lg font-bold ${theme === "minimal" ? "text-white" : themeStyles.textColor}`}>
                Acesse agora!
              </p>
            </div>
          </div>
        </div>
      </div>
    );

    switch (bannerFormat) {
      case "story":
        return renderStoryFormat();
      case "square":
        return renderSquareFormat();
      case "wide":
        return renderWideFormat();
      default:
        return renderSquareFormat();
    }
  }
);

PromotionalBanner.displayName = "PromotionalBanner";
