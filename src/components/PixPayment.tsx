import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, CheckCircle2, QrCode, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

interface PixPaymentProps {
  qrCode: string;
  qrCodeBase64: string;
  transactionId: string;
  amount: number;
}

export const PixPayment = ({ qrCode, qrCodeBase64, transactionId, amount }: PixPaymentProps) => {
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutos
  const [pollCount, setPollCount] = useState(0);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Poll transaction status with reconciliation fallback
    const pollInterval = setInterval(async () => {
      setPollCount(prev => prev + 1);
      
      const { data } = await supabase
        .from('transactions')
        .select('status')
        .eq('id', transactionId)
        .single();

      if (data?.status === 'completed') {
        clearInterval(pollInterval);
        toast({
          title: "Pagamento confirmado!",
          description: "Seu saldo foi creditado com sucesso.",
        });
        navigate('/recharge/success');
        return;
      }

      // After 5 polls (15 seconds), try reconciliation
      if (pollCount > 0 && pollCount % 5 === 0) {
        console.log('Attempting payment reconciliation...');
        try {
          const { data: reconcileData, error } = await supabase.functions.invoke('reconcile-payment', {
            body: { transaction_id: transactionId }
          });

          if (!error && reconcileData?.status === 'completed') {
            clearInterval(pollInterval);
            toast({
              title: "Pagamento confirmado!",
              description: "Seu saldo foi creditado com sucesso.",
            });
            navigate('/recharge/success');
          }
        } catch (error) {
          console.error('Reconciliation error:', error);
        }
      }
    }, 3000);

    return () => clearInterval(pollInterval);
  }, [transactionId, navigate, toast, pollCount]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qrCode);
      setCopied(true);
      toast({
        title: "Código copiado!",
        description: "Cole no seu app de pagamento para pagar.",
      });
      setTimeout(() => setCopied(false), 3000);
    } catch (error) {
      toast({
        title: "Erro ao copiar",
        description: "Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Pague com PIX
          </CardTitle>
          <CardDescription>
            Escaneie o QR Code ou copie o código para pagar
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-center gap-2 text-lg font-semibold">
            <Clock className="h-5 w-5" />
            Expira em: {formatTime(timeLeft)}
          </div>

          <div className="bg-white p-6 rounded-lg flex justify-center">
            <img 
              src={`data:image/png;base64,${qrCodeBase64}`} 
              alt="QR Code PIX" 
              className="max-w-[280px] w-full"
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Código PIX Copia e Cola:</p>
            <div className="flex gap-2">
              <div className="flex-1 p-3 bg-muted rounded-lg break-all text-sm font-mono text-foreground border border-border">
                {qrCode}
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={handleCopy}
                className="shrink-0"
              >
                {copied ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg space-y-2">
            <h4 className="font-semibold text-sm text-foreground">Como pagar:</h4>
            <ol className="text-sm space-y-1 list-decimal list-inside text-foreground/80">
              <li>Abra o app do seu banco</li>
              <li>Escolha pagar com PIX</li>
              <li>Escaneie o QR Code ou cole o código</li>
              <li>Confirme o pagamento de R$ {amount.toFixed(2)}</li>
            </ol>
          </div>

          <p className="text-xs text-center text-muted-foreground">
            O pagamento será confirmado automaticamente em alguns segundos
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
