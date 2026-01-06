import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface BotAdminRouteProps {
  children: React.ReactNode;
}

export function BotAdminRoute({ children }: BotAdminRouteProps) {
  const { user, loading: authLoading } = useAuth();
  const { botId } = useParams<{ botId: string }>();

  const { data: hasAccess, isLoading: accessLoading } = useQuery({
    queryKey: ["bot-admin-access", botId, user?.id],
    queryFn: async () => {
      if (!user || !botId) return false;

      // Check if user is bot admin
      const { data: adminData } = await supabase
        .from("bot_admins")
        .select("id")
        .eq("bot_id", botId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (adminData) return true;

      // Check if user is bot owner
      const { data: ownerData } = await supabase
        .from("telegram_bots")
        .select("id")
        .eq("id", botId)
        .eq("owner_id", user.id)
        .maybeSingle();

      if (ownerData) return true;

      // Check if user is global admin
      const { data: isGlobalAdmin } = await supabase.rpc("has_role", {
        _user_id: user.id,
        _role: "admin",
      });

      return isGlobalAdmin || false;
    },
    enabled: !!user && !!botId,
  });

  if (authLoading || accessLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!hasAccess) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
