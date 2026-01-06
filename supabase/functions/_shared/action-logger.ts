import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

export async function logAction(
  supabase: SupabaseClient,
  userId: string,
  ipAddress: string,
  userAgent: string,
  fingerprint: string,
  actionType: string,
  actionData?: Record<string, any>
): Promise<void> {
  try {
    console.log(`[ActionLogger] Logging action: ${actionType} for user ${userId}`);
    
    const { error } = await supabase.from('action_logs').insert({
      user_id: userId,
      ip_address: ipAddress,
      user_agent: userAgent,
      fingerprint,
      action_type: actionType,
      action_data: actionData || null,
      timestamp: new Date().toISOString()
    });

    if (error) {
      console.error('[ActionLogger] Error inserting action log:', error);
      throw error;
    }

    console.log(`[ActionLogger] Action logged successfully: ${actionType}`);
  } catch (error) {
    console.error('[ActionLogger] Fatal error in logAction:', error);
    // Não propagar o erro para não quebrar o fluxo principal
  }
}
