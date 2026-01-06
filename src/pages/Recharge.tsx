import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { useFingerprint } from "@/hooks/useFingerprint";
import { RateLimitAlert } from "@/components/RateLimitAlert";
import { EmailConfirmationAlert } from "@/components/EmailConfirmationAlert";
import { ErrorAlert } from "@/components/ErrorAlert";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Wallet, QrCode, Mail } from "lucide-react";
import { PixPayment } from "@/components/PixPayment";
import { useNavigate } from "react-router-dom";

const Recharge = () => {
  const [amount, setAmount] = useState("20");
  const [customAmount, setCustomAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [pixData, setPixData] = useState<any>(null);
  const [error, setError] = useState<any>(null);
  const { fingerprint } = useFingerprint();
  const { emailConfirmed, user, profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const predefinedAmounts = ["10", "20", "50", "100", "200"];

  const handleRecharge = async () => {
    // Limpar erro anterior
    setError(null);
    
    const isTelegramUser = !!profile?.telegram_id;
    if (!emailConfirmed && !isTelegramUser) {
      setError({
        error: 'Email não confirmado',
        message: 'Por favor, confirme seu email antes de fazer uma recarga.',
        code: 'UNAUTHORIZED'
      });
      return;
    }
    
    const finalAmount = amount === "custom" ? customAmount : amount;
    
    if (!finalAmount || parseFloat(finalAmount) < 10) {
      setError({
        error: 'Valor inválido',
        message: 'O valor mínimo para recarga é R$ 10,00',
        code: 'INVALID_AMOUNT'
      });
      return;
    }

    setLoading(true);
    console.log("[Recharge] Starting payment creation with amount:", finalAmount);

    try {
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('TIMEOUT')), 30000)
      );

      const paymentPromise = supabase.functions.invoke("create-payment", {
        body: { amount: parseFloat(finalAmount) },
        headers: { 'x-fingerprint': fingerprint }
      });

      const { data, error: invokeError } = await Promise.race([
        paymentPromise,
        timeoutPromise
      ]) as any;

      console.log("[Recharge] Response received:", { data, invokeError });

      // Verificar se há erro na resposta (success: false)
      if (data && !data.success) {
        setError(data);
        setLoading(false);
        return;
      }

      // Verificar erro de rede/timeout
      if (invokeError) {
        console.error("[Recharge] Network/invoke error:", invokeError);
        setError({
          error: 'Erro de conexão',
          message: 'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.',
          code: 'NETWORK_ERROR'
        });
        setLoading(false);
        return;
      }

      // Validar dados de sucesso
      const paymentData = data.data;
      if (!paymentData || !paymentData.qr_code || !paymentData.qr_code_base64 || !paymentData.transaction_id) {
        throw new Error("Dados incompletos retornados pelo servidor");
      }

      console.log("[Recharge] Payment created successfully");

      setPixData({
        qrCode: paymentData.qr_code,
        qrCodeBase64: paymentData.qr_code_base64,
        transactionId: paymentData.transaction_id,
        amount: parseFloat(finalAmount),
      });
    } catch (err: any) {
      console.error("[Recharge] Payment creation error:", err);
      
      // Construir objeto de erro padronizado
      let errorObj = {
        error: err.message || 'Erro desconhecido',
        message: err.message || 'Ocorreu um erro ao criar o pagamento.',
        code: err.code || 'UNKNOWN_ERROR',
        details: err.details,
        resetIn: err.resetIn
      };
      
      if (err.message === 'TIMEOUT') {
        errorObj = {
          error: 'Tempo esgotado',
          message: 'A requisição demorou muito tempo. Por favor, tente novamente.',
          code: 'TIMEOUT',
          details: undefined,
          resetIn: undefined
        };
      }
      
      setError(errorObj);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 mt-20">
        {/* Email Confirmation Alert */}
        {user && !emailConfirmed && (
          <EmailConfirmationAlert email={user.email || ""} />
        )}

        {/* Error Alert */}
        {error && (
          <ErrorAlert 
            error={error}
            onRetry={() => {
              setError(null);
              handleRecharge();
            }}
            onContactSupport={() => navigate('/support')}
          />
        )}
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto space-y-6"
        >
          <div>
            <h1 className="text-4xl font-bold mb-2">Recarregar Saldo</h1>
            <p className="text-muted-foreground">
              Adicione créditos para usar os serviços
            </p>
          </div>

          {pixData ? (
            <PixPayment {...pixData} />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Escolha o valor
                </CardTitle>
                <CardDescription>
                  Selecione um valor pré-definido ou insira um valor personalizado
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <RadioGroup value={amount} onValueChange={setAmount}>
                  <div className="grid gap-4 md:grid-cols-3">
                    {predefinedAmounts.map((value) => (
                      <div key={value} className="flex items-center space-x-2">
                        <RadioGroupItem value={value} id={value} />
                        <Label
                          htmlFor={value}
                          className="flex-1 cursor-pointer p-4 border rounded-lg hover:bg-accent"
                        >
                          <div className="text-center">
                            <p className="font-bold text-xl">R$ {value},00</p>
                          </div>
                        </Label>
                      </div>
                    ))}
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="custom" id="custom" />
                      <Label
                        htmlFor="custom"
                        className="flex-1 cursor-pointer p-4 border rounded-lg hover:bg-accent"
                      >
                        <div className="text-center">
                          <p className="font-bold text-sm">Outro valor</p>
                        </div>
                      </Label>
                    </div>
                  </div>
                </RadioGroup>

                {amount === "custom" && (
                  <div className="space-y-2">
                    <Label htmlFor="custom-amount">Valor personalizado</Label>
                    <Input
                      id="custom-amount"
                      type="number"
                      placeholder="Ex: 75"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      min="10"
                      step="1"
                    />
                    <p className="text-sm text-muted-foreground">
                      Valor mínimo: R$ 10,00
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t">
                  <div className="flex items-center gap-2 mb-4">
                    <QrCode className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Forma de Pagamento</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Pagamento instantâneo via PIX. O saldo é creditado automaticamente após a confirmação.
                  </p>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-2 px-3 py-2 bg-primary/10 rounded-lg">
                      <QrCode className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">PIX</span>
                    </div>
                  </div>
                </div>

                {!emailConfirmed && (
                  <Alert className="border-yellow-500/50 bg-yellow-500/10">
                    <Mail className="h-4 w-4 text-yellow-500" />
                    <AlertDescription className="text-sm">
                      Confirme seu email para realizar recargas.
                    </AlertDescription>
                  </Alert>
                )}
                
                <Button
                  onClick={handleRecharge}
                  disabled={!emailConfirmed || loading}
                  className="w-full"
                  size="lg"
                >
                  {loading ? "Processando..." : "Gerar PIX"}
                </Button>
              </CardContent>
            </Card>
          )}

        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default Recharge;