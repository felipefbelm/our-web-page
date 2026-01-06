import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Copy, Check, DollarSign, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

interface BotActivationsListProps {
  botId: string;
}

export function BotActivationsList({ botId }: BotActivationsListProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { data: activations, isLoading } = useQuery({
    queryKey: ["admin-bot-activations", botId, search, statusFilter],
    queryFn: async () => {
      let query = supabase
        .from("activations")
        .select("*")
        .eq("source_bot_id", botId)
        .order("created_at", { ascending: false })
        .limit(100);

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter as "cancelled" | "completed" | "expired" | "pending" | "waiting_sms");
      }

      if (search) {
        query = query.or(`service_name.ilike.%${search}%,phone_number.ilike.%${search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  // Fetch activation IDs for bot_sales lookup
  const activationIds = useMemo(() => {
    if (!activations) return [];
    return activations.map((a) => a.id);
  }, [activations]);

  // Fetch bot_sales to get bot_profit for each activation
  const { data: salesMap } = useQuery({
    queryKey: ["admin-bot-activation-sales", activationIds],
    queryFn: async () => {
      if (activationIds.length === 0) return {};
      
      const { data, error } = await supabase
        .from("bot_sales")
        .select("activation_id, bot_profit, price_charged")
        .in("activation_id", activationIds);

      if (error) throw error;
      
      const map: Record<string, { bot_profit: number; price_charged: number }> = {};
      data?.forEach((s) => {
        map[s.activation_id] = { bot_profit: s.bot_profit, price_charged: s.price_charged };
      });
      return map;
    },
    enabled: activationIds.length > 0,
  });

  // Fetch profiles for the user_ids
  const userIds = useMemo(() => {
    if (!activations) return [];
    return [...new Set(activations.map((a) => a.user_id))];
  }, [activations]);

  const { data: profiles } = useQuery({
    queryKey: ["admin-bot-activation-profiles", userIds],
    queryFn: async () => {
      if (userIds.length === 0) return {};
      
      const { data, error } = await supabase
        .from("profiles")
        .select("id, email, full_name, telegram_username")
        .in("id", userIds);

      if (error) throw error;
      
      // Create a map for quick lookup
      const profileMap: Record<string, any> = {};
      data?.forEach((p) => {
        profileMap[p.id] = p;
      });
      return profileMap;
    },
    enabled: userIds.length > 0,
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      completed: { variant: "default", label: "Concluído" },
      pending: { variant: "secondary", label: "Pendente" },
      waiting_sms: { variant: "secondary", label: "Aguardando SMS" },
      cancelled: { variant: "destructive", label: "Cancelado" },
      expired: { variant: "outline", label: "Expirado" },
    };
    const config = variants[status] || { variant: "outline", label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copiado!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getUserDisplay = (userId: string) => {
    const profile = profiles?.[userId];
    if (!profile) return { name: "-", email: "-" };
    return {
      name: profile.full_name || profile.telegram_username || profile.email?.split("@")[0] || "-",
      email: profile.email || "-",
    };
  };

  // Calculate totals - only count completed activations
  const totals = useMemo(() => {
    if (!activations || !salesMap) return { totalSold: 0, totalCommission: 0, completedCount: 0 };
    
    let totalSold = 0;
    let totalCommission = 0;
    let completedCount = 0;
    
    activations.forEach((act) => {
      // Only count completed activations for both sold and commission
      if (act.status === "completed") {
        completedCount++;
        totalSold += Number(act.price) || 0;
        const sale = salesMap[act.id];
        if (sale) {
          totalCommission += Number(sale.bot_profit) || 0;
        }
      }
    });
    
    return { totalSold, totalCommission, completedCount };
  }, [activations, salesMap]);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle>Ativações do Bot</CardTitle>
            <CardDescription>
              {activations?.length || 0} ativação(ões) • {totals.completedCount} concluída(s)
            </CardDescription>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <div className="text-sm">
                <span className="text-muted-foreground">Vendido:</span>{" "}
                <span className="font-mono font-medium">R$ {totals.totalSold.toFixed(2)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-primary/10 rounded-lg px-3 py-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <div className="text-sm">
                <span className="text-muted-foreground">Comissão:</span>{" "}
                <span className="font-mono font-medium text-primary">R$ {totals.totalCommission.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por serviço ou número..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="completed">Concluídos</SelectItem>
              <SelectItem value="pending">Pendentes</SelectItem>
              <SelectItem value="waiting_sms">Aguardando SMS</SelectItem>
              <SelectItem value="cancelled">Cancelados</SelectItem>
              <SelectItem value="expired">Expirados</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : activations && activations.length > 0 ? (
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Serviço</TableHead>
                  <TableHead>Número</TableHead>
                  <TableHead>SMS</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="whitespace-nowrap">Venda / Comissão</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activations.map((act: any) => {
                  const user = getUserDisplay(act.user_id);
                  const sale = salesMap?.[act.id];
                  // Only show commission for completed activations
                  const commission = act.status === "completed" && sale ? Number(sale.bot_profit) : null;

                  return (
                    <TableRow key={act.id}>
                      <TableCell className="font-mono text-sm whitespace-nowrap">
                        {format(new Date(act.created_at), "dd/MM/yy HH:mm", { locale: ptBR })}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{act.service_name}</span>
                      </TableCell>
                      <TableCell>
                        {act.phone_number ? (
                          <button
                            onClick={() => copyToClipboard(act.phone_number, `phone-${act.id}`)}
                            className="font-mono text-sm hover:text-primary flex items-center gap-1"
                          >
                            {act.phone_number}
                            {copiedId === `phone-${act.id}` ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3 opacity-50" />
                            )}
                          </button>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        {act.sms_code ? (
                          <button
                            onClick={() => copyToClipboard(act.sms_code, `sms-${act.id}`)}
                            className="font-mono text-sm hover:text-primary flex items-center gap-1"
                          >
                            {act.sms_code}
                            {copiedId === `sms-${act.id}` ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3 opacity-50" />
                            )}
                          </button>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>{getStatusBadge(act.status)}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        <div className="space-y-0.5">
                          <div className="font-mono">R$ {Number(act.price).toFixed(2)}</div>
                          {act.status === "completed" && (
                            <div className="text-xs text-muted-foreground">
                              Comissão:{" "}
                              <span className="font-mono text-primary">
                                {commission === null ? "-" : `R$ ${commission.toFixed(2)}`}
                              </span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">
            Nenhuma ativação encontrada
          </p>
        )}
      </CardContent>
    </Card>
  );
}
