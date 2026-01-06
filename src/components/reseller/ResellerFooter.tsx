import { useResellerBotContext } from "@/hooks/useResellerBot";
import { Link } from "react-router-dom";
import { Smartphone } from "lucide-react";

export const ResellerFooter = () => {
  const { botConfig } = useResellerBotContext();
  const theme = botConfig?.theme;
  const primaryColor = theme?.primary_color || "#10b981";
  const brandName = theme?.brand_name || botConfig?.bot_name || "SMS Fácil";
  const logoUrl = theme?.logo_url;

  return (
    <footer className="py-12 border-t border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center text-center">
          {/* Brand */}
          <div className="flex items-center gap-3 mb-6">
            {logoUrl ? (
              <img 
                src={logoUrl} 
                alt={brandName}
                className="w-10 h-10 object-contain rounded-lg"
              />
            ) : (
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${primaryColor}20` }}
              >
                <Smartphone className="w-5 h-5" style={{ color: primaryColor }} />
              </div>
            )}
            <span className="text-xl font-bold" style={{ color: primaryColor }}>
              {brandName}
            </span>
          </div>

          {/* Links */}
          <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground mb-8">
            <Link to="/support" className="hover:text-foreground transition-colors">
              Suporte
            </Link>
            <Link to="/faq" className="hover:text-foreground transition-colors">
              FAQ
            </Link>
          </div>

          {/* Copyright */}
          <p className="text-xs text-muted-foreground/50">
            © {new Date().getFullYear()} {brandName}. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};
