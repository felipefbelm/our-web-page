import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export function usePWADetection() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const detectAndUpdatePWAStatus = async () => {
      try {
        // Detectar se está em modo standalone (PWA instalado)
        const isPWA = window.matchMedia('(display-mode: standalone)').matches 
                   || (window.navigator as any).standalone === true
                   || document.referrer.includes('android-app://');
        
        console.log('PWA Detection:', { isPWA, user: user.id });

        // Buscar status atual do usuário
        const { data: currentProfile } = await supabase
          .from('profiles')
          .select('is_pwa_user')
          .eq('id', user.id)
          .single();

        // Se o status mudou, atualizar no banco
        if (currentProfile && currentProfile.is_pwa_user !== isPWA) {
          const { error } = await supabase
            .from('profiles')
            .update({ is_pwa_user: isPWA })
            .eq('id', user.id);

          if (error) {
            console.error('Error updating PWA status:', error);
          } else {
            console.log('PWA status updated:', { isPWA });
          }
        }
      } catch (error) {
        console.error('Error in PWA detection:', error);
      }
    };

    detectAndUpdatePWAStatus();
  }, [user]);
}
