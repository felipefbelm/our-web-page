import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowDownCircle, ArrowUpCircle, History as HistoryIcon, PackageX, Receipt } from "lucide-react";
import { SkeletonTable } from "@/components/ui/skeleton-table";
import { EmptyState } from "@/components/EmptyState";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const ITEMS_PER_PAGE = 20;

const History = () => {
  const [activations, setActivations] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activationsPage, setActivationsPage] = useState(1);
  const [transactionsPage, setTransactionsPage] = useState(1);
  const [activationsTotal, setActivationsTotal] = useState(0);
  const [transactionsTotal, setTransactionsTotal] = useState(0);

  useEffect(() => {
    fetchActivations(activationsPage);
  }, [activationsPage]);

  useEffect(() => {
    fetchTransactions(transactionsPage);
  }, [transactionsPage]);

  const fetchActivations = async (page: number) => {
    setLoading(true);
    const from = (page - 1) * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;

    const [dataRes, countRes] = await Promise.all([
      supabase
        .from("activations")
        .select("*")
        .is("source_bot_id", null) // Only main platform activations
        .order("created_at", { ascending: false })
        .range(from, to),
      supabase
        .from("activations")
        .select("*", { count: "exact", head: true })
        .is("source_bot_id", null) // Only main platform activations
    ]);

    setActivations(dataRes.data || []);
    setActivationsTotal(countRes.count || 0);
    setLoading(false);
  };

  const fetchTransactions = async (page: number) => {
    setLoading(true);
    const from = (page - 1) * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;

    const [dataRes, countRes] = await Promise.all([
      supabase
        .from("transactions")
        .select("*")
        .is("source_bot_id", null) // Only main platform transactions
        .order("created_at", { ascending: false })
        .range(from, to),
      supabase
        .from("transactions")
        .select("*", { count: "exact", head: true })
        .is("source_bot_id", null) // Only main platform transactions
    ]);

    setTransactions(dataRes.data || []);
    setTransactionsTotal(countRes.count || 0);
    setLoading(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500">Concluído</Badge>;
      case "waiting_sms":
        return <Badge className="bg-yellow-500">Aguardando</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Cancelado</Badge>;
      case "pending":
        return <Badge variant="secondary">Pendente</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getTransactionIcon = (type: string) => {
    return type === "recharge" ? (
      <ArrowDownCircle className="h-5 w-5 text-green-500" />
    ) : (
      <ArrowUpCircle className="h-5 w-5 text-red-500" />
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 mt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              <HistoryIcon className="h-8 w-8" />
              Histórico
            </h1>
            <p className="text-muted-foreground">
              Acompanhe todas as suas ativações e transações
            </p>
          </div>

          <Tabs defaultValue="activations" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="activations">Ativações</TabsTrigger>
              <TabsTrigger value="transactions">Transações</TabsTrigger>
            </TabsList>

            <TabsContent value="activations">
              <Card>
                <CardHeader>
                  <CardTitle>Histórico de Ativações</CardTitle>
                  <CardDescription>
                    Todas as suas ativações de números SMS
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <SkeletonTable rows={5} columns={3} />
                  ) : activations.length === 0 ? (
                    <EmptyState
                      icon={PackageX}
                      title="Nenhuma ativação encontrada"
                      description="Você ainda não realizou nenhuma ativação. Comece agora mesmo!"
                      actionLabel="Ver Serviços"
                      onAction={() => window.location.href = '/services'}
                    />
                  ) : (
                    <motion.div 
                      className="space-y-4"
                      initial="hidden"
                      animate="visible"
                      variants={{
                        visible: {
                          transition: {
                            staggerChildren: 0.05
                          }
                        }
                      }}
                    >
                      {activations.map((activation) => (
                        <motion.div
                          key={activation.id}
                          variants={{
                            hidden: { opacity: 0, x: -20 },
                            visible: { opacity: 1, x: 0 }
                          }}
                        >
                          <Link
                            to={`/activation/${activation.id}`}
                            className="block"
                          >
                            <motion.div
                              whileHover={{ scale: 1.01 }}
                              className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                            >
                            <div className="flex-1">
                              <p className="font-medium">{activation.service_name}</p>
                              <p className="text-sm text-muted-foreground">
                                {activation.phone_number || "Aguardando número"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(activation.created_at).toLocaleString("pt-BR")}
                              </p>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                {getStatusBadge(activation.status)}
                                <p className="text-sm text-muted-foreground mt-1">
                                  R$ {Number(activation.price).toFixed(2)}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        </Link>
                      </motion.div>
                      ))}
                    </motion.div>
                  )}
                  
                  {!loading && activations.length > 0 && (
                    <Pagination className="mt-6">
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious 
                            onClick={() => setActivationsPage(p => Math.max(1, p - 1))}
                            className={activationsPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          />
                        </PaginationItem>
                        {Array.from({ length: Math.ceil(activationsTotal / ITEMS_PER_PAGE) }, (_, i) => i + 1)
                          .filter(page => {
                            const distance = Math.abs(page - activationsPage);
                            return distance === 0 || distance === 1 || page === 1 || page === Math.ceil(activationsTotal / ITEMS_PER_PAGE);
                          })
                          .map((page, idx, arr) => {
                            if (idx > 0 && arr[idx - 1] !== page - 1) {
                              return [
                                <PaginationItem key={`ellipsis-${page}`}>
                                  <span className="px-4">...</span>
                                </PaginationItem>,
                                <PaginationItem key={page}>
                                  <PaginationLink
                                    onClick={() => setActivationsPage(page)}
                                    isActive={page === activationsPage}
                                    className="cursor-pointer"
                                  >
                                    {page}
                                  </PaginationLink>
                                </PaginationItem>
                              ];
                            }
                            return (
                              <PaginationItem key={page}>
                                <PaginationLink
                                  onClick={() => setActivationsPage(page)}
                                  isActive={page === activationsPage}
                                  className="cursor-pointer"
                                >
                                  {page}
                                </PaginationLink>
                              </PaginationItem>
                            );
                          })}
                        <PaginationItem>
                          <PaginationNext 
                            onClick={() => setActivationsPage(p => Math.min(Math.ceil(activationsTotal / ITEMS_PER_PAGE), p + 1))}
                            className={activationsPage >= Math.ceil(activationsTotal / ITEMS_PER_PAGE) ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="transactions">
              <Card>
                <CardHeader>
                  <CardTitle>Histórico de Transações</CardTitle>
                  <CardDescription>
                    Todas as movimentações do seu saldo
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <SkeletonTable rows={5} columns={4} />
                  ) : transactions.length === 0 ? (
                    <EmptyState
                      icon={Receipt}
                      title="Nenhuma transação encontrada"
                      description="Seu histórico de transações aparecerá aqui assim que você realizar uma recarga ou ativação."
                      actionLabel="Adicionar Saldo"
                      onAction={() => window.location.href = '/recharge'}
                    />
                  ) : (
                    <motion.div 
                      className="space-y-4"
                      initial="hidden"
                      animate="visible"
                      variants={{
                        visible: {
                          transition: {
                            staggerChildren: 0.05
                          }
                        }
                      }}
                    >
                      {transactions.map((transaction) => (
                        <motion.div
                          key={transaction.id}
                          variants={{
                            hidden: { opacity: 0, x: -20 },
                            visible: { opacity: 1, x: 0 }
                          }}
                          whileHover={{ scale: 1.01 }}
                          className="flex items-center justify-between p-4 border rounded-lg"
                        >
                          <div className="flex items-center gap-4">
                            {getTransactionIcon(transaction.type)}
                            <div>
                              <p className="font-medium">{transaction.description}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(transaction.created_at).toLocaleString("pt-BR")}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            {getStatusBadge(transaction.status)}
                            <p className={`text-sm font-medium mt-1 ${
                              transaction.type === "recharge" ? "text-green-600" : "text-red-600"
                            }`}>
                              {transaction.type === "recharge" ? "+" : "-"}R${" "}
                              {Number(transaction.amount).toFixed(2)}
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}

                  {!loading && transactions.length > 0 && (
                    <Pagination className="mt-6">
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious 
                            onClick={() => setTransactionsPage(p => Math.max(1, p - 1))}
                            className={transactionsPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          />
                        </PaginationItem>
                        {Array.from({ length: Math.ceil(transactionsTotal / ITEMS_PER_PAGE) }, (_, i) => i + 1)
                          .filter(page => {
                            const distance = Math.abs(page - transactionsPage);
                            return distance === 0 || distance === 1 || page === 1 || page === Math.ceil(transactionsTotal / ITEMS_PER_PAGE);
                          })
                          .map((page, idx, arr) => {
                            if (idx > 0 && arr[idx - 1] !== page - 1) {
                              return [
                                <PaginationItem key={`ellipsis-${page}`}>
                                  <span className="px-4">...</span>
                                </PaginationItem>,
                                <PaginationItem key={page}>
                                  <PaginationLink
                                    onClick={() => setTransactionsPage(page)}
                                    isActive={page === transactionsPage}
                                    className="cursor-pointer"
                                  >
                                    {page}
                                  </PaginationLink>
                                </PaginationItem>
                              ];
                            }
                            return (
                              <PaginationItem key={page}>
                                <PaginationLink
                                  onClick={() => setTransactionsPage(page)}
                                  isActive={page === transactionsPage}
                                  className="cursor-pointer"
                                >
                                  {page}
                                </PaginationLink>
                              </PaginationItem>
                            );
                          })}
                        <PaginationItem>
                          <PaginationNext 
                            onClick={() => setTransactionsPage(p => Math.min(Math.ceil(transactionsTotal / ITEMS_PER_PAGE), p + 1))}
                            className={transactionsPage >= Math.ceil(transactionsTotal / ITEMS_PER_PAGE) ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default History;