import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { StatCard } from "@/components/admin/StatCard";
import { Users, DollarSign, Smartphone, Wallet, TrendingUp, Upload, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Stats {
  totalUsers: number;
  pwaUsers: number;
  totalRevenue: number;
  totalActivations: number;
  totalBalance: number;
  exchangeRate: number;
}

interface RecentActivation {
  id: string;
  user_id: string;
  service_name: string;
  phone_number: string | null;
  status: string;
  price: number;
  created_at: string;
  profiles: { full_name: string | null; email: string } | null;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    pwaUsers: 0,
    totalRevenue: 0,
    totalActivations: 0,
    totalBalance: 0,
    exchangeRate: 0,
  });
  const [recentActivations, setRecentActivations] = useState<RecentActivation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchRecentActivations();
  }, []);

  const fetchStats = async () => {
    try {
      // Total users
      const { count: usersCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });

      // PWA users count
      const { count: pwaCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("is_pwa_user", true);

      // Total revenue (completed recharges)
      const { data: revenueData } = await supabase
        .from("transactions")
        .select("amount")
        .eq("type", "recharge")
        .eq("status", "completed");

      const totalRevenue = revenueData?.reduce((sum, t) => sum + Number(t.amount), 0) || 0;

      // Total activations
      const { count: activationsCount } = await supabase
        .from("activations")
        .select("*", { count: "exact", head: true });

      // Total balance
      const { data: balanceData } = await supabase
        .from("profiles")
        .select("balance");

      const totalBalance = balanceData?.reduce((sum, p) => sum + Number(p.balance), 0) || 0;

      // Get latest exchange rate
      const { data: rateData } = await supabase
        .from("exchange_rates")
        .select("rate")
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      setStats({
        totalUsers: usersCount || 0,
        pwaUsers: pwaCount || 0,
        totalRevenue,
        totalActivations: activationsCount || 0,
        totalBalance,
        exchangeRate: rateData?.rate || 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      toast.error("Erro ao carregar estatísticas");
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentActivations = async () => {
    try {
      const { data, error } = await supabase
        .from("activations")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10);

      if (error) throw error;

      // Fetch user data separately
      const activationsWithProfiles = await Promise.all(
        (data || []).map(async (activation) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("full_name, email")
            .eq("id", activation.user_id)
            .single();

          return { ...activation, profiles: profile };
        })
      );

      setRecentActivations(activationsWithProfiles);
    } catch (error) {
      console.error("Error fetching recent activations:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "cancelled":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      case "expired":
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
      default:
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Concluído";
      case "pending":
        return "Pendente";
      case "cancelled":
        return "Cancelado";
      case "expired":
        return "Expirado";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Migration Tool Card */}
        <Card 
          className="cursor-pointer hover:bg-accent/50 transition-colors border-primary/20"
          onClick={() => navigate("/admin/migration")}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              Migração de Usuários
            </CardTitle>
            <CardDescription>
              Importar usuários do bot antigo para o novo sistema
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          <StatCard
            title="Total de Usuários"
            value={stats.totalUsers}
            icon={Users}
            colorClass="from-blue-500 to-blue-600"
          />
          <StatCard
            title="Usuários PWA"
            value={stats.pwaUsers}
            icon={Download}
            colorClass="from-pink-500 to-pink-600"
          />
          <StatCard
            title="Receita Total"
            value={`R$ ${stats.totalRevenue.toFixed(2)}`}
            icon={DollarSign}
            colorClass="from-green-500 to-green-600"
          />
          <StatCard
            title="Total de Ativações"
            value={stats.totalActivations}
            icon={Smartphone}
            colorClass="from-purple-500 to-purple-600"
          />
          <StatCard
            title="Saldo em Contas"
            value={`R$ ${stats.totalBalance.toFixed(2)}`}
            icon={Wallet}
            colorClass="from-orange-500 to-orange-600"
          />
          <StatCard
            title="Cotação USD/BRL"
            value={`R$ ${stats.exchangeRate.toFixed(4)}`}
            icon={TrendingUp}
            colorClass="from-cyan-500 to-cyan-600"
          />
        </div>

        {/* Recent Activations */}
        <Card>
          <CardHeader>
            <CardTitle>Ativações Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivations.map((activation) => (
                <div
                  key={activation.id}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card/50 hover:bg-card transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">{activation.service_name}</span>
                      <Badge className={getStatusColor(activation.status)} variant="outline">
                        {getStatusText(activation.status)}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {activation.profiles?.full_name || activation.profiles?.email || "Usuário desconhecido"}
                      {activation.phone_number && ` • ${activation.phone_number}`}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-primary">R$ {Number(activation.price).toFixed(2)}</div>
                    <div className="text-xs text-muted-foreground">
                      {format(new Date(activation.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
