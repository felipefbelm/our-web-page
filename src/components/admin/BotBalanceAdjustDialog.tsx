import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Minus } from "lucide-react";

interface Customer {
  id: string;
  email: string;
  full_name: string | null;
  bot_balance?: number;
}

interface BotBalanceAdjustDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer | null;
  botId: string;
  onSuccess: () => void;
}

export function BotBalanceAdjustDialog({
  open,
  onOpenChange,
  customer,
  botId,
  onSuccess,
}: BotBalanceAdjustDialogProps) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdjust = async (add: boolean) => {
    if (!customer || !amount) return;

    const value = parseFloat(amount);
    if (isNaN(value) || value <= 0) {
      toast.error("Digite um valor válido");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.functions.invoke("admin-adjust-balance", {
        body: {
          user_id: customer.id,
          amount: add ? value : -value,
          description: add 
            ? `Ajuste manual de saldo do bot (adição)` 
            : `Ajuste manual de saldo do bot (remoção)`,
          bot_id: botId,
        },
      });

      if (error) throw error;

      toast.success(`Saldo ${add ? "adicionado" : "removido"} com sucesso`);
      setAmount("");
      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      console.error("Error adjusting balance:", error);
      toast.error(error.message || "Erro ao ajustar saldo");
    } finally {
      setLoading(false);
    }
  };

  if (!customer) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ajustar Saldo do Bot</DialogTitle>
          <DialogDescription>
            Cliente: {customer.full_name || customer.email}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Saldo Atual no Bot</p>
            <p className="text-3xl font-bold">R$ {(customer.bot_balance || 0).toFixed(2)}</p>
          </div>

          <div className="space-y-2">
            <Label>Valor do Ajuste</Label>
            <Input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="destructive"
            onClick={() => handleAdjust(false)}
            disabled={loading || !amount}
          >
            <Minus className="h-4 w-4 mr-2" />
            Remover
          </Button>
          <Button
            onClick={() => handleAdjust(true)}
            disabled={loading || !amount}
          >
            <Plus className="h-4 w-4 mr-2" />
            Adicionar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
