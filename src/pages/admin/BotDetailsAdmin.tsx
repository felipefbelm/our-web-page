import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  Bot, 
  Users, 
  Wallet, 
  Phone, 
  CreditCard, 
  Settings,
  DollarSign,
  TrendingUp,
  CheckCircle,
  Ban,
  Edit,
  Webhook,
  Loader2,
  Image
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { BotCustomersList } from "@/components/admin/BotCustomersList";
import { BotActivationsList } from "@/components/admin/BotActivationsList";
import { BotTransactionsList } from "@/components/admin/BotTransactionsList";
import { BotWithdrawalsList } from "@/components/admin/BotWithdrawalsList";
import { BotSettingsForm } from "@/components/admin/BotSettingsForm";
import { ResellerBalanceAdjustDialog } from "@/components/admin/ResellerBalanceAdjustDialog";
import { ResellerBannerDialog } from "@/components/admin/ResellerBannerDialog";
import { toast } from "sonner";

export default function BotDetailsAdmin() {
  const { botId } = useParams<{ botId: string }>();
  const navigate = useNavigate();
  const [balanceDialogOpen, setBalanceDialogOpen] = useState(false);
  const [bannerDialogOpen, setBannerDialogOpen] = useState(false);
  const [settingUpWebhook, setSettingUpWebhook] = useState(false);

  const handleSetupWebhook = async () => {
    if (!botId) return;
    
    setSettingUpWebhook(true);
    try {
      const { data, error } = await supabase.functions.invoke("setup-telegram-webhook", {
        body: { bot_id: botId },
      });
      
      if (error) throw error;
      if (data.error) throw new Error(data.error);
      
      toast.success("Webhook configurado com sucesso!");
    } catch (err: any) {
      console.error("Webhook setup error:", err);
      toast.error(err.message || "Erro ao configurar webhook");
    } finally {
      setSettingUpWebhook(false);
    }
  };

  const { data: bot, isLoading, refetch } = useQuery({
    queryKey: ["admin-bot-details", botId],
    queryFn: async () => {
      if (!botId) throw new Error("Bot ID not found");
      
      const { data, error } = await supabase
        .from("telegram_bots")
        .select(`
          *,
          owner:profiles!telegram_bots_owner_id_fkey(id, email, full_name)
        `)
        .eq("id", botId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!botId,
  });

  // Fetch customer count
  const { data: customerCount } = useQuery({
    queryKey: ["admin-bot-customers-count", botId],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("source_bot_id", botId);

      if (error) throw error;
      return count || 0;
    },
    enabled: !!botId,
  });

  // Fetch completed sales for accurate metrics - only completed activations
  const { data: salesStats } = useQuery({
    queryKey: ["admin-bot-sales-stats", botId],
    queryFn: async () => {
      // Get bot_sales with activation status to filter only completed
      const { data: sales, error } = await supabase
        .from("bot_sales")
        .select(`
          bot_profit,
          activation:activations!bot_sales_activation_id_fkey(status)
        `)
        .eq("bot_id", botId);

      if (error) throw error;

      // Filter only completed activations
      const completedSales = sales?.filter(s => s.activation?.status === "completed") || [];
      const totalCommission = completedSales.reduce((sum, s) => sum + Number(s.bot_profit || 0), 0);
      return { salesCount: completedSales.length, totalCommission };
    },
    enabled: !!botId,
  });

  const getStatusBadge = (status: string, isActive: boolean) => {
    if (status === "approved" && isActive) {
      return <Badge className="bg-emerald-500"><CheckCircle className="h-3 w-3 mr-1" />Ativo</Badge>;
    }
    if (status === "approved" && !isActive) {
      return <Badge variant="outline"><Ban className="h-3 w-3 mr-1" />Suspenso</Badge>;
    }
    if (status === "pending") {
      return <Badge variant="secondary">Pendente</Badge>;
    }
    return <Badge variant="destructive">{status}</Badge>;
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  if (!bot) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Bot não encontrado</p>
          <Button variant="outline" onClick={() => navigate("/admin/resellers")} className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/admin/resellers")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <Bot className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">@{bot.bot_username}</h1>
                <p className="text-muted-foreground">{bot.bot_name}</p>
              </div>
              {getStatusBadge(bot.status, bot.is_active)}
            </div>
          </div>
          <Button variant="outline" onClick={() => setBannerDialogOpen(true)}>
            <Image className="h-4 w-4 mr-2" />
            Gerar Banner
          </Button>
          <Button 
            variant="outline" 
            onClick={handleSetupWebhook}
            disabled={settingUpWebhook}
          >
            {settingUpWebhook ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Webhook className="h-4 w-4 mr-2" />
            )}
            Configurar Webhook
          </Button>
        </div>

        {/* Bot Info Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <Users className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Clientes</p>
                  <p className="text-2xl font-bold">{customerCount || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-500/10">
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Vendas</p>
                  <p className="text-2xl font-bold">{salesStats?.salesCount || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-500/10">
                  <DollarSign className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Comissão</p>
                  <p className="text-2xl font-bold">R$ {(salesStats?.totalCommission || 0).toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => setBalanceDialogOpen(true)}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-yellow-500/10">
                  <Wallet className="h-5 w-5 text-yellow-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Saldo Pendente</p>
                  <p className="text-2xl font-bold">R$ {(bot.pending_balance || 0).toFixed(2)}</p>
                </div>
                <Edit className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-pink-500/10">
                  <TrendingUp className="h-5 w-5 text-pink-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Margem</p>
                  <p className="text-2xl font-bold">{bot.profit_margin}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Owner Info */}
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Proprietário</p>
                <p className="font-medium">{bot.owner?.full_name || "Sem nome"}</p>
                <p className="text-sm text-muted-foreground">{bot.owner?.email}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Criado em</p>
                <p className="font-medium">
                  {format(new Date(bot.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="customers" className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="customers" className="gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Clientes</span>
            </TabsTrigger>
            <TabsTrigger value="activations" className="gap-2">
              <Phone className="h-4 w-4" />
              <span className="hidden sm:inline">Ativações</span>
            </TabsTrigger>
            <TabsTrigger value="transactions" className="gap-2">
              <CreditCard className="h-4 w-4" />
              <span className="hidden sm:inline">Transações</span>
            </TabsTrigger>
            <TabsTrigger value="withdrawals" className="gap-2">
              <Wallet className="h-4 w-4" />
              <span className="hidden sm:inline">Saques</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Configurações</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="customers">
            <BotCustomersList botId={botId!} />
          </TabsContent>

          <TabsContent value="activations">
            <BotActivationsList botId={botId!} />
          </TabsContent>

          <TabsContent value="transactions">
            <BotTransactionsList botId={botId!} />
          </TabsContent>

          <TabsContent value="withdrawals">
            <BotWithdrawalsList botId={botId!} />
          </TabsContent>

          <TabsContent value="settings">
            <BotSettingsForm bot={bot} onUpdate={refetch} />
          </TabsContent>
        </Tabs>

        <ResellerBalanceAdjustDialog
          open={balanceDialogOpen}
          onOpenChange={setBalanceDialogOpen}
          bot={bot}
          onSuccess={refetch}
        />

        <ResellerBannerDialog
          open={bannerDialogOpen}
          onOpenChange={setBannerDialogOpen}
          botConfig={{
            bot_id: bot.id,
            bot_name: bot.bot_name,
            bot_username: bot.bot_username,
            profit_margin: bot.profit_margin,
            theme_config: bot.theme_config as any,
          }}
        />
      </div>
    </AdminLayout>
  );
}
