import { useEffect, useState, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { Hero } from "@/components/Hero";
import { ResellerLandingPage } from "@/components/reseller/ResellerLandingPage";
import { TelegramWebAppInit } from "@/components/TelegramWebAppInit";
import { useAuth } from "@/contexts/AuthContext";
import { useResellerBotContext } from "@/hooks/useResellerBot";
import { useCachedPublicData } from "@/hooks/useCachedPublicData";

// Minimal dark loading screen for reseller context
const ResellerLoadingScreen = () => (
  <div className="min-h-screen bg-black flex items-center justify-center">
    <div className="animate-spin rounded-full h-8 w-8 border-2 border-white/20 border-t-white"></div>
  </div>
);

// Lazy load components that are below the fold
const Stats = lazy(() => import("@/components/Stats").then(module => ({ default: module.Stats })));
const HowItWorks = lazy(() => import("@/components/HowItWorks").then(module => ({ default: module.HowItWorks })));
const ServiceLogos = lazy(() => import("@/components/ServiceLogos").then(module => ({ default: module.ServiceLogos })));
const Testimonials = lazy(() => import("@/components/Testimonials").then(module => ({ default: module.Testimonials })));
const Footer = lazy(() => import("@/components/Footer").then(module => ({ default: module.Footer })));
const WelcomeTermsModal = lazy(() => import("@/components/WelcomeTermsModal").then(module => ({ default: module.WelcomeTermsModal })));

const Index = () => {
  const [showTermsModal, setShowTermsModal] = useState(false);
  const { user, profile, emailConfirmed, refreshProfile } = useAuth();
  const { isResellerBot, isLoading, botUsername, error } = useResellerBotContext();
  const navigate = useNavigate();
  
  // Prefetch e cache de dados públicos
  useCachedPublicData();

  useEffect(() => {
    // Show terms modal if user is authenticated, email confirmed, but terms not accepted
    if (user && emailConfirmed && profile && !profile.accepted_terms) {
      setShowTermsModal(true);
    }
  }, [user, emailConfirmed, profile]);

  const handleTermsAccepted = async () => {
    setShowTermsModal(false);
    await refreshProfile();
    // Don't navigate for reseller - stay in current context
    if (!isResellerBot) {
      navigate("/services");
    }
  };

  // Show loading screen while determining if this is a reseller context
  // This prevents flash of Chip Fácil Bot content before reseller site loads
  // Only show loading if: botUsername exists, not yet loaded as reseller, no error, and either loading or just started
  if (botUsername && !isResellerBot && !error && isLoading) {
    return <ResellerLoadingScreen />;
  }

  // Completely different layout for reseller white-label sites
  if (isResellerBot) {
    return (
      <>
        <ResellerLandingPage />
        {showTermsModal && user && (
          <Suspense fallback={null}>
            <WelcomeTermsModal
              open={showTermsModal}
              userId={user.id}
              onAccept={handleTermsAccepted}
            />
          </Suspense>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <TelegramWebAppInit />
      <main>
        <Hero />
        <Suspense fallback={<div className="h-32 animate-pulse bg-muted/10" />}>
          <Stats />
        </Suspense>
        <Suspense fallback={<div className="h-48 animate-pulse bg-muted/10" />}>
          <HowItWorks />
        </Suspense>
        <Suspense fallback={<div className="h-16 animate-pulse bg-muted/10" />}>
          <ServiceLogos />
        </Suspense>
        <Suspense fallback={<div className="h-64 animate-pulse bg-muted/10" />}>
          <Testimonials />
        </Suspense>
      </main>
      <Suspense fallback={<div className="h-64 animate-pulse bg-muted/10" />}>
        <Footer />
      </Suspense>
      
      {showTermsModal && user && (
        <Suspense fallback={null}>
          <WelcomeTermsModal
            open={showTermsModal}
            userId={user.id}
            onAccept={handleTermsAccepted}
          />
        </Suspense>
      )}
    </div>
  );
};

export default Index;
