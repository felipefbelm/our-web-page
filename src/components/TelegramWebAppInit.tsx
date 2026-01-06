import { useEffect } from 'react';
import { useTelegramWebApp } from '@/hooks/useTelegramWebApp';
import { useResellerBotContext } from '@/hooks/useResellerBot';
import { useTheme } from '@/contexts/ThemeProvider';

export const TelegramWebAppInit = () => {
  const { isInTelegram, webApp } = useTelegramWebApp();
  const { botConfig, isResellerBot } = useResellerBotContext();
  const { setResellerTheme } = useTheme();

  // Apply reseller theme when bot config is loaded
  useEffect(() => {
    if (isResellerBot && botConfig?.theme) {
      console.log('Applying reseller bot theme:', botConfig.theme);
      setResellerTheme(botConfig.theme);
    }
  }, [isResellerBot, botConfig, setResellerTheme]);

  useEffect(() => {
    if (isInTelegram && webApp) {
      // Notify Telegram that the app is ready first
      webApp.ready();
      
      // Expand to full height immediately
      webApp.expand();
      
      // Also try expanding after a small delay to ensure it works
      const expandTimeout = setTimeout(() => {
        webApp.expand();
      }, 100);
      
      // And again after DOM is fully loaded
      requestAnimationFrame(() => {
        webApp.expand();
      });
      
      // Hide back button on main pages
      webApp.BackButton.hide();
      
      console.log('Telegram WebApp initialized:', {
        colorScheme: webApp.colorScheme,
        hasCloudStorage: !!webApp.CloudStorage,
        isResellerBot,
        botUsername: botConfig?.bot_username
      });
      
      return () => clearTimeout(expandTimeout);
    }
  }, [isInTelegram, webApp, isResellerBot, botConfig]);

  return null;
};
