import { useState } from 'react';
import { ArrowLeft, Wallet, QrCode, Clock, Copy, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useResellerBotContext } from '@/hooks/useResellerBot';
import { useResellerBalance } from '@/hooks/useResellerBalance';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

interface ResellerRechargeProps {
  onBack: () => void;
}

const predefinedAmounts = [10, 20, 50, 100, 200];

export const ResellerRecharge = ({ onBack }: ResellerRechargeProps) => {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(20);
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [pixData, setPixData] = useState<{
    qrCode: string;
    qrCodeBase64: string;
    transactionId: string;
    amount: number;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);
  
  const { botConfig } = useResellerBotContext();
  const { refetch: refetchBalance } = useResellerBalance();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Timer for PIX expiration
  useEffect(() => {
    if (!pixData) return;
    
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
  }, [pixData]);

  // Poll for payment status
  useEffect(() => {
    if (!pixData?.transactionId || !botConfig?.bot_id) return;

    let pollCount = 0;
    const pollInterval = setInterval(async () => {
      pollCount++;
      
      // Filter by source_bot_id to ensure data isolation between bots
      const { data } = await supabase
        .from('transactions')
        .select('status, source_bot_id')
        .eq('id', pixData.transactionId)
        .eq('source_bot_id', botConfig.bot_id)
        .single();

      // If no data found (wrong bot), clear the interval
      if (!data) {
        console.warn('Transaction not found for current bot');
        clearInterval(pollInterval);
        return;
      }

      if (data?.status === 'completed') {
        clearInterval(pollInterval);
        toast.success('Pagamento confirmado! Seu saldo foi creditado.');
        refetchBalance();
        onBack();
        return;
      }

      // Try reconciliation every 5 polls
      if (pollCount % 5 === 0) {
        try {
          const { data: reconcileData, error } = await supabase.functions.invoke('reconcile-payment', {
            body: { transaction_id: pixData.transactionId }
          });

          if (!error && reconcileData?.status === 'completed') {
            clearInterval(pollInterval);
            toast.success('Pagamento confirmado! Seu saldo foi creditado.');
            refetchBalance();
            onBack();
          }
        } catch (error) {
          console.error('Reconciliation error:', error);
        }
      }
    }, 3000);

    return () => clearInterval(pollInterval);
  }, [pixData?.transactionId, botConfig?.bot_id, refetchBalance, onBack]);

  const handleCreatePayment = async () => {
    const amount = selectedAmount === null ? parseFloat(customAmount) : selectedAmount;
    
    if (!amount || amount < 10) {
      toast.error('Valor mínimo é R$ 10,00');
      return;
    }

    if (amount > 10000) {
      toast.error('Valor máximo é R$ 10.000,00');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('create-payment', {
        body: { 
          amount,
          bot_id: botConfig?.bot_id // Send bot_id for bot-specific balance
        }
      });

      if (error) throw error;

      if (!data?.success) {
        throw new Error(data?.message || 'Erro ao criar pagamento');
      }

      const paymentData = data.data;
      if (!paymentData?.qr_code || !paymentData?.qr_code_base64 || !paymentData?.transaction_id) {
        throw new Error('Dados incompletos do servidor');
      }

      setPixData({
        qrCode: paymentData.qr_code,
        qrCodeBase64: paymentData.qr_code_base64,
        transactionId: paymentData.transaction_id,
        amount,
      });
      setTimeLeft(600);
    } catch (err: any) {
      console.error('Payment error:', err);
      toast.error(err.message || 'Erro ao criar pagamento');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!pixData?.qrCode) return;
    
    try {
      await navigator.clipboard.writeText(pixData.qrCode);
      setCopied(true);
      toast.success('Código PIX copiado!');
      setTimeout(() => setCopied(false), 3000);
    } catch (error) {
      toast.error('Erro ao copiar');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // PIX Payment View
  if (pixData) {
    return (
      <div className="min-h-screen bg-black text-white">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-black/95 backdrop-blur-sm border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPixData(null)}
              className="p-2 -ml-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-semibold">Pagar com PIX</h1>
              <p className="text-xs text-white/50">Escaneie ou copie o código</p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Timer */}
          <div className="flex items-center justify-center gap-2 py-3 bg-white/5 rounded-xl border border-white/10">
            <Clock className="h-5 w-5 text-white/70" />
            <span className="text-lg font-semibold">Expira em: {formatTime(timeLeft)}</span>
          </div>

          {/* QR Code */}
          <div className="bg-white p-4 rounded-xl flex justify-center">
            <img 
              src={`data:image/png;base64,${pixData.qrCodeBase64}`} 
              alt="QR Code PIX" 
              className="max-w-[240px] w-full"
            />
          </div>

          {/* Amount */}
          <div className="text-center py-2">
            <p className="text-white/50 text-sm">Valor</p>
            <p className="text-2xl font-bold">R$ {pixData.amount.toFixed(2).replace('.', ',')}</p>
          </div>

          {/* Copy Code */}
          <div className="space-y-2">
            <p className="text-sm text-white/70">Código PIX Copia e Cola:</p>
            <div className="flex gap-2">
              <div className="flex-1 p-3 bg-white/5 rounded-lg break-all text-xs font-mono text-white/80 border border-white/10 max-h-20 overflow-y-auto">
                {pixData.qrCode}
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={handleCopy}
                className="shrink-0 border-white/20 bg-white/5 hover:bg-white/10"
              >
                {copied ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Instructions */}
          <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
            <h4 className="font-semibold text-sm">Como pagar:</h4>
            <ol className="text-sm space-y-1 list-decimal list-inside text-white/70">
              <li>Abra o app do seu banco</li>
              <li>Escolha pagar com PIX</li>
              <li>Escaneie o QR Code ou cole o código</li>
              <li>Confirme o pagamento</li>
            </ol>
          </div>

          <p className="text-xs text-center text-white/50">
            O pagamento será confirmado automaticamente
          </p>
        </div>
      </div>
    );
  }

  // Amount Selection View
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-black/95 backdrop-blur-sm border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 -ml-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-semibold">Recarregar Saldo</h1>
            <p className="text-xs text-white/50">Pagamento via PIX</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Amount Selection */}
        <div className="space-y-3">
          <label className="text-sm text-white/70 flex items-center gap-2">
            <Wallet className="h-4 w-4" />
            Selecione o valor
          </label>
          <div className="grid grid-cols-3 gap-2">
            {predefinedAmounts.map((amount) => (
              <button
                key={amount}
                onClick={() => {
                  setSelectedAmount(amount);
                  setCustomAmount('');
                }}
                className={`p-3 rounded-xl border transition-all ${
                  selectedAmount === amount
                    ? 'bg-white text-black border-white'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <span className="font-bold">R$ {amount}</span>
              </button>
            ))}
            <button
              onClick={() => setSelectedAmount(null)}
              className={`p-3 rounded-xl border transition-all ${
                selectedAmount === null
                  ? 'bg-white text-black border-white'
                  : 'bg-white/5 border-white/10 hover:bg-white/10'
              }`}
            >
              <span className="font-bold text-sm">Outro</span>
            </button>
          </div>
        </div>

        {/* Custom Amount */}
        {selectedAmount === null && (
          <div className="space-y-2">
            <label className="text-sm text-white/70">Valor personalizado</label>
            <Input
              type="number"
              placeholder="Ex: 75"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              min="10"
              max="10000"
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
            />
            <p className="text-xs text-white/50">Mínimo R$ 10 • Máximo R$ 10.000</p>
          </div>
        )}

        {/* Payment Method */}
        <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <QrCode className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="font-medium">PIX</p>
              <p className="text-xs text-white/50">Pagamento instantâneo</p>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          onClick={handleCreatePayment}
          disabled={loading || (selectedAmount === null && !customAmount)}
          className="w-full bg-white text-black hover:bg-white/90 font-semibold py-6"
        >
          {loading ? 'Processando...' : 'Gerar PIX'}
        </Button>
      </div>
    </div>
  );
};
