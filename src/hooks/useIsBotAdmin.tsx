import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface ManagedBot {
  id: string;
  bot_username: string;
  bot_name: string;
  profit_margin: number;
  pending_balance: number;
  total_sales: number;
  total_revenue: number;
  is_active: boolean;
  status: string;
}

export function useIsBotAdmin() {
  const [managedBots, setManagedBots] = useState<ManagedBot[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    async function fetchManagedBots() {
      if (!user) {
        setManagedBots([]);
        setLoading(false);
        return;
      }

      try {
        // Get bots where user is admin via bot_admins table
        const { data: adminBots, error: adminError } = await supabase
          .from("bot_admins")
          .select(`
            bot_id,
            telegram_bots!inner(
              id,
              bot_username,
              bot_name,
              profit_margin,
              pending_balance,
              total_sales,
              total_revenue,
              is_active,
              status
            )
          `)
          .eq("user_id", user.id);

        if (adminError) throw adminError;

        // Get bots where user is owner
        const { data: ownedBots, error: ownerError } = await supabase
          .from("telegram_bots")
          .select("id, bot_username, bot_name, profit_margin, pending_balance, total_sales, total_revenue, is_active, status")
          .eq("owner_id", user.id)
          .eq("status", "approved");

        if (ownerError) throw ownerError;

        // Combine and deduplicate
        const botsFromAdmin = adminBots?.map((item: any) => item.telegram_bots) || [];
        const allBots = [...botsFromAdmin, ...(ownedBots || [])];
        
        // Remove duplicates by id
        const uniqueBots = allBots.reduce((acc: ManagedBot[], bot: ManagedBot) => {
          if (!acc.find(b => b.id === bot.id)) {
            acc.push(bot);
          }
          return acc;
        }, []);

        setManagedBots(uniqueBots);
      } catch (error) {
        console.error("Error fetching managed bots:", error);
        setManagedBots([]);
      } finally {
        setLoading(false);
      }
    }

    fetchManagedBots();
  }, [user]);

  return { 
    managedBots, 
    loading, 
    isBotAdmin: managedBots.length > 0 
  };
}
