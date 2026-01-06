import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Wallet,
  TrendingUp,
  Phone,
  Plus,
  Minus,
  RefreshCw,
  DollarSign,
  ShoppingCart,
  Activity,
  Bot,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface User {
  id: string;
  email: string;
  full_name: string | null;
  balance: number;
  created_at: string;
  unique_id: number | null;
}

interface Transaction {
  id: string;
  type: string;
  amount: number;
  status: string;
  description: string | null;
  created_at: string;
  payment_method: string | null;
  metadata: any;
}

interface Activation {
  id: string;
  service_name: string;
  service_code: string;
  phone_number: string | null;
  sms_code: string | null;
  status: string;
  price: number;
  created_at: string;
  completed_at: string | null;
}

interface ActionLog {
  id: string;
  action_type: string;
  ip_address: string | null;
  user_agent: string | null;
  action_data: any;
  timestamp: string;
}

interface BotBalance {
  bot_id: string;
  bot_username: string;
  bot_name: string;
  balance: number;
}

interface UserDetailsDialogProps {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBalanceUpdated: () => void;
}

export function UserDetailsDialog({ user, open, onOpenChange, onBalanceUpdated }: UserDetailsDialogProps) {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activations, setActivations] = useState<Activation[]>([]);
  const [actionLogs, setActionLogs] = useState<ActionLog[]>([]);
  const [botBalances, setBotBalances] = useState<BotBalance[]>([]);
  const [adjustAmount, setAdjustAmount] = useState("");
  const [selectedBalanceType, setSelectedBalanceType] = useState<string>("global");
  const [stats, setStats] = useState({
    totalSpent: 0,
    totalRecharged: 0,
    totalActivations: 0,
    successRate: 0,
  });
  useEffect(() => {
    if (user && open) {
      fetchUserData();
    }
  }, [user, open]);

  const fetchUserData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Fetch transactions
      const { data: transData } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      // Fetch activations
      const { data: actData } = await supabase
        .from("activations")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      // Fetch action logs
      const { data: logsData } = await supabase
        .from("action_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("timestamp", { ascending: false })
        .limit(100);

      // Fetch bot-specific balances with bot info
      const { data: botBalancesData } = await supabase
        .from("user_bot_balances")
        .select(`
          bot_id,
          balance,
          telegram_bots (
            bot_username,
            bot_name
          )
        `)
        .eq("user_id", user.id);

      // Also fetch the user's source_bot_id from profile to show the bot they registered with
      const { data: profileData } = await supabase
        .from("profiles")
        .select("source_bot_id")
        .eq("id", user.id)
        .single();

      const formattedBotBalances: BotBalance[] = (botBalancesData || []).map((bb: any) => ({
        bot_id: bb.bot_id,
        balance: bb.balance,
        bot_username: bb.telegram_bots?.bot_username || "unknown",
        bot_name: bb.telegram_bots?.bot_name || "Bot Desconhecido",
      }));

      // If user has source_bot_id but no balance record for that bot, add it with balance 0
      if (profileData?.source_bot_id) {
        const hasSourceBotBalance = formattedBotBalances.some(bb => bb.bot_id === profileData.source_bot_id);
        if (!hasSourceBotBalance) {
          // Fetch the source bot info
          const { data: sourceBotData } = await supabase
            .from("telegram_bots")
            .select("bot_username, bot_name")
            .eq("id", profileData.source_bot_id)
            .single();
          
          if (sourceBotData) {
            formattedBotBalances.unshift({
              bot_id: profileData.source_bot_id,
              balance: 0,
              bot_username: sourceBotData.bot_username,
              bot_name: sourceBotData.bot_name,
            });
          }
        }
      }

      setTransactions(transData || []);
      setActivations(actData || []);
      setActionLogs(logsData || []);
      setBotBalances(formattedBotBalances);

      // Calculate stats - Total Gasto = apenas ativações completadas
      const spent = actData?.filter(a => a.status === "completed")
        .reduce((sum, a) => sum + Number(a.price), 0) || 0;
      
      const recharged = transData?.filter(t => t.type === "recharge" && t.status === "completed")
        .reduce((sum, t) => sum + Number(t.amount), 0) || 0;
      
      const totalAct = actData?.length || 0;
      const completedAct = actData?.filter(a => a.status === "completed").length || 0;
      const successRate = totalAct > 0 ? (completedAct / totalAct) * 100 : 0;

      setStats({
        totalSpent: spent,
        totalRecharged: recharged,
        totalActivations: totalAct,
        successRate,
      });
    } catch (error) {
      console.error("Error fetching user data:", error);
      toast.error("Erro ao carregar dados do usuário");
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustBalance = async (add: boolean) => {
    if (!user || !adjustAmount) return;

    const amount = parseFloat(adjustAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Digite um valor válido");
      return;
    }

    const isGlobal = selectedBalanceType === "global";
    const botId = isGlobal ? null : selectedBalanceType;
    const selectedBot = botBalances.find(b => b.bot_id === botId);
    const balanceLabel = isGlobal ? "global" : `do bot @${selectedBot?.bot_username}`;

    try {
      const { error } = await supabase.functions.invoke("admin-adjust-balance", {
        body: {
          user_id: user.id,
          amount: add ? amount : -amount,
          description: add 
            ? `Ajuste manual de saldo ${balanceLabel} (adição)` 
            : `Ajuste manual de saldo ${balanceLabel} (remoção)`,
          bot_id: botId,
        },
      });

      if (error) throw error;

      toast.success(`Saldo ${balanceLabel} ${add ? "adicionado" : "removido"} com sucesso`);
      setAdjustAmount("");
      fetchUserData();
      onBalanceUpdated();
    } catch (error: any) {
      console.error("Error adjusting balance:", error);
      toast.error(error.message || "Erro ao ajustar saldo");
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      completed: { variant: "default", label: "Concluído" },
      pending: { variant: "secondary", label: "Pendente" },
      failed: { variant: "destructive", label: "Falhou" },
      cancelled: { variant: "destructive", label: "Cancelado" },
      waiting_sms: { variant: "secondary", label: "Aguardando SMS" },
      expired: { variant: "outline", label: "Expirado" },
    };
    
    const config = variants[status] || { variant: "outline", label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "recharge": return <DollarSign className="h-4 w-4" />;
      case "purchase": return <ShoppingCart className="h-4 w-4" />;
      case "refund": return <RefreshCw className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  if (!user) return null;

  const initials = user.full_name
    ? user.full_name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : user.email[0].toUpperCase();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-4xl overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg bg-primary text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
          <div className="flex-1">
              <SheetTitle className="text-2xl">{user.full_name || "Sem nome"}</SheetTitle>
              <SheetDescription className="text-base">{user.email}</SheetDescription>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className="font-mono">#{user.unique_id}</Badge>
                <Badge className="font-mono text-base px-3 py-1">
                  Saldo Atual: R$ {Number(user.balance).toFixed(2)}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Desde {format(new Date(user.created_at), "dd/MM/yyyy", { locale: ptBR })}
                </span>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={fetchUserData}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </SheetHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 my-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4" />
                    Total Gasto
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">R$ {stats.totalSpent.toFixed(2)}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Wallet className="h-4 w-4" />
                    Total Recarregado
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">R$ {stats.totalRecharged.toFixed(2)}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Total Ativações
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalActivations}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Taxa de Sucesso
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.successRate.toFixed(0)}%</div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="transactions" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="transactions">Transações</TabsTrigger>
                <TabsTrigger value="activations">Ativações</TabsTrigger>
                <TabsTrigger value="logs">Logs</TabsTrigger>
                <TabsTrigger value="actions">Ações Admin</TabsTrigger>
              </TabsList>

              <TabsContent value="transactions" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Histórico de Transações</CardTitle>
                    <CardDescription>
                      {transactions.length} transação(ões) registrada(s)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Data</TableHead>
                            <TableHead>Tipo</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Descrição</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {transactions.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={5} className="text-center text-muted-foreground">
                                Nenhuma transação encontrada
                              </TableCell>
                            </TableRow>
                          ) : (
                            transactions.map((trans) => (
                              <TableRow key={trans.id}>
                                <TableCell className="font-mono text-sm">
                                  {format(new Date(trans.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    {getTypeIcon(trans.type)}
                                    <span className="capitalize">{trans.type}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="font-mono">
                                  R$ {Number(trans.amount).toFixed(2)}
                                </TableCell>
                                <TableCell>{getStatusBadge(trans.status)}</TableCell>
                                <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                                  {trans.description || "-"}
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="activations" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Histórico de Ativações</CardTitle>
                    <CardDescription>
                      {activations.length} ativação(ões) registrada(s)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Data</TableHead>
                            <TableHead>Serviço</TableHead>
                            <TableHead>Número</TableHead>
                            <TableHead>SMS</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Preço</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {activations.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={6} className="text-center text-muted-foreground">
                                Nenhuma ativação encontrada
                              </TableCell>
                            </TableRow>
                          ) : (
                            activations.map((act) => (
                              <TableRow key={act.id}>
                                <TableCell className="font-mono text-sm">
                                  {format(new Date(act.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <div className="font-medium">{act.service_name}</div>
                                    <div className="text-xs text-muted-foreground">{act.service_code}</div>
                                  </div>
                                </TableCell>
                                <TableCell className="font-mono">
                                  {act.phone_number || "-"}
                                </TableCell>
                                <TableCell className="font-mono text-sm">
                                  {act.sms_code || "-"}
                                </TableCell>
                                <TableCell>{getStatusBadge(act.status)}</TableCell>
                                <TableCell className="font-mono">
                                  R$ {Number(act.price).toFixed(2)}
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="logs" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Logs de Atividade</CardTitle>
                    <CardDescription>
                      {actionLogs.length} ação(ões) registrada(s)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Data/Hora</TableHead>
                            <TableHead>Ação</TableHead>
                            <TableHead>IP</TableHead>
                            <TableHead>User Agent</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {actionLogs.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={4} className="text-center text-muted-foreground">
                                Nenhum log encontrado
                              </TableCell>
                            </TableRow>
                          ) : (
                            actionLogs.map((log) => (
                              <TableRow key={log.id}>
                                <TableCell className="font-mono text-sm">
                                  {format(new Date(log.timestamp), "dd/MM/yyyy HH:mm:ss", { locale: ptBR })}
                                </TableCell>
                                <TableCell>
                                  <Badge variant="outline">{log.action_type}</Badge>
                                </TableCell>
                                <TableCell className="font-mono text-xs">
                                  {log.ip_address || "-"}
                                </TableCell>
                                <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                                  {log.user_agent || "-"}
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="actions" className="space-y-4">
                {/* Show all balances */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Wallet className="h-5 w-5" />
                      Saldos do Usuário
                    </CardTitle>
                    <CardDescription>
                      Saldo global e saldos em bots de revendedores
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border">
                        <div className="flex items-center gap-2">
                          <Wallet className="h-4 w-4 text-primary" />
                          <span className="font-medium">Saldo Global (Site)</span>
                        </div>
                        <span className="font-mono font-bold text-lg">
                          R$ {Number(user.balance).toFixed(2)}
                        </span>
                      </div>
                      
                      {botBalances.length > 0 && (
                        <>
                          <Separator />
                          <p className="text-sm text-muted-foreground">Saldos em Bots de Revendedores:</p>
                          {botBalances.map((bb) => (
                            <div key={bb.bot_id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border">
                              <div className="flex items-center gap-2">
                                <Bot className="h-4 w-4 text-blue-500" />
                                <div>
                                  <span className="font-medium">{bb.bot_name}</span>
                                  <span className="text-xs text-muted-foreground ml-2">@{bb.bot_username}</span>
                                </div>
                              </div>
                              <span className="font-mono font-bold text-lg">
                                R$ {Number(bb.balance).toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Adjust balance */}
                <Card>
                  <CardHeader>
                    <CardTitle>Ajustar Saldo do Usuário</CardTitle>
                    <CardDescription>
                      Adicione ou remova saldo manualmente (global ou em bot específico)
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Selecionar Saldo</Label>
                      <Select value={selectedBalanceType} onValueChange={setSelectedBalanceType}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione qual saldo ajustar" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="global">
                            <div className="flex items-center gap-2">
                              <Wallet className="h-4 w-4" />
                              Saldo Global (Site) - R$ {Number(user.balance).toFixed(2)}
                            </div>
                          </SelectItem>
                          {botBalances.map((bb) => (
                            <SelectItem key={bb.bot_id} value={bb.bot_id}>
                              <div className="flex items-center gap-2">
                                <Bot className="h-4 w-4" />
                                @{bb.bot_username} - R$ {Number(bb.balance).toFixed(2)}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="amount">Valor (R$)</Label>
                      <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={adjustAmount}
                        onChange={(e) => setAdjustAmount(e.target.value)}
                      />
                    </div>
                    <Separator />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleAdjustBalance(true)}
                        className="flex-1"
                        disabled={!adjustAmount}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Adicionar Saldo
                      </Button>
                      <Button
                        onClick={() => handleAdjustBalance(false)}
                        variant="destructive"
                        className="flex-1"
                        disabled={!adjustAmount}
                      >
                        <Minus className="h-4 w-4 mr-2" />
                        Remover Saldo
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
