import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useResellerBotContext } from './useResellerBot';

interface UseResellerBalanceReturn {
  balance: number;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useResellerBalance = (): UseResellerBalanceReturn => {
  const { user } = useAuth();
  const { botConfig, isResellerBot } = useResellerBotContext();
  const [balance, setBalance] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBalance = useCallback(async () => {
    if (!user?.id || !isResellerBot || !botConfig?.bot_id) {
      setBalance(0);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('user_bot_balances')
        .select('balance')
        .eq('user_id', user.id)
        .eq('bot_id', botConfig.bot_id)
        .maybeSingle();

      if (fetchError) {
        console.error('Error fetching bot balance:', fetchError);
        setError('Erro ao buscar saldo');
        setBalance(0);
      } else {
        // If no record exists, balance is 0
        setBalance(data?.balance ?? 0);
      }
    } catch (err) {
      console.error('Error fetching bot balance:', err);
      setError('Erro ao buscar saldo');
      setBalance(0);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, isResellerBot, botConfig?.bot_id]);

  // Initial fetch
  useEffect(() => {
    fetchBalance();
  }, [fetchBalance]);

  // Subscribe to realtime changes
  useEffect(() => {
    if (!user?.id || !isResellerBot || !botConfig?.bot_id) return;

    const channel = supabase
      .channel(`bot_balance_${user.id}_${botConfig.bot_id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_bot_balances',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('Bot balance changed:', payload);
          // Only update if it's for this bot
          if ((payload.new as any)?.bot_id === botConfig.bot_id) {
            setBalance((payload.new as any)?.balance ?? 0);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, isResellerBot, botConfig?.bot_id]);

  return {
    balance,
    isLoading,
    error,
    refetch: fetchBalance,
  };
};
