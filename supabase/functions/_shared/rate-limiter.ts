import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

export interface RateLimitResult {
  allowed: boolean;
  resetIn?: number;
  reason?: string;
}

export interface RateLimits {
  perHour: number;
  perDay: number;
}

/**
 * Check if the user has exceeded rate limits.
 * IMPORTANT: This function only CHECKS the limits, it does NOT record the action.
 * Use recordRateLimitAction() to record successful actions AFTER they complete.
 */
export async function checkRateLimit(
  supabase: SupabaseClient,
  userId: string,
  ipAddress: string,
  actionType: string,
  limits: RateLimits
): Promise<RateLimitResult> {
  try {
    console.log(`[RateLimiter] Checking rate limit for user ${userId}, action: ${actionType}`);
    
    const now = new Date();
    const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Verificar limite por hora (usuário)
    console.log(`[RateLimiter] Checking hourly limit for user...`);
    const { count: hourCountUser, error: hourError } = await supabase
      .from('rate_limits')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('action_type', actionType)
      .gte('window_start', hourAgo.toISOString());

    if (hourError) {
      console.error('[RateLimiter] Error checking hourly user limit:', hourError);
      throw hourError;
    }

    console.log(`[RateLimiter] User hourly count: ${hourCountUser} / ${limits.perHour}`);

    if ((hourCountUser ?? 0) >= limits.perHour) {
      console.log(`[RateLimiter] Hourly limit exceeded for user`);
      return { 
        allowed: false, 
        resetIn: 3600,
        reason: `Limite de ${limits.perHour} ${actionType}s por hora atingido`
      };
    }

    // Verificar limite por dia (usuário)
    console.log(`[RateLimiter] Checking daily limit for user...`);
    const { count: dayCountUser, error: dayError } = await supabase
      .from('rate_limits')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('action_type', actionType)
      .gte('window_start', dayAgo.toISOString());

    if (dayError) {
      console.error('[RateLimiter] Error checking daily user limit:', dayError);
      throw dayError;
    }

    console.log(`[RateLimiter] User daily count: ${dayCountUser} / ${limits.perDay}`);

    if ((dayCountUser ?? 0) >= limits.perDay) {
      console.log(`[RateLimiter] Daily limit exceeded for user`);
      return { 
        allowed: false, 
        resetIn: 86400,
        reason: `Limite de ${limits.perDay} ${actionType}s por dia atingido`
      };
    }

    // Verificar também por IP (proteção contra múltiplas contas)
    console.log(`[RateLimiter] Checking IP limit...`);
    const { count: hourCountIp, error: ipError } = await supabase
      .from('rate_limits')
      .select('*', { count: 'exact', head: true })
      .eq('ip_address', ipAddress)
      .eq('action_type', actionType)
      .gte('window_start', hourAgo.toISOString());

    if (ipError) {
      console.error('[RateLimiter] Error checking IP limit:', ipError);
      throw ipError;
    }

    console.log(`[RateLimiter] IP hourly count: ${hourCountIp} / ${limits.perHour * 2}`);

    if ((hourCountIp ?? 0) >= limits.perHour * 2) {
      console.log(`[RateLimiter] IP limit exceeded`);
      return { 
        allowed: false, 
        resetIn: 3600,
        reason: `Limite de ações por IP atingido. Tente novamente mais tarde.`
      };
    }

    // NOTE: We no longer record the action here!
    // The action should be recorded ONLY after successful completion
    // using recordRateLimitAction()
    
    console.log(`[RateLimiter] Rate limit check passed for user ${userId} (action NOT yet recorded)`);
    return { allowed: true };
  } catch (error) {
    console.error('[RateLimiter] Fatal error in checkRateLimit:', error);
    // Em caso de erro, permitir a ação mas registrar o erro
    return { allowed: true };
  }
}

/**
 * Record a successful action for rate limiting purposes.
 * Call this ONLY after the action has been successfully completed.
 */
export async function recordRateLimitAction(
  supabase: SupabaseClient,
  userId: string,
  ipAddress: string,
  actionType: string
): Promise<void> {
  try {
    console.log(`[RateLimiter] Recording successful ${actionType} for user ${userId}`);
    
    const { error: insertError } = await supabase.from('rate_limits').insert({
      user_id: userId,
      ip_address: ipAddress,
      action_type: actionType,
      window_start: new Date().toISOString()
    });

    if (insertError) {
      console.error('[RateLimiter] Error recording rate limit action:', insertError);
    } else {
      console.log(`[RateLimiter] Successfully recorded ${actionType} for rate limiting`);
    }
  } catch (error) {
    console.error('[RateLimiter] Error in recordRateLimitAction:', error);
  }
}
