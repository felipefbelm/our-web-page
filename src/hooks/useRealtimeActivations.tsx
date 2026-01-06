import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useResellerBotContext } from "@/hooks/useResellerBot";

export const useRealtimeActivations = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { isResellerBot, botConfig } = useResellerBotContext();

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("activations-changes")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "activations",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const newActivation = payload.new as any;
          const oldActivation = payload.old as any;

          // CRITICAL: Filter activations by bot context
          // Main site should only show activations where source_bot_id is null
          // Reseller bot should only show activations matching its bot_id
          if (isResellerBot) {
            // In reseller context: only show if activation belongs to this specific bot
            if (newActivation.source_bot_id !== botConfig?.bot_id) {
              console.log('[RealtimeActivations] Ignoring - activation belongs to different bot');
              return;
            }
          } else {
            // In main site context: only show if source_bot_id is null
            if (newActivation.source_bot_id !== null) {
              console.log('[RealtimeActivations] Ignoring - activation belongs to reseller bot, not main site');
              return;
            }
          }

          // Check if SMS code was received
          if (newActivation.sms_code && !oldActivation.sms_code) {
            toast({
              title: "✅ SMS Recebido!",
              description: `Código: ${newActivation.sms_code}`,
              duration: 10000,
            });

            // Create notification in database
            supabase.from("notifications").insert({
              user_id: user.id,
              activation_id: newActivation.id,
              title: "SMS Recebido!",
              message: `Código: ${newActivation.sms_code} - Serviço: ${newActivation.service_name}`,
              type: "sms_received",
            });

            // Play notification sound
            const audio = new Audio("/notification.mp3");
            audio.play().catch(() => {
              // Ignore if autoplay is blocked
            });
          }

          // Check if status changed to completed
          if (
            newActivation.status === "completed" &&
            oldActivation.status !== "completed"
          ) {
            toast({
              title: "🎉 Ativação Concluída",
              description: `Ativação ${newActivation.service_name} finalizada com sucesso!`,
            });
          }

          // Check if status changed to cancelled
          if (
            newActivation.status === "cancelled" &&
            oldActivation.status !== "cancelled"
          ) {
            toast({
              title: "❌ Ativação Cancelada",
              description: `Ativação ${newActivation.service_name} foi cancelada.`,
              variant: "destructive",
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, toast, isResellerBot, botConfig]);
};
