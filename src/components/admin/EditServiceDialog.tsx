import { useState, useEffect } from "react";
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
import { Input } from "@/components/ui/input";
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

interface EditServiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: any;
  onSuccess: () => void;
}

export function EditServiceDialog({
  open,
  onOpenChange,
  service,
  onSuccess,
}: EditServiceDialogProps) {
  const [serviceName, setServiceName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [icon, setIcon] = useState("");
  const [profitMargin, setProfitMargin] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (service) {
      setServiceName(service.service_name || "");
      setPrice(service.price?.toString() || "");
      setCategory(service.category || "");
      setIcon(service.icon || "");
      setProfitMargin(service.profit_margin?.toString() || "");
    }
  }, [service]);

  const handleSave = async () => {
    if (!serviceName.trim() || !price) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error("Digite um preço válido");
      return;
    }

    // If empty, save as null to use global margin
    // If has value (including 0), use that specific margin
    const marginValue = profitMargin.trim() === '' ? null : parseFloat(profitMargin);
    if (marginValue !== null && (isNaN(marginValue) || marginValue < 0)) {
      toast.error("Margem de lucro deve ser maior ou igual a 0");
      return;
    }

    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const { data, error } = await supabase.functions.invoke("admin-update-service", {
        body: {
          service_code: service.service_code,
          updates: {
            service_name: serviceName.trim(),
            price: priceNum,
            category: category.trim() || null,
            icon: icon.trim() || null,
            profit_margin: marginValue,
          },
        },
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
        },
      });

      if (error) throw error;

      toast.success("Serviço atualizado com sucesso");
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error updating service:", error);
      toast.error(error.message || "Erro ao atualizar serviço");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar Serviço</DialogTitle>
          <DialogDescription>
            Atualize as informações do serviço. O código não pode ser alterado.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Código do Serviço</Label>
            <Input value={service?.service_code || ""} disabled className="font-mono" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Nome do Serviço *</Label>
            <Input
              id="name"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="Ex: WhatsApp"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Preço (USD) *</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Categoria</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="category">
                <SelectValue placeholder="Selecione a categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="social">Redes Sociais</SelectItem>
                <SelectItem value="messaging">Mensageria</SelectItem>
                <SelectItem value="email">E-mail</SelectItem>
                <SelectItem value="other">Outro</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="icon">Ícone (Lucide)</Label>
            <Input
              id="icon"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              placeholder="Ex: MessageCircle"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="margin">Margem de Lucro (%)</Label>
            <Input
              id="margin"
              type="number"
              step="0.1"
              min="0"
              value={profitMargin}
              onChange={(e) => setProfitMargin(e.target.value)}
              placeholder="0.0"
            />
            <p className="text-xs text-muted-foreground">
              Deixe em branco para usar a margem global definida nas configurações
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Salvar Alterações
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
