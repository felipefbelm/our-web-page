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

interface Bot {
  id: string;
  bot_name: string;
  bot_username: string;
  pending_balance: number | null;
}

interface ResellerBalanceAdjustDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bot: Bot | null;
  onSuccess: () => void;
}

export function ResellerBalanceAdjustDialog({
  open,
  onOpenChange,
  bot,
  onSuccess,
}: ResellerBalanceAdjustDialogProps) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdjust = async (add: boolean) => {
    if (!bot || !amount) return;

    const value = parseFloat(amount);
    if (isNaN(value) || value <= 0) {
      toast.error("Digite um valor válido");
      return;
    }

    setLoading(true);
    try {
      const newBalance = add 
        ? (bot.pending_balance || 0) + value 
        : Math.max(0, (bot.pending_balance || 0) - value);

      const { error } = await supabase
        .from("telegram_bots")
        .update({ pending_balance: newBalance })
        .eq("id", bot.id);

      if (error) throw error;

      toast.success(`Saldo ${add ? "adicionado" : "removido"} com sucesso`);
      setAmount("");
      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      console.error("Error adjusting reseller balance:", error);
      toast.error(error.message || "Erro ao ajustar saldo");
    } finally {
      setLoading(false);
    }
  };

  if (!bot) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ajustar Saldo do Revendedor</DialogTitle>
          <DialogDescription>
            Bot: @{bot.bot_username} ({bot.bot_name})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Saldo Pendente Atual</p>
            <p className="text-3xl font-bold">R$ {(bot.pending_balance || 0).toFixed(2)}</p>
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
