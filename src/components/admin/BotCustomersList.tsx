import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Wallet, Eye } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { BotBalanceAdjustDialog } from "./BotBalanceAdjustDialog";
import { UserDetailsDialog } from "./UserDetailsDialog";

interface Customer {
  id: string;
  email: string;
  full_name: string | null;
  telegram_username: string | null;
  telegram_id: number | null;
  created_at: string;
  balance: number;
  unique_id: number | null;
  bot_balance?: number;
}

interface BotCustomersListProps {
  botId: string;
}

export function BotCustomersList({ botId }: BotCustomersListProps) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [balanceDialogOpen, setBalanceDialogOpen] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  const { data: customers, isLoading } = useQuery({
    queryKey: ["admin-bot-customers", botId, search],
    queryFn: async () => {
      let query = supabase
        .from("profiles")
        .select("id, email, full_name, telegram_username, telegram_id, created_at, balance, unique_id")
        .eq("source_bot_id", botId)
        .order("created_at", { ascending: false });

      if (search) {
        query = query.or(`email.ilike.%${search}%,full_name.ilike.%${search}%,telegram_username.ilike.%${search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;

      // Fetch bot-specific balances
      const userIds = data.map(c => c.id);
      const { data: balances } = await supabase
        .from("user_bot_balances")
        .select("user_id, balance")
        .eq("bot_id", botId)
        .in("user_id", userIds);

      const balanceMap = new Map(balances?.map(b => [b.user_id, b.balance]) || []);

      return data.map(c => ({
        ...c,
        bot_balance: balanceMap.get(c.id) || 0
      })) as Customer[];
    },
  });

  const handleBalanceUpdated = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-bot-customers", botId] });
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Clientes do Bot</CardTitle>
          <CardDescription>
            {customers?.length || 0} cliente(s) registrado(s) via este bot
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por email, nome ou Telegram..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : customers && customers.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Telegram</TableHead>
                    <TableHead>Saldo no Bot</TableHead>
                    <TableHead>Cadastro</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{customer.full_name || "Sem nome"}</p>
                          <p className="text-sm text-muted-foreground">{customer.email}</p>
                          {customer.unique_id && (
                            <Badge variant="outline" className="mt-1 font-mono text-xs">
                              #{customer.unique_id}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {customer.telegram_username ? (
                          <span className="text-sm">@{customer.telegram_username}</span>
                        ) : customer.telegram_id ? (
                          <span className="text-sm font-mono">{customer.telegram_id}</span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-mono">
                          R$ {(customer.bot_balance || 0).toFixed(2)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {format(new Date(customer.created_at), "dd/MM/yy", { locale: ptBR })}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setBalanceDialogOpen(true);
                            }}
                          >
                            <Wallet className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setDetailsDialogOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              Nenhum cliente encontrado
            </p>
          )}
        </CardContent>
      </Card>

      <BotBalanceAdjustDialog
        open={balanceDialogOpen}
        onOpenChange={setBalanceDialogOpen}
        customer={selectedCustomer}
        botId={botId}
        onSuccess={handleBalanceUpdated}
      />

      {selectedCustomer && (
        <UserDetailsDialog
          user={selectedCustomer}
          open={detailsDialogOpen}
          onOpenChange={setDetailsDialogOpen}
          onBalanceUpdated={handleBalanceUpdated}
        />
      )}
    </>
  );
}
