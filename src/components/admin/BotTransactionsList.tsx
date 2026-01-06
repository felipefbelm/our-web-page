import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, DollarSign, ShoppingCart, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface BotTransactionsListProps {
  botId: string;
}

export function BotTransactionsList({ botId }: BotTransactionsListProps) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: transactions, isLoading } = useQuery({
    queryKey: ["admin-bot-transactions", botId, typeFilter, statusFilter],
    queryFn: async () => {
      let query = supabase
        .from("transactions")
        .select(`
          id,
          created_at,
          type,
          amount,
          status,
          description,
          user_id
        `)
        .eq("source_bot_id", botId)
        .order("created_at", { ascending: false })
        .limit(50);

      if (typeFilter !== "all") {
        query = query.eq("type", typeFilter as "purchase" | "recharge" | "refund");
      }

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter as "cancelled" | "completed" | "failed" | "pending");
      }

      const { data, error } = await query;
      if (error) throw error;
      
      // Fetch user info only for the transactions we need
      if (data && data.length > 0) {
        const userIds = [...new Set(data.map(t => t.user_id))];
        const { data: users } = await supabase
          .from("profiles")
          .select("id, email, full_name")
          .in("id", userIds);
        
        const userMap = new Map(users?.map(u => [u.id, u]) || []);
        return data.map(t => ({ ...t, user: userMap.get(t.user_id) || null }));
      }
      
      return data || [];
    },
    staleTime: 30000, // 30 seconds
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      completed: { variant: "default", label: "Concluído" },
      pending: { variant: "secondary", label: "Pendente" },
      failed: { variant: "destructive", label: "Falhou" },
      cancelled: { variant: "destructive", label: "Cancelado" },
    };
    const config = variants[status] || { variant: "outline", label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "recharge": return <DollarSign className="h-4 w-4 text-emerald-500" />;
      case "purchase": return <ShoppingCart className="h-4 w-4 text-blue-500" />;
      case "refund": return <RefreshCw className="h-4 w-4 text-yellow-500" />;
      default: return null;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "recharge": return "Recarga";
      case "purchase": return "Compra";
      case "refund": return "Reembolso";
      default: return type;
    }
  };

  // Calculate totals
  const totals = transactions?.reduce((acc, t) => {
    if (t.status === "completed") {
      if (t.type === "recharge") acc.recharges += Number(t.amount);
      if (t.type === "purchase") acc.purchases += Number(t.amount);
      if (t.type === "refund") acc.refunds += Number(t.amount);
    }
    return acc;
  }, { recharges: 0, purchases: 0, refunds: 0 }) || { recharges: 0, purchases: 0, refunds: 0 };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transações do Bot</CardTitle>
        <CardDescription>
          {transactions?.length || 0} transação(ões) | 
          Recargas: R$ {totals.recharges.toFixed(2)} | 
          Compras: R$ {totals.purchases.toFixed(2)} | 
          Reembolsos: R$ {totals.refunds.toFixed(2)}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por descrição..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="recharge">Recargas</SelectItem>
              <SelectItem value="purchase">Compras</SelectItem>
              <SelectItem value="refund">Reembolsos</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="completed">Concluídos</SelectItem>
              <SelectItem value="pending">Pendentes</SelectItem>
              <SelectItem value="failed">Falhou</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : transactions && transactions.length > 0 ? (
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Descrição</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((trans: any) => (
                  <TableRow key={trans.id}>
                    <TableCell className="font-mono text-sm whitespace-nowrap">
                      {format(new Date(trans.created_at), "dd/MM/yy HH:mm", { locale: ptBR })}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">{trans.user?.full_name || "-"}</p>
                        <p className="text-xs text-muted-foreground">{trans.user?.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getTypeIcon(trans.type)}
                        <span>{getTypeLabel(trans.type)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono">
                      <span className={trans.type === "refund" ? "text-yellow-500" : trans.type === "recharge" ? "text-emerald-500" : ""}>
                        R$ {Number(trans.amount).toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell>{getStatusBadge(trans.status)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                      {trans.description || "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">
            Nenhuma transação encontrada
          </p>
        )}
      </CardContent>
    </Card>
  );
}
