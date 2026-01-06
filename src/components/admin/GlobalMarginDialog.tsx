import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Percent } from "lucide-react";

export function GlobalMarginDialog() {
  const [open, setOpen] = useState(false);
  const [globalMargin, setGlobalMargin] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (open) {
      fetchCurrentMargin();
    }
  }, [open]);

  const fetchCurrentMargin = async () => {
    setFetching(true);
    try {
      const { data, error } = await supabase
        .from("system_settings")
        .select("value")
        .eq("key", "financial")
        .single();

      if (error) throw error;

      const financialSettings = data?.value as any;
      setGlobalMargin(financialSettings?.profit_margin?.toString() || "0");
    } catch (error) {
      console.error("Error fetching margin:", error);
    } finally {
      setFetching(false);
    }
  };

  const handleSave = async () => {
    const margin = parseFloat(globalMargin);
    if (isNaN(margin) || margin < 0) {
      toast.error("Margem deve ser maior ou igual a 0%");
      return;
    }

    setLoading(true);
    try {
      // Fetch current financial settings
      const { data: currentData, error: fetchError } = await supabase
        .from("system_settings")
        .select("value")
        .eq("key", "financial")
        .single();

      if (fetchError) throw fetchError;

      const currentSettings = currentData?.value as any;

      // Update with new profit margin
      const { error } = await supabase
        .from("system_settings")
        .update({
          value: {
            ...currentSettings,
            profit_margin: margin,
          },
          updated_at: new Date().toISOString(),
        })
        .eq("key", "financial");

      if (error) throw error;

      toast.success("Margem de lucro global atualizada");
      setOpen(false);
    } catch (error: any) {
      console.error("Error updating margin:", error);
      toast.error(error.message || "Erro ao atualizar margem");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Percent className="h-4 w-4 mr-2" />
          Margem Global
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Margem de Lucro Global</DialogTitle>
          <DialogDescription>
            Define a margem de lucro padrão aplicada a todos os serviços que não têm
            margem individual configurada.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {fetching ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="margin">Margem de Lucro (%)</Label>
                <Input
                  id="margin"
                  type="number"
                  step="0.1"
                  min="0"
                  value={globalMargin}
                  onChange={(e) => setGlobalMargin(e.target.value)}
                  placeholder="0.0"
                />
                <p className="text-xs text-muted-foreground">
                  Esta margem será aplicada automaticamente ao calcular o preço final
                  dos serviços que não possuem margem individual.
                </p>
              </div>

              <div className="rounded-lg border p-4 bg-muted/50">
                <h4 className="font-medium mb-2">Exemplo de Cálculo</h4>
                <div className="text-sm space-y-1">
                  <p>Preço base (CHIP FÁCIL BOT): R$ 1,00</p>
                  <p>Margem de lucro: {globalMargin || "0"}%</p>
                  <p className="font-medium text-primary">
                    Preço final para o cliente: R${" "}
                    {(
                      1 * (1 + parseFloat(globalMargin || "0") / 100)
                    ).toFixed(2)}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={loading || fetching}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Salvar Margem
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
