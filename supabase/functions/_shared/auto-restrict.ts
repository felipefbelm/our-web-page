import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

export async function applyAutoRestriction(
  supabase: SupabaseClient,
  userId: string,
  reason: string,
  durationMinutes: number = 60
): Promise<void> {
  try {
    const restrictedUntil = new Date(Date.now() + durationMinutes * 60 * 1000);

    // Inserir restrição
    const { error: restrictionError } = await supabase
      .from('user_restrictions')
      .insert({
        user_id: userId,
        restricted_by: null, // auto-restriction
        restriction_type: 'service_purchase',
        reason: `Restrição automática anti-spam: ${reason}`,
        restricted_until: restrictedUntil.toISOString()
      });

    if (restrictionError) {
      console.error('Error applying auto-restriction:', restrictionError);
      return;
    }

    // Buscar informações do usuário para a notificação
    const { data: profile } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', userId)
      .single();

    // Criar broadcast para notificar admins
    await supabase.from('admin_broadcasts').insert({
      admin_id: userId, // Temporário, será null para sistema
      title: '🚨 Restrição Automática Aplicada',
      message: `Usuário ${profile?.full_name || profile?.email || userId.slice(0, 8)} foi automaticamente restrito até ${restrictedUntil.toLocaleString('pt-BR')}. Motivo: ${reason}`,
      priority: 'high',
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // Expira em 24h
    });

    console.log(`Auto-restriction applied to user ${userId} for ${durationMinutes} minutes. Reason: ${reason}`);
  } catch (error) {
    console.error('Error in applyAutoRestriction:', error);
  }
}
