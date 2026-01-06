import { forwardRef } from "react";
import { Smartphone, Check, Zap, Shield } from "lucide-react";
import { getCircleLogo } from "@/lib/circleLogos";

export type BannerFormat = "story" | "square" | "wide";
export type BannerTheme = "gradient" | "dark" | "neon" | "minimal" | "vibrant";

interface ResellerBannerProps {
  serviceName: string;
  serviceCode: string;
  price: number;
  resellerName: string;
  resellerLogo?: string | null;
  primaryColor?: string;
  bannerFormat: BannerFormat;
  theme: BannerTheme;
  tagline?: string;
}

export const ResellerBanner = forwardRef<HTMLDivElement, ResellerBannerProps>(
  ({ serviceName, serviceCode, price, resellerName, resellerLogo, primaryColor = "#10B981", bannerFormat, theme, tagline }, ref) => {
    
    const ServiceIcon = getCircleLogo(serviceCode);
    
    const formatDimensions: Record<BannerFormat, { width: number; height: number }> = {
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
        {/* Decorative elements */}
        {theme === "neon" && (
          <>
            <div className="absolute top-0 left-0 w-full h-1" style={{ background: `linear-gradient(90deg, transparent, ${primaryColor}, transparent)` }} />
            <div className="absolute bottom-0 left-0 w-full h-1" style={{ background: `linear-gradient(90deg, transparent, ${primaryColor}, transparent)` }} />
          </>
        )}
        
        {/* Top section with branding */}
        <div className="p-6 flex items-center gap-3">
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
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          {/* Service icon */}
          <div className="mb-6 relative">
            {ServiceIcon ? (
              <div className="w-28 h-28">
                <ServiceIcon className="w-full h-full" />
              </div>
            ) : (
              <div
                className="w-28 h-28 rounded-full flex items-center justify-center"
                style={{ background: themeStyles.accentBg }}
              >
                <Smartphone className={`w-14 h-14 ${themeStyles.textColor}`} />
              </div>
            )}
          </div>

          {/* Service name */}
          <h2 className={`text-3xl font-bold mb-2 ${themeStyles.textColor}`}>
            {serviceName}
          </h2>
          
          <p className={`text-lg mb-8 ${themeStyles.textColor}`} style={{ opacity: 0.8 }}>
            Verificação por SMS
          </p>

          {/* Price */}
          <div 
            className="rounded-2xl px-10 py-5 min-w-[200px]"
            style={{ 
              background: themeStyles.priceBg, 
              border: `1px solid ${themeStyles.borderColor}` 
            }}
          >
            <p className={`text-sm ${themeStyles.textColor} mb-1`} style={{ opacity: 0.7 }}>A partir de</p>
            <p className={`text-3xl font-bold ${themeStyles.textColor} whitespace-nowrap`}>
              R$ {price.toFixed(2).replace('.', ',')}
            </p>
          </div>
        </div>

        {/* Bottom section */}
        <div className="p-6">
          <div 
            className="rounded-xl p-4"
            style={{ 
              background: themeStyles.accentBg, 
              border: `1px solid ${themeStyles.borderColor}` 
            }}
          >
            <div className="flex items-center justify-center gap-6">
              <div className="flex items-center gap-2">
                <Zap className={`w-4 h-4 ${themeStyles.textColor}`} style={{ color: theme === "minimal" ? primaryColor : undefined }} />
                <span className={`text-sm ${themeStyles.textColor}`}>Instantâneo</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className={`w-4 h-4 ${themeStyles.textColor}`} style={{ color: theme === "minimal" ? primaryColor : undefined }} />
                <span className={`text-sm ${themeStyles.textColor}`}>Seguro</span>
              </div>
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

        {/* Header */}
        <div className="p-4 flex items-center gap-2 overflow-hidden">
          <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
            {resellerLogo ? (
              <img src={resellerLogo} alt={resellerName} className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
            ) : (
              <div 
                className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: themeStyles.accentBg }}
              >
                <Smartphone className={`w-3.5 h-3.5 ${themeStyles.textColor}`} />
              </div>
            )}
            <span className={`text-sm font-semibold ${themeStyles.textColor} truncate`}>{resellerName}</span>
          </div>
          <div 
            className="px-2.5 py-1 rounded-full flex-shrink-0"
            style={{ background: themeStyles.accentBg, border: `1px solid ${themeStyles.borderColor}` }}
          >
            <span className={`text-[10px] font-medium ${themeStyles.textColor} whitespace-nowrap`}>SMS Virtual</span>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 overflow-hidden">
          <div className="mb-3 relative flex-shrink-0">
            {ServiceIcon ? (
              <div className="w-20 h-20">
                <ServiceIcon className="w-full h-full" />
              </div>
            ) : (
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center"
                style={{ background: themeStyles.accentBg }}
              >
                <Smartphone className={`w-10 h-10 ${themeStyles.textColor}`} />
              </div>
            )}
          </div>

          <h2 className={`text-xl font-bold mb-4 ${themeStyles.textColor} text-center truncate max-w-full px-2`}>{serviceName}</h2>

          <div 
            className="px-6 py-3 rounded-2xl flex-shrink-0"
            style={{ 
              background: themeStyles.priceBg,
              border: theme === "neon" ? `1px solid ${primaryColor}` : undefined
            }}
          >
            <p className={`text-2xl font-bold ${theme === "minimal" ? "text-white" : themeStyles.textColor} whitespace-nowrap`}>
              R$ {price.toFixed(2).replace('.', ',')}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 flex-shrink-0">
          <div className="flex items-center justify-center gap-3">
            {[{ icon: Check, text: "Verificado" }, { icon: Zap, text: "Rápido" }, { icon: Shield, text: "Seguro" }].map((item, i) => (
              <div key={i} className="flex items-center gap-1">
                <item.icon className={`w-3.5 h-3.5`} style={{ color: theme === "minimal" ? primaryColor : themeStyles.textColor === "text-white" ? "#fff" : "#000" }} />
                <span className={`text-[11px] ${themeStyles.textColor}`}>{item.text}</span>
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

        {/* Left section */}
        <div className="flex-1 flex flex-col justify-center p-8">
          {/* Branding */}
          <div className="flex items-center gap-2 mb-6">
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
            <span className={`font-bold text-xl ${themeStyles.textColor}`}>{resellerName}</span>
          </div>

          {/* Service info */}
          <h2 className={`text-3xl font-bold mb-2 ${themeStyles.textColor}`}>{serviceName}</h2>
          <p className={`text-lg mb-6 ${themeStyles.textColor}`} style={{ opacity: 0.7 }}>Verificação por SMS</p>

          {/* Features */}
          <div className="flex items-center gap-4">
            {[{ icon: Zap, text: "Instantâneo" }, { icon: Shield, text: "Seguro" }].map((item, i) => (
              <div 
                key={i} 
                className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                style={{ background: themeStyles.accentBg, border: `1px solid ${themeStyles.borderColor}` }}
              >
                <item.icon className="w-4 h-4" style={{ color: theme === "minimal" ? primaryColor : "#fff" }} />
                <span className={`text-sm ${themeStyles.textColor}`}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right section */}
        <div className="w-[240px] flex flex-col items-center justify-center relative">
          <div className="relative z-10 flex flex-col items-center">
            {ServiceIcon ? (
              <div className="w-20 h-20">
                <ServiceIcon className="w-full h-full" />
              </div>
            ) : (
              <div 
                className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
                style={{ background: themeStyles.accentBg }}
              >
                <Smartphone className={`w-10 h-10 ${themeStyles.textColor}`} />
              </div>
            )}
            
            <div 
              className="mt-4 px-6 py-3 rounded-xl"
              style={{ 
                background: themeStyles.priceBg,
                border: theme === "neon" ? `1px solid ${primaryColor}` : undefined
              }}
            >
              <p className={`text-xs mb-0.5 ${theme === "minimal" ? "text-white" : themeStyles.textColor}`} style={{ opacity: 0.7 }}>A partir de</p>
              <p className={`text-2xl font-bold ${theme === "minimal" ? "text-white" : themeStyles.textColor}`}>
                R$ {price.toFixed(2).replace('.', ',')}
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

ResellerBanner.displayName = "ResellerBanner";
