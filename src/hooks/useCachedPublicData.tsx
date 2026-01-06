import { useQuery } from '@tanstack/react-query';

const SUPABASE_URL = 'https://ozkbpkobuihzfyxkqfup.supabase.co';
const THEME_CACHE_KEY = 'cf_theme_cache';
const SETTINGS_CACHE_KEY = 'cf_settings_cache';
const CACHE_TTL = 1000 * 60 * 30; // 30 minutes

// Get cached data from localStorage
function getLocalCache<T>(key: string): T | null {
  try {
    const cached = localStorage.getItem(key);
    if (!cached) return null;
    const { data, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp > CACHE_TTL) {
      localStorage.removeItem(key);
      return null;
    }
    return data as T;
  } catch {
    return null;
  }
}

// Save data to localStorage
function setLocalCache(key: string, data: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify({ data, timestamp: Date.now() }));
  } catch {
    // localStorage might be full or disabled
  }
}

export function useCachedPublicData() {
  // Cache do tema ativo with localStorage fallback
  const themeQuery = useQuery({
    queryKey: ['public-theme'],
    queryFn: async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/public-theme`);
      if (!response.ok) throw new Error('Failed to fetch theme');
      const data = await response.json();
      setLocalCache(THEME_CACHE_KEY, data);
      return data;
    },
    initialData: () => getLocalCache(THEME_CACHE_KEY),
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 60,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  // Cache das configurações financeiras with localStorage fallback
  const settingsQuery = useQuery({
    queryKey: ['public-settings'],
    queryFn: async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/public-settings`);
      if (!response.ok) throw new Error('Failed to fetch settings');
      const data = await response.json();
      setLocalCache(SETTINGS_CACHE_KEY, data);
      return data;
    },
    initialData: () => getLocalCache(SETTINGS_CACHE_KEY),
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 60,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  return {
    theme: themeQuery.data,
    settings: settingsQuery.data,
    isLoading: themeQuery.isLoading || settingsQuery.isLoading,
  };
}
