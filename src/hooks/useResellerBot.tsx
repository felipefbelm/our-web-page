import { useEffect, useState } from 'react';
import { useTelegramWebApp } from './useTelegramWebApp';

interface ResellerTheme {
  primary_color: string;
  welcome_message?: string;
  bot_description?: string;
  logo_url?: string;
  brand_name?: string;
  tagline?: string;
  show_powered_by?: boolean;
  support_username?: string;
  social_links?: {
    instagram?: string;
    whatsapp?: string;
  };
}

interface ResellerBotConfig {
  bot_id: string;
  bot_username: string;
  bot_name: string;
  reseller_margin: number;
  theme: ResellerTheme | null;
  global_margin: number;
}

interface UseResellerBotReturn {
  isResellerBot: boolean;
  botConfig: ResellerBotConfig | null;
  botUsername: string | null;
  isLoading: boolean;
  error: string | null;
}

export const useResellerBot = (): UseResellerBotReturn => {
  const { isInTelegram, initData } = useTelegramWebApp();
  const [botConfig, setBotConfig] = useState<ResellerBotConfig | null>(null);
  const [botUsername, setBotUsername] = useState<string | null>(() => {
    // Check sessionStorage on initial render
    return sessionStorage.getItem('reseller_bot_username');
  });
  // Start loading if we have a stored botUsername - prevents flash of main site
  const [isLoading, setIsLoading] = useState(() => {
    return !!sessionStorage.getItem('reseller_bot_username');
  });
  const [error, setError] = useState<string | null>(null);
  const [hasChecked, setHasChecked] = useState(false);

  useEffect(() => {
    const extractBotUsername = (): string | null => {
      // 1. Check current URL path for /r/:username pattern
      const pathMatch = window.location.pathname.match(/^\/r\/([^\/]+)/);
      if (pathMatch) {
        const pathBot = pathMatch[1];
        console.log('Found reseller bot in URL path:', pathBot);
        sessionStorage.setItem('reseller_bot_username', pathBot);
        return pathBot;
      }

      // 2. Try to get from URL search params (web access ?bot=username)
      const urlParams = new URLSearchParams(window.location.search);
      const urlBot = urlParams.get('bot');
      if (urlBot) {
        console.log('Found reseller bot in URL params:', urlBot);
        sessionStorage.setItem('reseller_bot_username', urlBot);
        return urlBot;
      }

      // 3. Try to get from hash params (Telegram may use hash)
      const hashParams = new URLSearchParams(window.location.hash.replace('#', ''));
      const hashBot = hashParams.get('tgWebAppStartParam');
      if (hashBot) {
        console.log('Found reseller bot in hash params:', hashBot);
        sessionStorage.setItem('reseller_bot_username', hashBot);
        return hashBot;
      }

      // 4. Try to get directly from Telegram WebApp initDataUnsafe
      const tg = window.Telegram?.WebApp;
      if (tg?.initDataUnsafe?.start_param) {
        console.log('Found reseller bot in Telegram initDataUnsafe:', tg.initDataUnsafe.start_param);
        sessionStorage.setItem('reseller_bot_username', tg.initDataUnsafe.start_param);
        return tg.initDataUnsafe.start_param;
      }

      // 5. Try to parse from initData string (Telegram WebApp)
      if (initData) {
        try {
          const params = new URLSearchParams(initData);
          const startParam = params.get('start_param');
          if (startParam) {
            console.log('Found reseller bot in initData:', startParam);
            sessionStorage.setItem('reseller_bot_username', startParam);
            return startParam;
          }
        } catch (e) {
          console.warn('Failed to parse initData:', e);
        }
      }

      // 6. CRITICAL: If we're in Telegram but no start_param found, clear stored bot
      // This prevents showing reseller data when accessing from main bot
      // Check both isInTelegram flag AND direct window.Telegram check for reliability
      const isInTelegramContext = isInTelegram || (window.Telegram?.WebApp?.initData && window.Telegram.WebApp.initData.length > 0);
      
      if (isInTelegramContext) {
        const storedBot = sessionStorage.getItem('reseller_bot_username');
        if (storedBot) {
          console.log('In Telegram without start_param, clearing stored bot:', storedBot);
          sessionStorage.removeItem('reseller_bot_username');
        }
        return null;
      }

      // 7. Only use sessionStorage for web access (not Telegram)
      const storedBot = sessionStorage.getItem('reseller_bot_username');
      if (storedBot) {
        console.log('Found reseller bot in sessionStorage (web):', storedBot);
        return storedBot;
      }

      return null;
    };
    const fetchBotConfig = async (username: string) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-bot-config`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            },
            body: JSON.stringify({ bot_username: username }),
          }
        );

        if (!response.ok) {
          if (response.status === 404) {
            // Bot not found or not approved - not an error, just not a reseller bot
            console.log(`Bot ${username} not found or not approved`);
            setBotConfig(null);
            return;
          }
          throw new Error('Failed to fetch bot config');
        }

        const config = await response.json();
        console.log('Reseller bot config loaded:', config);
        setBotConfig(config);
      } catch (err) {
        console.error('Error fetching bot config:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    };

    // Skip if already checked and have a result
    if (hasChecked && botConfig) return;

    const username = extractBotUsername();
    
    if (username && username !== botUsername) {
      console.log('Detected reseller bot username:', username);
      setBotUsername(username);
      fetchBotConfig(username);
    } else if (username && !botConfig && !isLoading) {
      console.log('Re-fetching config for:', username);
      fetchBotConfig(username);
    }
    
    setHasChecked(true);
  }, [initData, isInTelegram, botUsername, botConfig, isLoading, hasChecked]);

  // Also check on storage changes (when ResellerLanding sets the username)
  useEffect(() => {
    const checkStorage = () => {
      const stored = sessionStorage.getItem('reseller_bot_username');
      if (stored && stored !== botUsername && !botConfig) {
        console.log('Storage changed, found bot:', stored);
        setBotUsername(stored);
        setHasChecked(false); // Trigger re-check
      }
    };

    // Check immediately and also set up interval for a short time
    checkStorage();
    const interval = setInterval(checkStorage, 500);
    
    // Clean up after 3 seconds
    const timeout = setTimeout(() => clearInterval(interval), 3000);
    
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [botUsername, botConfig]);

  return {
    isResellerBot: !!botConfig,
    botConfig,
    botUsername,
    isLoading,
    error,
  };
};

// Context for sharing reseller bot info across the app
import { createContext, useContext, ReactNode } from 'react';

const ResellerBotContext = createContext<UseResellerBotReturn>({
  isResellerBot: false,
  botConfig: null,
  botUsername: null,
  isLoading: false,
  error: null,
});

export const ResellerBotProvider = ({ children }: { children: ReactNode }) => {
  const resellerBot = useResellerBot();

  return (
    <ResellerBotContext.Provider value={resellerBot}>
      {children}
    </ResellerBotContext.Provider>
  );
};

export const useResellerBotContext = () => useContext(ResellerBotContext);
