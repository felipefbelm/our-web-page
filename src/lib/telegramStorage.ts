// Custom storage adapter for Telegram Mini App
// Uses Telegram CloudStorage when available, falls back to localStorage

const isTelegramWebApp = () => {
  return typeof window !== 'undefined' && window.Telegram?.WebApp?.CloudStorage;
};

const telegramCloudStorage = {
  getItem: async (key: string): Promise<string | null> => {
    if (!isTelegramWebApp()) {
      return localStorage.getItem(key);
    }

    return new Promise((resolve) => {
      window.Telegram!.WebApp!.CloudStorage!.getItem(key, (error, value) => {
        if (error) {
          console.error('Telegram CloudStorage getItem error:', error);
          resolve(localStorage.getItem(key));
        } else {
          resolve(value || null);
        }
      });
    });
  },

  setItem: async (key: string, value: string): Promise<void> => {
    if (!isTelegramWebApp()) {
      localStorage.setItem(key, value);
      return;
    }

    return new Promise((resolve, reject) => {
      window.Telegram!.WebApp!.CloudStorage!.setItem(key, value, (error, success) => {
        if (error) {
          console.error('Telegram CloudStorage setItem error:', error);
          localStorage.setItem(key, value);
          resolve();
        } else {
          resolve();
        }
      });
    });
  },

  removeItem: async (key: string): Promise<void> => {
    if (!isTelegramWebApp()) {
      localStorage.removeItem(key);
      return;
    }

    return new Promise((resolve) => {
      window.Telegram!.WebApp!.CloudStorage!.removeItem(key, (error, success) => {
        if (error) {
          console.error('Telegram CloudStorage removeItem error:', error);
          localStorage.removeItem(key);
        }
        resolve();
      });
    });
  },
};

// Synchronous wrapper for Supabase compatibility
export const createTelegramStorage = () => {
  const cache = new Map<string, string>();
  let initialized = false;

  // Initialize cache from both localStorage and Telegram CloudStorage
  const initializeCache = async () => {
    if (initialized || typeof window === 'undefined') return;
    initialized = true;

    const keys = ['sb-ozkbpkobuihzfyxkqfup-auth-token'];
    
    try {
      // First, load from localStorage (sync)
      keys.forEach(key => {
        const value = localStorage.getItem(key);
        if (value) cache.set(key, value);
      });

      // Then, load from Telegram CloudStorage if available (async)
      if (isTelegramWebApp()) {
        console.log('Loading auth tokens from Telegram CloudStorage...');
        for (const key of keys) {
          try {
            const value = await telegramCloudStorage.getItem(key);
            if (value) {
              console.log('Found auth token in CloudStorage, syncing to cache');
              cache.set(key, value);
              // Sync to localStorage as well
              localStorage.setItem(key, value);
            }
          } catch (e) {
            console.error('Failed to load from CloudStorage:', e);
          }
        }
      }
    } catch (e) {
      console.error('Failed to initialize cache:', e);
    }
  };

  // Start initialization immediately
  initializeCache();

  return {
    getItem: (key: string) => {
      // Try cache first
      if (cache.has(key)) {
        return cache.get(key) || null;
      }
      // Then try localStorage (fallback)
      try {
        const value = localStorage.getItem(key);
        if (value) {
          cache.set(key, value);
          return value;
        }
      } catch (e) {
        console.error('localStorage getItem failed:', e);
      }
      return null;
    },
    setItem: (key: string, value: string) => {
      // Update cache immediately
      cache.set(key, value);
      
      // Update localStorage (sync)
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        console.error('localStorage setItem failed:', e);
      }

      // Update Telegram CloudStorage asynchronously if available
      if (isTelegramWebApp()) {
        telegramCloudStorage.setItem(key, value).catch(e => {
          console.error('CloudStorage setItem failed:', e);
        });
      }
    },
    removeItem: (key: string) => {
      // Remove from cache immediately
      cache.delete(key);
      
      // Remove from localStorage (sync)
      try {
        localStorage.removeItem(key);
      } catch (e) {
        console.error('localStorage removeItem failed:', e);
      }

      // Remove from Telegram CloudStorage asynchronously if available
      if (isTelegramWebApp()) {
        telegramCloudStorage.removeItem(key).catch(e => {
          console.error('CloudStorage removeItem failed:', e);
        });
      }
    },
  };
};
