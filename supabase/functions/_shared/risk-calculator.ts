import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

export async function calculateRiskScore(
  supabase: SupabaseClient,
  userId: string
): Promise<number> {
  let score = 0;
  const factors: Record<string, any> = {};

  try {
    // 1. Idade da conta
    const { data: profile } = await supabase
      .from('profiles')
      .select('created_at')
      .eq('id', userId)
      .single();

    if (profile) {
      const accountAge = Date.now() - new Date(profile.created_at).getTime();
      if (accountAge < 24 * 60 * 60 * 1000) {
        score += 20;
        factors.newAccount = true;
        factors.accountAgeHours = Math.round(accountAge / (60 * 60 * 1000));
      }
    }

    // 2. Taxa de cancelamento
    const { count: totalActivations } = await supabase
      .from('activations')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    const { count: cancelledActivations } = await supabase
      .from('activations')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('status', 'cancelled');

    if ((totalActivations ?? 0) > 5) {
      const cancelRate = ((cancelledActivations ?? 0) / (totalActivations ?? 1)) * 100;
      if (cancelRate > 30) {
        score += 25;
        factors.highCancelRate = Math.round(cancelRate);
      }
    }

    // 3. Recargas falhas
    const { count: failedRecharges } = await supabase
      .from('transactions')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('type', 'recharge')
      .eq('status', 'failed');

    if ((failedRecharges ?? 0) > 3) {
      score += 15;
      factors.failedRecharges = failedRecharges;
    }

    // 4. Velocidade de ações (últimas 10 ativações)
    const { data: recentActivations } = await supabase
      .from('activations')
      .select('created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10);

    if (recentActivations && recentActivations.length >= 2) {
      const intervals = [];
      for (let i = 1; i < recentActivations.length; i++) {
        const diff = new Date(recentActivations[i - 1].created_at).getTime() - 
                     new Date(recentActivations[i].created_at).getTime();
        intervals.push(diff);
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      
      if (avgInterval < 5000) { // menos de 5 segundos
        score += 30;
        factors.abnormalSpeed = Math.round(avgInterval / 1000);
      }
    }

    // Atualizar no banco
    try {
      const { error } = await supabase.from('user_risk_scores').upsert({
        user_id: userId,
        risk_score: Math.min(score, 100),
        factors,
        last_calculated: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

      if (error) {
        console.error('Error upserting risk score:', error);
      }
    } catch (err) {
      console.error('Failed to save risk score:', err);
    }

    console.log(`Risk score calculated for user ${userId}: ${score}`, factors);
    return Math.min(score, 100);
  } catch (error) {
    console.error('Error calculating risk score:', error);
    return 0;
  }
}
