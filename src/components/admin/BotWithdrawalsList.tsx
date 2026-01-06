import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Clock, Copy, Check } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface BotWithdrawalsListProps {
  botId: string;
}

export function BotWithdrawalsList({ botId }: BotWithdrawalsListProps) {
  const queryClient = useQueryClient();
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { data: withdrawals, isLoading } = useQuery({
    queryKey: ["admin-bot-withdrawals", botId],
    queryFn: async () => {
      // Fetch withdrawals
      const { data: withdrawalData, error } = await supabase
        .from("withdrawal_requests")
        .select("*")
        .eq("bot_id", botId)
        .order("requested_at", { ascending: false });

      if (error) throw error;
      if (!withdrawalData || withdrawalData.length === 0) return [];

      // Fetch user profiles separately
      const userIds = [...new Set(withdrawalData.map(w => w.user_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, email, full_name")
        .in("id", userIds);

      // Merge profiles into withdrawals
      const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
      return withdrawalData.map(w => ({
        ...w,
        requester: profileMap.get(w.user_id) || null,
      }));
    },
  });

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
      queryClient.invalidateQueries({ queryKey: ["admin-bot-withdrawals", botId] });
      queryClient.invalidateQueries({ queryKey: ["admin-bot-details", botId] });
      setRejectDialogOpen(false);
      setRejectionReason("");
      setSelectedWithdrawal(null);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-emerald-500"><CheckCircle className="h-3 w-3 mr-1" />Aprovado</Badge>;
      case "pending":
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pendente</Badge>;
      case "rejected":
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejeitado</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copiado!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const pendingWithdrawals = withdrawals?.filter(w => w.status === "pending") || [];
  const totalPending = pendingWithdrawals.reduce((acc, w) => acc + Number(w.amount), 0);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Saques do Bot</CardTitle>
          <CardDescription>
            {withdrawals?.length || 0} saque(s) | 
            Pendentes: {pendingWithdrawals.length} (R$ {totalPending.toFixed(2)})
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : withdrawals && withdrawals.length > 0 ? (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Solicitante</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Chave PIX</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {withdrawals.map((w: any) => (
                    <TableRow key={w.id}>
                      <TableCell className="font-mono text-sm whitespace-nowrap">
                        {format(new Date(w.requested_at), "dd/MM/yy HH:mm", { locale: ptBR })}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm">{w.requester?.full_name || "-"}</p>
                          <p className="text-xs text-muted-foreground">{w.requester?.email}</p>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono font-bold">
                        R$ {Number(w.amount).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <button
                          onClick={() => copyToClipboard(w.pix_key, w.id)}
                          className="font-mono text-sm hover:text-primary flex items-center gap-1 max-w-[200px] truncate"
                        >
                          {w.pix_key}
                          {copiedId === w.id ? (
                            <Check className="h-3 w-3 flex-shrink-0" />
                          ) : (
                            <Copy className="h-3 w-3 opacity-50 flex-shrink-0" />
                          )}
                        </button>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(w.status)}
                        {w.rejection_reason && (
                          <p className="text-xs text-muted-foreground mt-1">{w.rejection_reason}</p>
                        )}
                      </TableCell>
                      <TableCell>
                        {w.status === "pending" && (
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
                                setRejectDialogOpen(true);
                              }}
                              disabled={processWithdrawalMutation.isPending}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              Nenhum saque encontrado
            </p>
          )}
        </CardContent>
      </Card>

      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeitar Saque</DialogTitle>
            <DialogDescription>
              Valor: R$ {selectedWithdrawal?.amount?.toFixed(2)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Motivo da Rejeição</Label>
              <Textarea
                placeholder="Digite o motivo..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (selectedWithdrawal) {
                  processWithdrawalMutation.mutate({
                    withdrawal_id: selectedWithdrawal.id,
                    action: "reject",
                    rejection_reason: rejectionReason,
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
    </>
  );
}
