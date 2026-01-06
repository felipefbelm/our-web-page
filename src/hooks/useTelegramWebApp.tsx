import { useEffect, useState } from 'react';

declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        initData: string;
        initDataUnsafe: {
          user?: {
            id: number;
            first_name: string;
            last_name?: string;
            username?: string;
            language_code?: string;
            photo_url?: string;
          };
          query_id?: string;
          auth_date?: number;
          hash?: string;
          start_param?: string; // Bot username passed from reseller bot
        };
        ready: () => void;
        expand: () => void;
        close: () => void;
        BackButton: {
          show: () => void;
          hide: () => void;
          onClick: (callback: () => void) => void;
          offClick: (callback: () => void) => void;
        };
        MainButton: {
          text: string;
          color: string;
          textColor: string;
          isVisible: boolean;
          isActive: boolean;
          isProgressVisible: boolean;
          setText: (text: string) => void;
          show: () => void;
          hide: () => void;
          enable: () => void;
          disable: () => void;
          showProgress: (leaveActive?: boolean) => void;
          hideProgress: () => void;
          onClick: (callback: () => void) => void;
          offClick: (callback: () => void) => void;
        };
        HapticFeedback: {
          impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
          notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
          selectionChanged: () => void;
        };
        themeParams: {
          bg_color?: string;
          text_color?: string;
          hint_color?: string;
          link_color?: string;
          button_color?: string;
          button_text_color?: string;
          secondary_bg_color?: string;
        };
        colorScheme: 'light' | 'dark';
        openLink: (url: string) => void;
        openTelegramLink: (url: string) => void;
        shareUrl: (url: string, text?: string) => void;
        CloudStorage?: {
          setItem: (key: string, value: string, callback?: (error: string | null, success: boolean) => void) => void;
          getItem: (key: string, callback: (error: string | null, value: string) => void) => void;
          getItems: (keys: string[], callback: (error: string | null, values: Record<string, string>) => void) => void;
          removeItem: (key: string, callback?: (error: string | null, success: boolean) => void) => void;
          removeItems: (keys: string[], callback?: (error: string | null, success: boolean) => void) => void;
          getKeys: (callback: (error: string | null, keys: string[]) => void) => void;
        };
      };
    };
  }
}

export const useTelegramWebApp = () => {
  const [isInTelegram, setIsInTelegram] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [initData, setInitData] = useState<string>('');

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    
    // Only set isInTelegram if we have actual initData (meaning we're in the Mini App)
    if (tg && tg.initData) {
      setIsInTelegram(true);
      setInitData(tg.initData);
      setUser(tg.initDataUnsafe.user);
      
      // Initialize Telegram WebApp
      tg.ready();
      tg.expand();
      
      // Apply theme colors from active theme in database
      // Note: ThemeProvider already applies the theme, but we ensure it here for MiniApp
      const root = document.documentElement;
      
      // The ThemeProvider will handle applying the active theme colors
      // We just ensure dark mode is set for Telegram
      root.classList.remove('light', 'dark');
      root.classList.add('dark');
    }
  }, []);

  return {
    isInTelegram,
    user,
    initData,
    webApp: window.Telegram?.WebApp,
  };
};
