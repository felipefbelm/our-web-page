import { useState, useEffect } from "react";
import { useParams, Navigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Json } from "@/integrations/supabase/types";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  Bot, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Settings,
  ArrowLeft,
  Wallet,
  MessageCircle,
  Clock,
  CheckCircle,
  XCircle,
  Sparkles,
  Eye,
  RefreshCw,
  Wifi
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link } from "react-router-dom";

export default function BotAdminDashboard() {
  // Hide main header when this page is mounted
  useEffect(() => {
    document.body.classList.add('hide-main-header');
    return () => {
      document.body.classList.remove('hide-main-header');
    };
  }, []);
  const { botId } = useParams<{ botId: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [newMargin, setNewMargin] = useState("");
  const [pixKey, setPixKey] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [supportUsername, setSupportUsername] = useState("");
  const [brandName, setBrandName] = useState("");
  const [welcomeTitle, setWelcomeTitle] = useState("");
  const [welcomeDescription, setWelcomeDescription] = useState("");

  // Fetch bot details
  const { data: bot, isLoading: loadingBot } = useQuery({
    queryKey: ["bot-admin-details", botId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("telegram_bots")
        .select("*")
        .eq("id", botId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!botId,
  });

  // Fetch bot customers using secure RPC function (limited data, no PII)
  const { data: customers, isLoading: loadingCustomers } = useQuery({
    queryKey: ["bot-customers", botId],
    queryFn: async () => {
      const { data, error } = await supabase
        .rpc("get_bot_customers", { target_bot_id: botId });

      if (error) throw error;
      return data;
    },
    enabled: !!botId,
  });

  // Fetch bot transactions with client info
  const { data: transactions, isLoading: loadingTransactions } = useQuery({
    queryKey: ["bot-transactions", botId],
    queryFn: async () => {
      const { data: txs, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("source_bot_id", botId)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      if (!txs || txs.length === 0) return [];

      // Get unique user IDs and fetch their profiles
      const userIds = [...new Set(txs.map(t => t.user_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, email, telegram_username")
        .in("id", userIds);

      const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
      
      return txs.map(tx => ({
        ...tx,
        profile: profileMap.get(tx.user_id) || null
      }));
    },
    enabled: !!botId,
  });

  // Fetch bot activations with client info
  const { data: activations, isLoading: loadingActivations } = useQuery({
    queryKey: ["bot-activations", botId],
    queryFn: async () => {
      const { data: acts, error } = await supabase
        .from("activations")
        .select("*")
        .eq("source_bot_id", botId)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      if (!acts || acts.length === 0) return [];

      // Get unique user IDs and fetch their profiles
      const userIds = [...new Set(acts.map(a => a.user_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, email, telegram_username")
        .in("id", userIds);

      const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
      
      return acts.map(act => ({
        ...act,
        profile: profileMap.get(act.user_id) || null
      }));
    },
    enabled: !!botId,
  });

  // Fetch withdrawal requests for this bot
  const { data: withdrawals, isLoading: loadingWithdrawals } = useQuery({
    queryKey: ["bot-withdrawals", botId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("withdrawal_requests")
        .select("*")
        .eq("bot_id", botId)
        .order("requested_at", { ascending: false })
        .limit(10);

      if (error) throw error;
      return data;
    },
    enabled: !!botId,
  });

  // Fetch bot_sales for commission calculation
  const { data: botSales } = useQuery({
    queryKey: ["bot-sales", botId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bot_sales")
        .select("activation_id, bot_profit")
        .eq("bot_id", botId);

      if (error) throw error;
      return data;
    },
    enabled: !!botId,
  });

  // Update margin mutation
  const updateMarginMutation = useMutation({
    mutationFn: async (margin: number) => {
      const { error } = await supabase
        .from("telegram_bots")
        .update({ profit_margin: margin })
        .eq("id", botId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Margem atualizada com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["bot-admin-details", botId] });
      setNewMargin("");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  // Update theme config mutation (generic for any theme field)
  const updateThemeFieldMutation = useMutation({
    mutationFn: async ({ field, value }: { field: string; value: string }) => {
      const currentTheme = (bot?.theme_config as Record<string, string>) || {};
      const updatedTheme = { ...currentTheme, [field]: value };
      
      const { error } = await supabase
        .from("telegram_bots")
        .update({ theme_config: updatedTheme as unknown as Json })
        .eq("id", botId);

      if (error) throw error;
      return field;
    },
    onSuccess: (field) => {
      const messages: Record<string, string> = {
        support_username: "Contato de suporte atualizado!",
        brand_name: "Nome da marca atualizado!",
        welcome_message: "Título da mensagem atualizado!",
        bot_description: "Descrição atualizada!",
      };
      toast.success(messages[field] || "Configuração atualizada!");
      queryClient.invalidateQueries({ queryKey: ["bot-admin-details", botId] });
      setSupportUsername("");
      setBrandName("");
      setWelcomeTitle("");
      setWelcomeDescription("");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  // Request withdrawal mutation
  const withdrawMutation = useMutation({
    mutationFn: async ({ pix_key, amount }: { pix_key: string; amount: number }) => {
      const { data, error } = await supabase.functions.invoke("reseller-withdraw", {
        body: { bot_id: botId, pix_key, amount },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "Saque solicitado!");
      queryClient.invalidateQueries({ queryKey: ["bot-admin-details", botId] });
      queryClient.invalidateQueries({ queryKey: ["bot-withdrawals", botId] });
      setPixKey("");
      setWithdrawAmount("");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  // Reconfigure webhook mutation
  const reconfigureWebhookMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("setup-telegram-webhook", {
        body: { bot_id: botId },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (data) => {
      toast.success("Webhook reconfigurado com sucesso! O bot está pronto para receber mensagens.");
      console.log("Webhook configured:", data);
    },
    onError: (error: Error) => {
      toast.error("Erro ao reconfigurar webhook: " + error.message);
    },
  });

  if (loadingBot) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!bot) {
    return <Navigate to="/dashboard" replace />;
  }

  const totalCustomers = customers?.length || 0;
  const completedTransactions = transactions?.filter(t => t.status === "completed").length || 0;
  
  // Calculate successful sales (only activations that received SMS)
  const successfulSales = activations?.filter(a => a.status === "completed").length || 0;
  
  // Calculate total commission from completed activations only
  const completedActivationIds = new Set(
    activations?.filter(a => a.status === "completed").map(a => a.id) || []
  );
  const totalCommission = botSales
    ?.filter(sale => completedActivationIds.has(sale.activation_id))
    .reduce((sum, sale) => sum + (sale.bot_profit || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link to="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Bot className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">@{bot.bot_username}</h1>
              <p className="text-muted-foreground">{bot.bot_name}</p>
            </div>
          </div>
          <Badge className="ml-auto" variant={bot.is_active ? "default" : "secondary"}>
            {bot.is_active ? "Ativo" : "Inativo"}
          </Badge>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <Users className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Clientes</p>
                  <p className="text-2xl font-bold">{totalCustomers}</p>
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
                  <p className="text-2xl font-bold">{successfulSales}</p>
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
                  <p className="text-sm text-muted-foreground">Seus Ganhos</p>
                  <p className="text-2xl font-bold">R$ {totalCommission.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-yellow-500/10">
                  <Wallet className="h-5 w-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Saldo Disponível</p>
                  <p className="text-2xl font-bold">R$ {(bot.pending_balance || 0).toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="customers">Clientes</TabsTrigger>
            <TabsTrigger value="activations">Ativações</TabsTrigger>
            <TabsTrigger value="settings">Configurações</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Últimas Transações</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingTransactions ? (
                    <div className="flex justify-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                    </div>
                  ) : transactions && transactions.length > 0 ? (
                    <div className="space-y-3">
                      {transactions
                        .filter((tx) => tx.type === "purchase" || tx.type === "recharge")
                        .slice(0, 5)
                        .map((tx) => {
                          // Find if there's a related refund for this purchase
                          const hasRefund = tx.type === "purchase" && transactions.some(
                            (refundTx) => refundTx.type === "refund" && 
                            refundTx.amount === tx.amount &&
                            new Date(refundTx.created_at) > new Date(tx.created_at)
                          );
                          const displayStatus = hasRefund ? "refunded" : tx.status;
                          const statusLabel = displayStatus === "completed" ? "Pago" : 
                                             displayStatus === "refunded" ? "Reembolsado" : 
                                             displayStatus === "pending" ? "Pendente" : displayStatus;
                          
                          // Get service name from description or metadata
                          const metadata = tx.metadata as Record<string, any> | null;
                          const serviceName = tx.description || metadata?.service_name || metadata?.serviceName;
                          const displayTitle = tx.type === "recharge" ? "Recarga PIX" : 
                                              serviceName ? serviceName : "Compra";
                          
                          const clientName = tx.profile?.full_name || tx.profile?.email?.split('@')[0] || "Cliente";
                          const telegramUser = tx.profile?.telegram_username;
                          
                          return (
                            <div key={tx.id} className="flex items-center justify-between py-2 border-b last:border-0">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium">{displayTitle}</p>
                                <p className="text-xs text-muted-foreground truncate">
                                  {clientName}{telegramUser && ` (@${telegramUser})`}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {format(new Date(tx.created_at), "dd/MM HH:mm", { locale: ptBR })}
                                </p>
                              </div>
                              <div className="text-right ml-2">
                                <p className="font-medium">R$ {tx.amount.toFixed(2)}</p>
                                <Badge 
                                  variant={displayStatus === "completed" ? "default" : "secondary"} 
                                  className="text-xs"
                                >
                                  {statusLabel}
                                </Badge>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">Nenhuma transação</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Últimas Ativações</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingActivations ? (
                    <div className="flex justify-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                    </div>
                  ) : activations && activations.length > 0 ? (
                    <div className="space-y-3">
                      {activations.slice(0, 5).map((act) => {
                        const statusLabel = act.status === "completed" ? "Concluído" : 
                                           act.status === "cancelled" ? "Cancelado" : 
                                           act.status === "waiting_sms" ? "Aguardando" : 
                                           act.status === "pending" ? "Pendente" : 
                                           act.status === "expired" ? "Expirado" : act.status;
                        const clientName = act.profile?.full_name || act.profile?.email?.split('@')[0] || "Cliente";
                        const telegramUser = act.profile?.telegram_username;
                        const clientEmail = act.profile?.email;
                        return (
                          <div key={act.id} className="flex items-center justify-between py-2 border-b last:border-0">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">{act.service_name}</p>
                              <p className="text-xs text-muted-foreground truncate">
                                {clientName}{telegramUser && ` (@${telegramUser})`}
                              </p>
                              {clientEmail && (
                                <p className="text-xs text-muted-foreground/70 truncate">{clientEmail}</p>
                              )}
                              <p className="text-xs text-muted-foreground">
                                {format(new Date(act.created_at), "dd/MM HH:mm", { locale: ptBR })}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">R$ {act.price.toFixed(2)}</p>
                              <Badge variant={act.status === "completed" ? "default" : "secondary"} className="text-xs">
                                {statusLabel}
                              </Badge>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">Nenhuma ativação</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Customers Tab */}
          <TabsContent value="customers">
            <Card>
              <CardHeader>
                <CardTitle>Clientes</CardTitle>
                <CardDescription>Usuários cadastrados via seu bot</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingCustomers ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : customers && customers.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Telegram</TableHead>
                        <TableHead>Saldo</TableHead>
                        <TableHead>Cadastro</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customers.map((customer) => (
                        <TableRow key={customer.user_id}>
                          <TableCell className="font-mono text-xs">#{customer.unique_id || "-"}</TableCell>
                          <TableCell>@{customer.telegram_username || "-"}</TableCell>
                          <TableCell>R$ {customer.balance.toFixed(2)}</TableCell>
                          <TableCell>
                            {format(new Date(customer.created_at), "dd/MM/yy", { locale: ptBR })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-center text-muted-foreground py-8">Nenhum cliente cadastrado ainda</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Activations Tab */}
          <TabsContent value="activations">
            <Card>
              <CardHeader>
                <CardTitle>Ativações</CardTitle>
                <CardDescription>Histórico de ativações dos seus clientes</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingActivations ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : activations && activations.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Cliente</TableHead>
                        <TableHead>Serviço</TableHead>
                        <TableHead>Número</TableHead>
                        <TableHead>Preço</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Data</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {activations.map((act) => {
                        const profile = act.profile;
                        const clientName = profile?.full_name || profile?.email?.split('@')[0] || "Cliente";
                        const telegramUser = profile?.telegram_username;
                        
                        const statusMap: Record<string, string> = {
                          completed: "Concluído",
                          cancelled: "Cancelado",
                          waiting_sms: "Aguardando",
                          pending: "Pendente",
                          expired: "Expirado"
                        };
                        const displayStatus = statusMap[act.status || ""] || act.status;
                        
                        return (
                          <TableRow key={act.id}>
                            <TableCell>
                              <div>
                                <p className="text-sm font-medium">{clientName}</p>
                                {telegramUser && (
                                  <p className="text-xs text-muted-foreground">@{telegramUser}</p>
                                )}
                                {profile?.email && (
                                  <p className="text-xs text-muted-foreground/70">{profile.email}</p>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{act.service_name}</TableCell>
                            <TableCell className="font-mono">{act.phone_number || "-"}</TableCell>
                            <TableCell>R$ {act.price.toFixed(2)}</TableCell>
                            <TableCell>
                              <Badge variant={act.status === "completed" ? "default" : "secondary"}>
                                {displayStatus}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {format(new Date(act.created_at), "dd/MM HH:mm", { locale: ptBR })}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-center text-muted-foreground py-8">Nenhuma ativação ainda</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Margem de Lucro
                </CardTitle>
                <CardDescription>
                  Configure a porcentagem de lucro sobre o preço base dos números
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div>
                    <Label>Margem Atual</Label>
                    <p className="text-2xl font-bold">{bot.profit_margin}%</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Nova margem (%)"
                    value={newMargin}
                    onChange={(e) => setNewMargin(e.target.value)}
                    className="max-w-[150px]"
                  />
                  <Button
                    onClick={() => updateMarginMutation.mutate(Number(newMargin))}
                    disabled={!newMargin || updateMarginMutation.isPending}
                  >
                    Atualizar
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Suporte
                </CardTitle>
                <CardDescription>
                  Username do Telegram para suporte aos seus clientes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div>
                    <Label>Contato Atual</Label>
                    <p className="text-lg font-medium">
                      @{(bot.theme_config as Record<string, unknown>)?.support_username as string || 'Não configurado'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="username (sem @)"
                    value={supportUsername}
                    onChange={(e) => setSupportUsername(e.target.value.replace('@', ''))}
                    className="max-w-[200px]"
                  />
                  <Button
                    onClick={() => updateThemeFieldMutation.mutate({ field: 'support_username', value: supportUsername })}
                    disabled={!supportUsername.trim() || updateThemeFieldMutation.isPending}
                  >
                    Salvar
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Nome da Marca
                </CardTitle>
                <CardDescription>
                  Nome exibido no topo do MiniApp para seus clientes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div>
                    <Label>Nome Atual</Label>
                    <p className="text-lg font-medium">
                      {(bot.theme_config as Record<string, unknown>)?.brand_name as string || bot.bot_name}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="Nome da sua marca"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    className="max-w-[200px]"
                  />
                  <Button
                    onClick={() => updateThemeFieldMutation.mutate({ field: 'brand_name', value: brandName })}
                    disabled={!brandName.trim() || updateThemeFieldMutation.isPending}
                  >
                    Salvar
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Welcome Message Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-yellow-500" />
                  💬 Mensagem de Boas-Vindas
                </CardTitle>
                <CardDescription>
                  Personalize a mensagem que seus clientes veem ao iniciar o bot
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Título da Mensagem</Label>
                  <p className="text-sm text-muted-foreground">
                    Atual: {(bot.theme_config as Record<string, unknown>)?.welcome_message as string || '🚀 Números Virtuais Premium 🚀'}
                  </p>
                  <Input
                    type="text"
                    placeholder="🚀 Números Virtuais Premium 🚀"
                    value={welcomeTitle}
                    onChange={(e) => setWelcomeTitle(e.target.value)}
                  />
                  <Button
                    onClick={() => updateThemeFieldMutation.mutate({ field: 'welcome_message', value: welcomeTitle })}
                    disabled={!welcomeTitle.trim() || updateThemeFieldMutation.isPending}
                    size="sm"
                  >
                    Salvar Título
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>Descrição</Label>
                  <p className="text-sm text-muted-foreground">
                    Atual: {((bot.theme_config as Record<string, unknown>)?.bot_description as string || '✨ Compre números virtuais...').slice(0, 50)}...
                  </p>
                  <Textarea
                    placeholder={"✨ Compre números virtuais para WhatsApp, Telegram, Instagram e muito mais!\n\n✅ Receba SMS em segundos\n✅ Verificação garantida\n✅ Suporte 24/7"}
                    value={welcomeDescription}
                    onChange={(e) => setWelcomeDescription(e.target.value)}
                    rows={5}
                  />
                  <Button
                    onClick={() => updateThemeFieldMutation.mutate({ field: 'bot_description', value: welcomeDescription })}
                    disabled={!welcomeDescription.trim() || updateThemeFieldMutation.isPending}
                    size="sm"
                  >
                    Salvar Descrição
                  </Button>
                </div>

                {/* Preview */}
                <div className="pt-4 border-t">
                  <Label className="flex items-center gap-2 mb-3">
                    <Eye className="h-4 w-4" />
                    📱 Prévia da Mensagem
                  </Label>
                  <div className="bg-[#1e1e1e] rounded-xl p-4 text-white text-sm font-sans max-w-sm">
                    <p className="font-medium mb-2">
                      {welcomeTitle || (bot.theme_config as Record<string, unknown>)?.welcome_message as string || '🚀 Números Virtuais Premium 🚀'}
                    </p>
                    <p className="whitespace-pre-wrap text-gray-300 mb-3">
                      {welcomeDescription || (bot.theme_config as Record<string, unknown>)?.bot_description as string || '✨ Compre números virtuais para WhatsApp, Telegram, Instagram e muito mais!\n\n✅ Receba SMS em segundos\n✅ Verificação garantida\n✅ Suporte 24/7\n✅ Preços imbatíveis'}
                    </p>
                    <p className="text-gray-400 mb-3">👇 Clique no botão abaixo para começar:</p>
                    <div className="bg-[#2ea6ff] text-white text-center py-2 px-4 rounded-lg font-medium">
                      🛒 Comprar Número
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Webhook Configuration Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wifi className="h-5 w-5" />
                  Conexão Telegram
                </CardTitle>
                <CardDescription>
                  Reconfigure o webhook se o bot não estiver respondendo a mensagens
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Se o bot não responde ao comando /start de novos usuários, clique no botão abaixo para reconfigurar a conexão com o Telegram.
                </p>
                <Button
                  onClick={() => reconfigureWebhookMutation.mutate()}
                  disabled={reconfigureWebhookMutation.isPending}
                  variant="outline"
                  className="w-full"
                >
                  {reconfigureWebhookMutation.isPending ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Reconfigurando...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Reconfigurar Webhook
                    </>
                  )}
                </Button>
                {reconfigureWebhookMutation.isSuccess && (
                  <div className="flex items-center gap-2 text-sm text-emerald-600">
                    <CheckCircle className="h-4 w-4" />
                    Webhook ativo e funcionando!
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Saque
                </CardTitle>
                <CardDescription>
                  Solicite o saque do seu saldo disponível
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Saldo Disponível</Label>
                  <p className="text-2xl font-bold">R$ {(bot.pending_balance || 0).toFixed(2)}</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="withdrawAmount">Valor do Saque (R$)</Label>
                  <Input
                    id="withdrawAmount"
                    type="number"
                    placeholder="Ex: 50.00"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    max={bot.pending_balance || 0}
                    min={10}
                    step="0.01"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pixKey">Chave PIX</Label>
                  <Input
                    id="pixKey"
                    type="text"
                    placeholder="CPF, E-mail, Celular ou Chave Aleatória"
                    value={pixKey}
                    onChange={(e) => setPixKey(e.target.value)}
                  />
                </div>
                <Button
                  onClick={() => withdrawMutation.mutate({ pix_key: pixKey, amount: Number(withdrawAmount) })}
                  disabled={
                    (bot.pending_balance || 0) < 10 || 
                    withdrawMutation.isPending || 
                    !pixKey.trim() ||
                    !withdrawAmount ||
                    Number(withdrawAmount) < 10 ||
                    Number(withdrawAmount) > (bot.pending_balance || 0)
                  }
                >
                  Solicitar Saque
                </Button>
                {(bot.pending_balance || 0) < 10 && (
                  <p className="text-sm text-muted-foreground">Saldo mínimo para saque: R$ 10,00</p>
                )}
                {Number(withdrawAmount) > (bot.pending_balance || 0) && (
                  <p className="text-sm text-destructive">Valor excede o saldo disponível</p>
                )}

                {/* Withdrawal History */}
                {withdrawals && withdrawals.length > 0 && (
                  <div className="pt-4 border-t">
                    <Label className="text-sm font-medium">Saques Recentes</Label>
                    <div className="space-y-2 mt-2">
                      {withdrawals.slice(0, 5).map((w) => (
                        <div key={w.id} className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded">
                          <div className="flex items-center gap-2">
                            {w.status === "pending" && <Clock className="h-4 w-4 text-yellow-500" />}
                            {w.status === "approved" && <CheckCircle className="h-4 w-4 text-emerald-500" />}
                            {w.status === "rejected" && <XCircle className="h-4 w-4 text-destructive" />}
                            <span>R$ {w.amount.toFixed(2)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={w.status === "pending" ? "secondary" : w.status === "approved" ? "default" : "destructive"} className="text-xs">
                              {w.status === "pending" ? "Pendente" : w.status === "approved" ? "Aprovado" : "Rejeitado"}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(w.requested_at), "dd/MM", { locale: ptBR })}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
