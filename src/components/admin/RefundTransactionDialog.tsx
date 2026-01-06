import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface RefundTransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: any;
  onSuccess: () => void;
}

export function RefundTransactionDialog({
  open,
  onOpenChange,
  transaction,
  onSuccess,
}: RefundTransactionDialogProps) {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRefund = async () => {
    if (!reason.trim()) {
      toast.error("Digite o motivo do reembolso");
      return;
    }

    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const { data, error } = await supabase.functions.invoke("admin-process-refund", {
        body: {
          transaction_id: transaction.id,
          reason: reason.trim(),
        },
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
        },
      });

      if (error) throw error;

      toast.success("Reembolso processado com sucesso");
      onSuccess();
      onOpenChange(false);
      setReason("");
    } catch (error: any) {
      console.error("Error processing refund:", error);
      toast.error(error.message || "Erro ao processar reembolso");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Processar Reembolso</DialogTitle>
          <DialogDescription>
            Esta ação irá reembolsar o valor da transação ao usuário.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Usuário</Label>
            <p className="text-sm font-medium">
              {transaction?.profiles?.full_name || transaction?.profiles?.email || "-"}
            </p>
          </div>

          <div className="space-y-2">
            <Label>Valor a Reembolsar</Label>
            <p className="text-sm font-mono text-primary font-medium text-lg">
              R$ {Number(transaction?.amount || 0).toFixed(2)}
            </p>
          </div>

          <div className="space-y-2">
            <Label>Transação Original</Label>
            <p className="text-sm text-muted-foreground">
              {transaction?.description || "Sem descrição"}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Motivo do Reembolso *</Label>
            <Textarea
              id="reason"
              placeholder="Ex: Solicitação do cliente, erro no sistema..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleRefund} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Processar Reembolso
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
