import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

export interface PatternDetectionResult {
  suspicious: boolean;
  reasons: string[];
}

export async function detectSuspiciousPattern(
  supabase: SupabaseClient,
  userId: string,
  ipAddress: string,
  userAgent: string,
  fingerprint: string
): Promise<PatternDetectionResult> {
  const reasons: string[] = [];

  try {
    // 1. User-Agent suspeito
    const botUserAgents = ['curl', 'python', 'bot', 'crawler', 'wget', 'scraper', 'axios', 'postman'];
    if (botUserAgents.some(bot => userAgent.toLowerCase().includes(bot))) {
      reasons.push('User-Agent suspeito detectado');
    }

    // 2. Múltiplos usuários mesmo fingerprint (últimas 24h)
    if (fingerprint && fingerprint !== 'unknown') {
      const { data: usersWithFingerprint } = await supabase
        .from('action_logs')
        .select('user_id')
        .eq('fingerprint', fingerprint)
        .gte('timestamp', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

      const uniqueUsers = new Set(usersWithFingerprint?.map(log => log.user_id) ?? []);
      if (uniqueUsers.size > 3) {
        reasons.push('Múltiplos usuários com mesmo fingerprint');
      }
    }

    // 3. Intervalos exatos entre ações (últimas 5 ações)
    const { data: recentActions } = await supabase
      .from('action_logs')
      .select('timestamp')
      .eq('user_id', userId)
      .order('timestamp', { ascending: false })
      .limit(5);

    if (recentActions && recentActions.length >= 3) {
      const intervals: number[] = [];
      for (let i = 1; i < recentActions.length; i++) {
        intervals.push(
          new Date(recentActions[i - 1].timestamp).getTime() - 
          new Date(recentActions[i].timestamp).getTime()
        );
      }
      
      // Verificar se intervalos são quase idênticos (±100ms)
      const allSimilar = intervals.every((interval, i) => 
        i === 0 || Math.abs(interval - intervals[i - 1]) < 100
      );
      
      if (allSimilar) {
        reasons.push('Intervalos idênticos entre ações (possível bot)');
      }
    }

    // 4. Horário suspeito (3-6 AM)
    const hour = new Date().getHours();
    if (hour >= 3 && hour <= 6) {
      const { count: nightActions } = await supabase
        .from('action_logs')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('timestamp', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      const { count: totalActions } = await supabase
        .from('action_logs')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      // Se >40% das ações são de madrugada
      if ((totalActions ?? 0) > 10 && ((nightActions ?? 0) / (totalActions ?? 1)) > 0.4) {
        reasons.push('Padrão de atividade suspeito (madrugada)');
      }
    }

    console.log(`Pattern detection for user ${userId}:`, reasons.length > 0 ? reasons : 'No suspicious patterns');
    
    return {
      suspicious: reasons.length > 0,
      reasons
    };
  } catch (error) {
    console.error('Error detecting patterns:', error);
    return { suspicious: false, reasons: [] };
  }
}
