import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, Clock, Shield, Ban } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface WelcomeTermsModalProps {
  open: boolean;
  userId: string;
  onAccept: () => void;
}

export const WelcomeTermsModal = ({ open, userId, onAccept }: WelcomeTermsModalProps) => {
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleAccept = async () => {
    if (!agreed) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          accepted_terms: true,
          accepted_terms_at: new Date().toISOString(),
        })
        .eq("id", userId);

      if (error) throw error;

      onAccept();
    } catch (error) {
      console.error("Error accepting terms:", error);
      toast({
        title: "Erro ao aceitar termos",
        description: "Tente novamente em alguns instantes.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const terms = [
    {
      icon: <AlertTriangle className="w-5 h-5 text-yellow-500" />,
      title: "Não escolha DDD específico",
      description:
        'Sempre selecione "Qualquer" para melhor disponibilidade de números. Escolher DDD específico reduz drasticamente as opções disponíveis.',
    },
    {
      icon: <Ban className="w-5 h-5 text-red-500" />,
      title: "Risco de banimento automático",
      description:
        "Nosso sistema anti-spam detecta comportamentos suspeitos automaticamente. Múltiplas contas, uso indevido ou tentativas de fraude resultam em banimento permanente.",
    },
    {
      icon: <Clock className="w-5 h-5 text-blue-500" />,
      title: "Limite de requisições",
      description:
        "Evite fazer muitas solicitações em curto período. Nosso sistema possui rate limiting para proteger contra abuso. Respeite os limites para evitar bloqueios temporários.",
    },
    {
      icon: <Shield className="w-5 h-5 text-green-500" />,
      title: "Uso adequado dos números",
      description:
        "Use os números recebidos apenas para o serviço contratado (WhatsApp, Telegram, etc). Não tente usar o mesmo número para múltiplos serviços ou atividades ilegais.",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className="sm:max-w-[600px] max-h-[90vh]"
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Termos de Uso
          </DialogTitle>
          <DialogDescription className="text-base">
            Antes de começar, leia atentamente as regras do nosso serviço.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[50vh] pr-4">
          <div className="space-y-4">
            {terms.map((term, index) => (
              <div
                key={index}
                className="flex gap-3 p-4 rounded-lg bg-secondary/30 border border-border/50"
              >
                <div className="flex-shrink-0 mt-0.5">{term.icon}</div>
                <div className="space-y-1">
                  <h4 className="font-semibold text-foreground">{term.title}</h4>
                  <p className="text-sm text-muted-foreground">{term.description}</p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        <div className="space-y-4 pt-4 border-t">
          <div className="flex items-start gap-3">
            <Checkbox
              id="agree-terms"
              checked={agreed}
              onCheckedChange={(checked) => setAgreed(checked as boolean)}
              className="mt-1"
            />
            <label
              htmlFor="agree-terms"
              className="text-sm font-medium leading-relaxed cursor-pointer select-none"
            >
              Li e concordo com todos os termos de uso acima. Entendo que o descumprimento
              pode resultar em banimento permanente da minha conta.
            </label>
          </div>

          <Button
            onClick={handleAccept}
            disabled={!agreed || loading}
            className="w-full"
            size="lg"
          >
            {loading ? "Processando..." : "Aceitar e Continuar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
