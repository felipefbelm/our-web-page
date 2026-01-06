import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Bot, 
  CheckCircle, 
  XCircle, 
  Clock,
  Users,
  DollarSign,
  TrendingUp,
  Ban,
  RefreshCw,
  Search,
  UserPlus,
  Wallet,
  Eye
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

interface ResellerBot {
  id: string;
  bot_username: string;
  bot_name: string;
  profit_margin: number;
  status: string;
  is_active: boolean;
  pending_balance: number;
  total_sales: number;
  total_revenue: number;
  requested_at: string;
  approved_at: string | null;
  rejection_reason: string | null;
  owner: {
    email: string;
    full_name: string | null;
  } | null;
}

interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
}

interface WithdrawalRequest {
  id: string;
  bot_id: string;
  user_id: string;
  amount: number;
  pix_key: string;
  status: string;
  rejection_reason: string | null;
  requested_at: string;
  processed_at: string | null;
  bot?: {
    bot_username: string;
    bot_name: string;
  };
  requester?: {
    email: string;
    full_name: string | null;
  };
}

export default function ResellersManagement() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [selectedBot, setSelectedBot] = useState<ResellerBot | null>(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [adminSearch, setAdminSearch] = useState("");
  const [selectedAdminId, setSelectedAdminId] = useState<string | null>(null);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<WithdrawalRequest | null>(null);
  const [withdrawalRejectDialogOpen, setWithdrawalRejectDialogOpen] = useState(false);
  const [withdrawalRejectionReason, setWithdrawalRejectionReason] = useState("");

  // Fetch all bots
  const { data: bots, isLoading } = useQuery({
    queryKey: ["admin-reseller-bots"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("telegram_bots")
        .select(`
          *,
          owner:profiles!telegram_bots_owner_id_fkey(email, full_name)
        `)
        .order("requested_at", { ascending: false });

      if (error) throw error;
      return data as ResellerBot[];
    },
  });

  // Fetch all withdrawal requests
  const { data: withdrawals, isLoading: loadingWithdrawals } = useQuery({
    queryKey: ["admin-withdrawals"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("withdrawal_requests")
        .select("*")
        .order("requested_at", { ascending: false });

      if (error) throw error;

      // Fetch bot info and requester info
      const botIds = [...new Set(data.map(w => w.bot_id))];
      const userIds = [...new Set(data.map(w => w.user_id))];

      const [{ data: bots }, { data: users }] = await Promise.all([
        supabase.from("telegram_bots").select("id, bot_username, bot_name").in("id", botIds),
        supabase.from("profiles").select("id, email, full_name").in("id", userIds)
      ]);

      const botMap = new Map(bots?.map(b => [b.id, b]) || []);
      const userMap = new Map(users?.map(u => [u.id, u]) || []);

      return data.map(w => ({
        ...w,
        bot: botMap.get(w.bot_id),
        requester: userMap.get(w.user_id),
      })) as WithdrawalRequest[];
    },
  });

  // Search users for admin selection
  const { data: searchResults, isLoading: searchLoading } = useQuery({
    queryKey: ["admin-user-search", adminSearch],
    queryFn: async () => {
      if (!adminSearch || adminSearch.length < 3) return [];
      
      const { data, error } = await supabase
        .from("profiles")
        .select("id, email, full_name")
        .or(`email.ilike.%${adminSearch}%,full_name.ilike.%${adminSearch}%`)
        .limit(5);

      if (error) throw error;
      return data as UserProfile[];
    },
    enabled: adminSearch.length >= 3,
  });

  // Manage bot mutation
  const manageBotMutation = useMutation({
    mutationFn: async ({ 
      action, 
      bot_id, 
      rejection_reason,
      admin_user_id 
    }: { 
      action: string; 
      bot_id: string; 
      rejection_reason?: string;
      admin_user_id?: string;
    }) => {
      const { data: result, error } = await supabase.functions.invoke("admin-manage-reseller", {
        body: { action, bot_id, rejection_reason, admin_user_id },
      });
      if (error) throw error;
      if (result.error) throw new Error(result.error);
      return result;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["admin-reseller-bots"] });
      setRejectDialogOpen(false);
      setApproveDialogOpen(false);
      setRejectionReason("");
      setAdminSearch("");
      setSelectedAdminId(null);
      setSelectedBot(null);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  // Process withdrawal mutation
  const processWithdrawalMutation = useMutation({
    mutationFn: async ({ withdrawal_id, action, rejection_reason }: { withdrawal_id: string; action: string; rejection_reason?: string }) => {
      const { data: result, error } = await supabase.functions.invoke("admin-process-withdrawal", {
        body: { withdrawal_id, action, rejection_reason },
      });
      if (error) throw error;
      if (result.error) throw new Error(result.error);
      return result;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["admin-withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["admin-reseller-bots"] });
      setWithdrawalRejectDialogOpen(false);
      setWithdrawalRejectionReason("");
      setSelectedWithdrawal(null);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const pendingBots = bots?.filter((b) => b.status === "pending") || [];
  const approvedBots = bots?.filter((b) => b.status === "approved") || [];
  const otherBots = bots?.filter((b) => !["pending", "approved"].includes(b.status)) || [];

  const pendingWithdrawals = withdrawals?.filter(w => w.status === "pending") || [];
  const processedWithdrawals = withdrawals?.filter(w => w.status !== "pending") || [];
  const totalPendingAmount = pendingWithdrawals.reduce((acc, w) => acc + w.amount, 0);

  const totalRevenue = approvedBots.reduce((acc, b) => acc + (b.total_revenue || 0), 0);
  const totalSales = approvedBots.reduce((acc, b) => acc + (b.total_sales || 0), 0);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-emerald-500"><CheckCircle className="h-3 w-3 mr-1" />Aprovado</Badge>;
      case "pending":
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pendente</Badge>;
      case "rejected":
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejeitado</Badge>;
      case "suspended":
        return <Badge variant="outline"><Ban className="h-3 w-3 mr-1" />Suspenso</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleApproveClick = (bot: ResellerBot) => {
    setSelectedBot(bot);
    setSelectedAdminId(null);
    setAdminSearch("");
    setApproveDialogOpen(true);
  };

  const handleApproveConfirm = () => {
    if (selectedBot) {
      manageBotMutation.mutate({
        action: "approve",
        bot_id: selectedBot.id,
        admin_user_id: selectedAdminId || undefined,
      });
    }
  };

  const renderBotActions = (bot: ResellerBot) => (
    <div className="flex gap-2">
      <Button
        size="sm"
        variant="outline"
        onClick={() => navigate(`/admin/resellers/${bot.id}`)}
      >
        <Eye className="h-4 w-4" />
      </Button>
      {bot.status === "pending" && (
        <>
          <Button
            size="sm"
            variant="default"
            onClick={() => handleApproveClick(bot)}
            disabled={manageBotMutation.isPending}
          >
            <CheckCircle className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => {
              setSelectedBot(bot);
              setRejectDialogOpen(true);
            }}
            disabled={manageBotMutation.isPending}
          >
            <XCircle className="h-4 w-4" />
          </Button>
        </>
      )}
      {bot.status === "approved" && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => manageBotMutation.mutate({ action: "suspend", bot_id: bot.id })}
          disabled={manageBotMutation.isPending}
        >
          <Ban className="h-4 w-4" />
        </Button>
      )}
      {bot.status === "suspended" && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => manageBotMutation.mutate({ action: "reactivate", bot_id: bot.id })}
          disabled={manageBotMutation.isPending}
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
      )}
    </div>
  );

  const BotTable = ({ data }: { data: ResellerBot[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Bot</TableHead>
          <TableHead>Proprietário</TableHead>
          <TableHead>Margem</TableHead>
          <TableHead>Vendas</TableHead>
          <TableHead>Saldo</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Solicitado</TableHead>
          <TableHead>Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((bot) => (
          <TableRow key={bot.id}>
            <TableCell>
              <div>
                <p className="font-medium">@{bot.bot_username}</p>
                <p className="text-sm text-muted-foreground">{bot.bot_name}</p>
              </div>
            </TableCell>
            <TableCell>
              <div>
                <p className="text-sm">{bot.owner?.full_name || "-"}</p>
                <p className="text-xs text-muted-foreground">{bot.owner?.email}</p>
              </div>
            </TableCell>
            <TableCell>{bot.profit_margin}%</TableCell>
            <TableCell>{bot.total_sales}</TableCell>
            <TableCell>R$ {(bot.pending_balance || 0).toFixed(2)}</TableCell>
            <TableCell>{getStatusBadge(bot.status)}</TableCell>
            <TableCell>{format(new Date(bot.requested_at), "dd/MM/yy", { locale: ptBR })}</TableCell>
            <TableCell>{renderBotActions(bot)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Bot className="h-7 w-7" />
              Gerenciar Revendedores
            </h1>
            <p className="text-muted-foreground">Aprove e gerencie bots de revenda</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-yellow-500/10">
                  <Clock className="h-5 w-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pendentes</p>
                  <p className="text-2xl font-bold">{pendingBots.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-500/10">
                  <Users className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ativos</p>
                  <p className="text-2xl font-bold">{approvedBots.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <TrendingUp className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Vendas Totais</p>
                  <p className="text-2xl font-bold">{totalSales}</p>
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
                  <p className="text-sm text-muted-foreground">Receita Total</p>
                  <p className="text-2xl font-bold">R$ {totalRevenue.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList>
            <TabsTrigger value="pending" className="gap-2">
              <Clock className="h-4 w-4" />
              Pendentes ({pendingBots.length})
            </TabsTrigger>
            <TabsTrigger value="approved" className="gap-2">
              <CheckCircle className="h-4 w-4" />
              Aprovados ({approvedBots.length})
            </TabsTrigger>
            <TabsTrigger value="other" className="gap-2">
              <XCircle className="h-4 w-4" />
              Outros ({otherBots.length})
            </TabsTrigger>
            <TabsTrigger value="withdrawals" className="gap-2">
              <Wallet className="h-4 w-4" />
              Saques ({pendingWithdrawals.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <Card>
              <CardHeader>
                <CardTitle>Solicitações Pendentes</CardTitle>
                <CardDescription>Bots aguardando sua aprovação</CardDescription>
              </CardHeader>
              <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : pendingBots.length > 0 ? (
                <BotTable data={pendingBots} />
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  Nenhuma solicitação pendente
                </p>
              )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="approved">
            <Card>
              <CardHeader>
                <CardTitle>Revendedores Ativos</CardTitle>
                <CardDescription>Bots aprovados e funcionando</CardDescription>
              </CardHeader>
            <CardContent>
              {approvedBots.length > 0 ? (
                <BotTable data={approvedBots} />
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  Nenhum revendedor ativo
                </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="other">
            <Card>
              <CardHeader>
                <CardTitle>Outros</CardTitle>
                <CardDescription>Bots rejeitados ou suspensos</CardDescription>
              </CardHeader>
            <CardContent>
              {otherBots.length > 0 ? (
                <BotTable data={otherBots} />
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  Nenhum bot nesta categoria
                </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Withdrawals Tab */}
          <TabsContent value="withdrawals">
            <div className="space-y-4">
              {/* Pending Amount Summary */}
              {pendingWithdrawals.length > 0 && (
                <Card className="border-yellow-500/20 bg-yellow-500/5">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-yellow-500/10">
                        <Wallet className="h-5 w-5 text-yellow-500" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total Pendente</p>
                        <p className="text-2xl font-bold">R$ {totalPendingAmount.toFixed(2)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Pending Withdrawals */}
              <Card>
                <CardHeader>
                  <CardTitle>Saques Pendentes</CardTitle>
                  <CardDescription>Solicitações aguardando aprovação</CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingWithdrawals ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : pendingWithdrawals.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Bot</TableHead>
                          <TableHead>Solicitante</TableHead>
                          <TableHead>Valor</TableHead>
                          <TableHead>Chave PIX</TableHead>
                          <TableHead>Data</TableHead>
                          <TableHead>Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingWithdrawals.map((w) => (
                          <TableRow key={w.id}>
                            <TableCell>
                              <p className="font-medium">@{w.bot?.bot_username}</p>
                              <p className="text-xs text-muted-foreground">{w.bot?.bot_name}</p>
                            </TableCell>
                            <TableCell>
                              <p className="text-sm">{w.requester?.full_name || "-"}</p>
                              <p className="text-xs text-muted-foreground">{w.requester?.email}</p>
                            </TableCell>
                            <TableCell>
                              <p className="font-bold text-emerald-600">R$ {w.amount.toFixed(2)}</p>
                            </TableCell>
                            <TableCell>
                              <p className="text-sm font-mono max-w-[150px] truncate" title={w.pix_key}>
                                {w.pix_key}
                              </p>
                            </TableCell>
                            <TableCell>
                              {format(new Date(w.requested_at), "dd/MM HH:mm", { locale: ptBR })}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={() => processWithdrawalMutation.mutate({ withdrawal_id: w.id, action: "approve" })}
                                  disabled={processWithdrawalMutation.isPending}
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => {
                                    setSelectedWithdrawal(w);
                                    setWithdrawalRejectDialogOpen(true);
                                  }}
                                  disabled={processWithdrawalMutation.isPending}
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      Nenhum saque pendente
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Processed Withdrawals History */}
              {processedWithdrawals.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Histórico de Saques</CardTitle>
                    <CardDescription>Saques aprovados e rejeitados</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Bot</TableHead>
                          <TableHead>Valor</TableHead>
                          <TableHead>PIX</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Data</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {processedWithdrawals.slice(0, 20).map((w) => (
                          <TableRow key={w.id}>
                            <TableCell>@{w.bot?.bot_username}</TableCell>
                            <TableCell>R$ {w.amount.toFixed(2)}</TableCell>
                            <TableCell className="font-mono text-xs max-w-[120px] truncate">{w.pix_key}</TableCell>
                            <TableCell>
                              <Badge variant={w.status === "approved" ? "default" : "destructive"}>
                                {w.status === "approved" ? "Aprovado" : "Rejeitado"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {w.processed_at && format(new Date(w.processed_at), "dd/MM HH:mm", { locale: ptBR })}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Approve Dialog */}
      <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Aprovar Bot e Definir Admin
            </DialogTitle>
            <DialogDescription>
              Defina quem será o administrador do bot @{selectedBot?.bot_username}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Buscar usuário (email ou nome)</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Digite pelo menos 3 caracteres..."
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {/* Search results */}
            {searchLoading && (
              <div className="flex justify-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              </div>
            )}

            {searchResults && searchResults.length > 0 && (
              <div className="border rounded-lg divide-y">
                {searchResults.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => {
                      setSelectedAdminId(user.id);
                      setAdminSearch(user.email);
                    }}
                    className={`w-full p-3 text-left hover:bg-muted/50 transition-colors ${
                      selectedAdminId === user.id ? "bg-primary/10" : ""
                    }`}
                  >
                    <p className="font-medium">{user.full_name || "Sem nome"}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </button>
                ))}
              </div>
            )}

            {selectedAdminId && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                <p className="text-sm text-emerald-600 dark:text-emerald-400">
                  Admin selecionado: <strong>{adminSearch}</strong>
                </p>
              </div>
            )}

            {!selectedAdminId && adminSearch.length < 3 && (
              <p className="text-sm text-muted-foreground">
                Se não selecionar, o proprietário do bot será o admin padrão.
              </p>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleApproveConfirm}
              disabled={manageBotMutation.isPending}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Aprovar Bot
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeitar Solicitação</DialogTitle>
            <DialogDescription>
              Informe o motivo da rejeição para @{selectedBot?.bot_username}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Motivo da rejeição..."
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (selectedBot) {
                  manageBotMutation.mutate({
                    action: "reject",
                    bot_id: selectedBot.id,
                    rejection_reason: rejectionReason,
                  });
                }
              }}
              disabled={manageBotMutation.isPending}
            >
              Rejeitar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Withdrawal Reject Dialog */}
      <Dialog open={withdrawalRejectDialogOpen} onOpenChange={setWithdrawalRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeitar Saque</DialogTitle>
            <DialogDescription>
              Informe o motivo da rejeição do saque de R$ {selectedWithdrawal?.amount.toFixed(2)}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={withdrawalRejectionReason}
            onChange={(e) => setWithdrawalRejectionReason(e.target.value)}
            placeholder="Motivo da rejeição..."
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setWithdrawalRejectDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (selectedWithdrawal) {
                  processWithdrawalMutation.mutate({
                    withdrawal_id: selectedWithdrawal.id,
                    action: "reject",
                    rejection_reason: withdrawalRejectionReason,
                  });
                }
              }}
              disabled={processWithdrawalMutation.isPending}
            >
              Rejeitar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
