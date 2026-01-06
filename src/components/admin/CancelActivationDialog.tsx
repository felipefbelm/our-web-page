import { useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface CancelActivationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activation: any;
  onSuccess: () => void;
}

export function CancelActivationDialog({
  open,
  onOpenChange,
  activation,
  onSuccess,
}: CancelActivationDialogProps) {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCancel = async () => {
    if (!reason.trim()) {
      toast.error("Digite o motivo do cancelamento");
      return;
    }

    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const { data, error } = await supabase.functions.invoke("admin-cancel-activation", {
        body: {
          activation_id: activation.id,
          reason: reason.trim(),
        },
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
        },
      });

      if (error) throw error;

      toast.success("Ativação cancelada e usuário reembolsado");
      onSuccess();
      onOpenChange(false);
      setReason("");
    } catch (error: any) {
      console.error("Error cancelling activation:", error);
      toast.error(error.message || "Erro ao cancelar ativação");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancelar Ativação</AlertDialogTitle>
          <AlertDialogDescription>
            Esta ação irá cancelar a ativação e reembolsar o valor ao usuário.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Serviço</Label>
            <p className="text-sm font-medium">{activation?.service_name}</p>
          </div>

          <div className="space-y-2">
            <Label>Valor a Reembolsar</Label>
            <p className="text-sm font-mono text-primary font-medium">
              R$ {Number(activation?.price || 0).toFixed(2)}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Motivo do Cancelamento *</Label>
            <Textarea
              id="reason"
              placeholder="Ex: SMS não recebido, problema técnico..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <AlertDialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Voltar
          </Button>
          <Button variant="destructive" onClick={handleCancel} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirmar Cancelamento
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
