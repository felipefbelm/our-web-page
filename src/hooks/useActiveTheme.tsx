import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ThemeColors {
  bg_color: string;
  text_color: string;
  button_color: string;
  button_text_color: string;
  secondary_bg_color: string;
  colorScheme: 'light' | 'dark';
}

interface ActiveTheme {
  id: string;
  theme_name: string;
  theme_data: ThemeColors;
  is_active: boolean;
}

export const useActiveTheme = () => {
  const [activeTheme, setActiveTheme] = useState<ActiveTheme | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchActiveTheme = async () => {
    try {
      // Try authenticated request first
      const { data, error } = await supabase
        .from('app_theme')
        .select('*')
        .eq('is_active', true)
        .maybeSingle();

      if (!error && data) {
        setActiveTheme(data as unknown as ActiveTheme);
        setIsLoading(false);
        return;
      }

      // Fallback to public edge function with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      try {
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/public-theme`,
          {
            headers: {
              'Content-Type': 'application/json',
            },
            signal: controller.signal,
          }
        );

        clearTimeout(timeoutId);

        if (response.ok) {
          const themeData = await response.json();
          setActiveTheme(themeData);
        } else {
          console.warn('Theme endpoint returned non-OK status');
        }
      } catch (fetchError) {
        clearTimeout(timeoutId);
        console.warn('Theme fetch failed, using defaults:', fetchError);
      }
    } catch (error) {
      console.warn('Error fetching active theme, using defaults:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveTheme();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('theme-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'app_theme',
        },
        () => {
          fetchActiveTheme();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { activeTheme, isLoading, refresh: fetchActiveTheme };
};
