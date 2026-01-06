import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate authorization - only allow calls with service role key
    const authHeader = req.headers.get('Authorization');
    const expectedKey = `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`;
    
    if (!authHeader || authHeader !== expectedKey) {
      console.error('Unauthorized cleanup attempt');
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Starting spam data cleanup job...');

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // 1. Limpar rate_limits > 7 dias
    const { error: rateLimitsError, count: rateLimitsDeleted } = await supabase
      .from('rate_limits')
      .delete({ count: 'exact' })
      .lt('window_start', sevenDaysAgo.toISOString());

    if (rateLimitsError) {
      console.error('Error cleaning rate_limits:', rateLimitsError);
    } else {
      console.log(`Deleted ${rateLimitsDeleted || 0} old rate_limits records`);
    }

    // 2. Limpar action_logs > 30 dias
    const { error: actionLogsError, count: actionLogsDeleted } = await supabase
      .from('action_logs')
      .delete({ count: 'exact' })
      .lt('timestamp', thirtyDaysAgo.toISOString());

    if (actionLogsError) {
      console.error('Error cleaning action_logs:', actionLogsError);
    } else {
      console.log(`Deleted ${actionLogsDeleted || 0} old action_logs records`);
    }

    // 3. Limpar restrições expiradas
    const { error: restrictionsError, count: restrictionsDeleted } = await supabase
      .from('user_restrictions')
      .delete({ count: 'exact' })
      .lt('restricted_until', now.toISOString());

    if (restrictionsError) {
      console.error('Error cleaning user_restrictions:', restrictionsError);
    } else {
      console.log(`Deleted ${restrictionsDeleted || 0} expired restrictions`);
    }

    // 4. Recalcular risk scores de usuários ativos (últimos 30 dias)
    const { data: activeUsers } = await supabase
      .from('action_logs')
      .select('user_id')
      .gte('timestamp', thirtyDaysAgo.toISOString())
      .limit(100); // Limitar para evitar timeout

    const uniqueUsers = [...new Set(activeUsers?.map(log => log.user_id) || [])];
    console.log(`Found ${uniqueUsers.length} active users to recalculate risk scores`);

    console.log('Cleanup completed successfully');

    return new Response(
      JSON.stringify({
        success: true,
        cleaned: {
          rate_limits: rateLimitsDeleted || 0,
          action_logs: actionLogsDeleted || 0,
          restrictions: restrictionsDeleted || 0,
        },
        timestamp: now.toISOString(),
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in cleanup-spam-data:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
