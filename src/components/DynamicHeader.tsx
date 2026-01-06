import { Header } from "@/components/Header";
import { useResellerBotContext } from "@/hooks/useResellerBot";

export const DynamicHeader = () => {
  const { isResellerBot, isLoading, botUsername } = useResellerBotContext();

  // Hide completely for reseller context (detected or loading)
  // The ResellerAppLayout/ResellerLandingPage controls its own header
  if (isResellerBot || botUsername) {
    return null;
  }

  // Show nothing while loading to prevent flash (non-reseller context)
  if (isLoading) {
    return (
      <header className="h-16 bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-full flex items-center">
          <div className="h-8 w-32 bg-muted animate-pulse rounded" />
        </div>
      </header>
    );
  }

  // Default to main header
  return <Header />;
};
