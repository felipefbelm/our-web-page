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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface ExtendActivationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activation: any;
  onSuccess: () => void;
}

export function ExtendActivationDialog({
  open,
  onOpenChange,
  activation,
  onSuccess,
}: ExtendActivationDialogProps) {
  const [minutes, setMinutes] = useState<string>("10");
  const [loading, setLoading] = useState(false);

  const handleExtend = async () => {
    if (!minutes) {
      toast.error("Selecione o tempo de extensão");
      return;
    }

    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const { data, error } = await supabase.functions.invoke("admin-extend-activation", {
        body: {
          activation_id: activation.id,
          minutes: parseInt(minutes),
        },
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
        },
      });

      if (error) throw error;

      toast.success(`Ativação estendida por ${minutes} minutos`);
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error extending activation:", error);
      toast.error(error.message || "Erro ao estender ativação");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Estender Tempo de Ativação</DialogTitle>
          <DialogDescription>
            Adicione tempo extra para que o usuário possa receber o SMS.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Serviço</Label>
            <p className="text-sm font-medium">{activation?.service_name}</p>
          </div>

          <div className="space-y-2">
            <Label>Número</Label>
            <p className="text-sm font-mono">{activation?.phone_number}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="minutes">Tempo Adicional</Label>
            <Select value={minutes} onValueChange={setMinutes}>
              <SelectTrigger id="minutes">
                <SelectValue placeholder="Selecione o tempo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 minutos</SelectItem>
                <SelectItem value="10">10 minutos</SelectItem>
                <SelectItem value="15">15 minutos</SelectItem>
                <SelectItem value="20">20 minutos</SelectItem>
                <SelectItem value="30">30 minutos</SelectItem>
                <SelectItem value="60">1 hora</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleExtend} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Estender
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
