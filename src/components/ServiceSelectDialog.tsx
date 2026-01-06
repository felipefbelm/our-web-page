import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { HelpCircle, ShieldAlert, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ServiceSelectDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  service: { code: string; name: string; price?: number } | null;
}

interface CountryOption { id: string; name: string }

export function ServiceSelectDialog({ open, onOpenChange, service }: ServiceSelectDialogProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [operators, setOperators] = useState<string[]>([]);
  const [country, setCountry] = useState<string>("73"); // Brazil default (73)
  const [operator, setOperator] = useState<string>("any"); // ANY OPERATOR default
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [activeRestriction, setActiveRestriction] = useState<any>(null);

  useEffect(() => {
    if (!open) return;
    
    // Show loading immediately when dialog opens
    setLoadingData(true);
    
    // Load countries once when dialog opens
    (async () => {
      try {
        const { data } = await supabase.functions.invoke("sms-metadata", {
          body: { type: "countries" }
        });
        const list = (data?.countries as CountryOption[] | undefined) ?? [];
        // Ensure Brazil (73) exists and is first
        const sorted = list.sort((a, b) => a.name.localeCompare(b.name));
        const withBrazilFirst = [
          ...sorted.filter(c => c.id === "73"),
          ...sorted.filter(c => c.id !== "73"),
        ];
        setCountries(withBrazilFirst);
      } catch (_) {
        setCountries([{ id: "73", name: "Brazil" }]);
      } finally {
        setLoadingData(false);
      }
    })();

    // Check for active restrictions
    if (user) {
      (async () => {
        try {
          const { data } = await supabase
            .from("user_restrictions")
            .select("*")
            .eq("user_id", user.id)
            .gt("restricted_until", new Date().toISOString())
            .order("restricted_until", { ascending: false })
            .limit(1)
            .maybeSingle();

          setActiveRestriction(data || null);
        } catch (error) {
          console.error("Error checking restrictions:", error);
        }
      })();
    }
  }, [open, user]);

  useEffect(() => {
    if (!open || !country) return;
    // Load operators for selected country
    (async () => {
      setLoadingData(true);
      try {
        const { data } = await supabase.functions.invoke("sms-metadata", {
          body: { type: "operators", country }
        });
        const ops: string[] = data?.operators ?? [];
        setOperators(["any", ...ops]);
      } catch (_) {
        setOperators(["any"]);
      } finally {
        setLoadingData(false);
      }
    })();
  }, [open, country]);

  // Removed availability check - we'll check when user confirms the activation

  const onConfirm = async () => {
    if (!service) return;
    setLoading(true);
    // Navigate to Activation with selected country/operator and price
    const params = new URLSearchParams({ 
      service: service.code, 
      country, 
      operator,
      ...(service.price ? { price: service.price.toFixed(2) } : {})
    });
    navigate(`/activation/new?${params.toString()}`);
    setLoading(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-popover text-popover-foreground z-50">
        <DialogHeader>
          <DialogTitle>Selecionar País e Operadora</DialogTitle>
          <DialogDescription>
            Defina as opções para o serviço {service?.name}
          </DialogDescription>
        </DialogHeader>

        {/* Loading State */}
        {loadingData && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="text-sm text-muted-foreground">Carregando países e operadoras...</p>
          </div>
        )}

        {/* Active Restriction Alert - BLOQUEIO TOTAL */}
        {!loadingData && activeRestriction ? (
          <div className="space-y-4">
            <Alert variant="destructive" className="border-red-500 border-2 bg-red-500/20 p-6">
              <ShieldAlert className="h-6 w-6" />
              <AlertTitle className="text-lg font-bold mb-3">
                Acesso Temporariamente Restrito
              </AlertTitle>
              <AlertDescription className="space-y-3">
                <p className="text-base font-semibold">
                  Você não pode criar novas ativações no momento.
                </p>
                <div className="flex items-center gap-2 bg-red-500/10 p-3 rounded-md">
                  <Clock className="h-5 w-5" />
                  <span className="font-medium">
                    Expira {formatDistanceToNow(new Date(activeRestriction.restricted_until), {
                      addSuffix: true,
                      locale: ptBR,
                    })}
                  </span>
                </div>
                {activeRestriction.reason && (
                  <div className="mt-3 pt-3 border-t border-red-500/30">
                    <p className="text-sm">
                      <strong>Motivo:</strong> {activeRestriction.reason}
                    </p>
                  </div>
                )}
              </AlertDescription>
            </Alert>
          </div>
        ) : !loadingData ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">País</label>
              <Select value={country} onValueChange={setCountry} disabled={!!activeRestriction}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione o país" />
                </SelectTrigger>
                <SelectContent className="z-50 bg-popover text-popover-foreground">
                  {countries.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Operadora</label>
              <Select value={operator} onValueChange={setOperator} disabled={!!activeRestriction}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione a operadora" />
                </SelectTrigger>
                <SelectContent className="z-50 bg-popover text-popover-foreground">
                  {operators.slice(0, 7).map((op) => (
                    <SelectItem key={op} value={op}>{op === "any" ? "Qualquer Operadora" : op}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        ) : null}

        <DialogFooter className="flex-row items-center justify-between">
          {!activeRestriction && !loadingData && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => {
                onOpenChange(false);
                navigate("/support");
              }}
              className="mr-auto"
            >
              <HelpCircle className="h-4 w-4 mr-1" />
              Ajuda
            </Button>
          )}
          <div className="flex gap-2 w-full">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              {activeRestriction ? "Fechar" : "Cancelar"}
            </Button>
            {!activeRestriction && !loadingData && (
              <Button 
                onClick={onConfirm} 
                disabled={loading}
                className="flex-1"
              >
                {loading ? "Abrindo..." : "Continuar"}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
