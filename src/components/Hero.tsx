import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/contexts/AuthContext";
import { MobileHero } from "./MobileHero";
import { DesktopHero } from "./DesktopHero";

export const Hero = () => {
  const isMobile = useIsMobile();
  const { user } = useAuth();

  // Mobile: ultra-light component with zero framer-motion
  // Desktop: full animations and visual effects
  if (isMobile) {
    return <MobileHero isLoggedIn={!!user} />;
  }

  return <DesktopHero />;
};
