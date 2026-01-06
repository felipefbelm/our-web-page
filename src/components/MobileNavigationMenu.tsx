import { useAuth } from "@/contexts/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { NavLink } from "@/components/NavLink";
import { Smartphone, CreditCard, HelpCircle, Store } from "lucide-react";
import { useResellerBotContext } from "@/hooks/useResellerBot";

export const MobileNavigationMenu = () => {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const { isResellerBot, botUsername } = useResellerBotContext();

  // Hide in reseller context
  if (isResellerBot || botUsername) {
    return null;
  }

  // Don't render if not mobile or user not logged in
  if (!isMobile || !user) {
    return null;
  }

  return (
    <nav className="mobile-nav-menu fixed left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-b border-border/50 pointer-events-auto top-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-center gap-1 py-2 overflow-x-auto scrollbar-hide">
          <NavLink
            to="/services"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors whitespace-nowrap flex-shrink-0"
            activeClassName="text-primary bg-primary/10"
          >
            <Smartphone className="h-4 w-4" />
            Serviços
          </NavLink>
          <NavLink
            to="/recharge"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors whitespace-nowrap flex-shrink-0"
            activeClassName="text-primary bg-primary/10"
          >
            <CreditCard className="h-4 w-4" />
            Recarga
          </NavLink>
          <NavLink
            to="/vender"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors whitespace-nowrap flex-shrink-0"
            activeClassName="text-primary bg-primary/10"
          >
            <Store className="h-4 w-4" />
            Vender
          </NavLink>
          <NavLink
            to="/support"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors whitespace-nowrap flex-shrink-0"
            activeClassName="text-primary bg-primary/10"
          >
            <HelpCircle className="h-4 w-4" />
            Ajuda
          </NavLink>
        </div>
      </div>
    </nav>
  );
};
