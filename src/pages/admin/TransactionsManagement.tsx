import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { DataTable } from "@/components/admin/DataTable";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Eye, DollarSign } from "lucide-react";
import { TransactionDetailsDialog } from "@/components/admin/TransactionDetailsDialog";
import { RefundTransactionDialog } from "@/components/admin/RefundTransactionDialog";

interface Transaction {
  id: string;
  type: string;
  amount: number;
  status: string;
  payment_method: string | null;
  description: string | null;
  created_at: string;
  completed_at: string | null;
  payment_id: string | null;
  metadata: any;
  source_bot_id: string | null;
  profiles: { full_name: string | null; email: string } | null;
  bot_info: { bot_name: string; bot_username: string } | null;
}

export default function TransactionsManagement() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);

  useEffect(() => {
    fetchTransactions();

    // Realtime updates
    const channel = supabase
      .channel("transactions-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "transactions",
        },
        () => {
          fetchTransactions();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    let filtered = transactions;

    if (typeFilter !== "all") {
      filtered = filtered.filter((t) => t.type === typeFilter);
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((t) => t.status === statusFilter);
    }

    setFilteredTransactions(filtered);
  }, [typeFilter, statusFilter, transactions]);

  const fetchTransactions = async () => {
    try {
      // Fetch transactions with limit for performance
      const { data, error } = await supabase
        .from("transactions")
        .select(`
          id,
          type,
          amount,
          status,
          payment_method,
          description,
          created_at,
          completed_at,
          payment_id,
          metadata,
          source_bot_id,
          user_id
        `)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;

      if (!data || data.length === 0) {
        setTransactions([]);
        return;
      }

      // Batch fetch profiles
      const userIds = [...new Set(data.map(t => t.user_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", userIds);

      const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

      // Batch fetch bots
      const botIds = [...new Set(data.filter(t => t.source_bot_id).map(t => t.source_bot_id))];
      let botMap = new Map();
      if (botIds.length > 0) {
        const { data: bots } = await supabase
          .from("telegram_bots")
          .select("id, bot_name, bot_username")
          .in("id", botIds);
        botMap = new Map(bots?.map(b => [b.id, b]) || []);
      }

      // Merge data
      const transactionsWithDetails = data.map(t => ({
        ...t,
        profiles: profileMap.get(t.user_id) || null,
        bot_info: t.source_bot_id ? botMap.get(t.source_bot_id) || null : null,
      }));

      setTransactions(transactionsWithDetails);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      toast.error("Erro ao carregar transações");
    } finally {
      setLoading(false);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "recharge":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "activation":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "refund":
        return "bg-purple-500/10 text-purple-500 border-purple-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case "recharge":
        return "Recarga";
      case "activation":
        return "Ativação";
      case "refund":
        return "Reembolso";
      default:
        return type;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "failed":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Concluído";
      case "pending":
        return "Pendente";
      case "failed":
        return "Falhado";
      default:
        return status;
    }
  };

  const canRefund = (transaction: Transaction) => {
    return transaction.type === "activation" && transaction.status === "completed";
  };

  const columns = [
    {
      key: "user",
      header: "Usuário",
      render: (transaction: Transaction) =>
        transaction.profiles?.full_name || transaction.profiles?.email || "-",
    },
    {
      key: "type",
      header: "Tipo",
      render: (transaction: Transaction) => (
        <Badge className={getTypeColor(transaction.type)} variant="outline">
          {getTypeText(transaction.type)}
        </Badge>
      ),
    },
    {
      key: "amount",
      header: "Valor",
      render: (transaction: Transaction) => (
        <span className="font-mono text-primary font-medium">
          R$ {Number(transaction.amount).toFixed(2)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (transaction: Transaction) => (
        <Badge className={getStatusColor(transaction.status)} variant="outline">
          {getStatusText(transaction.status)}
        </Badge>
      ),
    },
    {
      key: "origin",
      header: "Origem",
      render: (transaction: Transaction) => (
        transaction.source_bot_id && transaction.bot_info ? (
          <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20" variant="outline">
            @{transaction.bot_info.bot_username}
          </Badge>
        ) : (
          <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20" variant="outline">
            Site
          </Badge>
        )
      ),
    },
    {
      key: "payment_method",
      header: "Método",
      render: (transaction: Transaction) => transaction.payment_method || "-",
    },
    {
      key: "description",
      header: "Descrição",
      render: (transaction: Transaction) => (
        <span className="text-sm text-muted-foreground truncate max-w-[200px] block">
          {transaction.description || "-"}
        </span>
      ),
    },
    {
      key: "created_at",
      header: "Data",
      render: (transaction: Transaction) =>
        format(new Date(transaction.created_at), "dd/MM/yy HH:mm", { locale: ptBR }),
    },
    {
      key: "actions",
      header: "Ações",
      render: (transaction: Transaction) => (
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setSelectedTransaction(transaction);
              setDetailsOpen(true);
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
          {canRefund(transaction) && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setSelectedTransaction(transaction);
                setRefundOpen(true);
              }}
            >
              <DollarSign className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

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
        <div>
          <h2 className="text-2xl font-bold">Gestão de Transações</h2>
          <p className="text-muted-foreground">
            Visualize todas as transações financeiras da plataforma
          </p>
        </div>

        <div className="flex gap-4">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Tipos</SelectItem>
              <SelectItem value="recharge">Recarga</SelectItem>
              <SelectItem value="activation">Ativação</SelectItem>
              <SelectItem value="refund">Reembolso</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Status</SelectItem>
              <SelectItem value="completed">Concluído</SelectItem>
              <SelectItem value="pending">Pendente</SelectItem>
              <SelectItem value="failed">Falhado</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DataTable
          data={filteredTransactions}
          columns={columns}
          searchPlaceholder="Buscar por usuário, tipo ou descrição..."
        />
      </div>

      <TransactionDetailsDialog
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        transaction={selectedTransaction}
      />

      <RefundTransactionDialog
        open={refundOpen}
        onOpenChange={setRefundOpen}
        transaction={selectedTransaction}
        onSuccess={fetchTransactions}
      />
    </AdminLayout>
  );
}
