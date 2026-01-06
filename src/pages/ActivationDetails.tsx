import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { ErrorAlert } from "@/components/ErrorAlert";
import { motion } from "framer-motion";
import { Copy, Clock, CheckCircle, XCircle, Phone, MessageSquare, Wifi, Shield, Timer, AlertCircle } from "lucide-react";
import { triggerSuccessConfetti } from "@/lib/confetti";
import { CircularProgress } from "@/components/CircularProgress";

const ActivationDetails = () => {
  const { id } = useParams();
  const [activation, setActivation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const [previousStatus, setPreviousStatus] = useState<string | null>(null);
  const [error, setError] = useState<any>(null);
  const { toast } = useToast();
  const { refreshProfile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchActivation();
    
    // Subscribe to realtime changes for this activation
    const channel = supabase
      .channel(`activation-${id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'activations',
          filter: `id=eq.${id}`,
        },
        (payload) => {
          console.log('Activation updated:', payload);
          setActivation(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  useEffect(() => {
    if (activation?.status === "completed" && previousStatus === "waiting_sms") {
      triggerSuccessConfetti();
      
      // Play notification sound
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    }
    setPreviousStatus(activation?.status);
  }, [activation?.status]);

  useEffect(() => {
    if (activation && activation.status === "waiting_sms") {
      const smsInterval = setInterval(() => {
        checkSMS();
      }, 5000);

      // Calcula o target baseado no created_at da ativação (persiste em reloads)
      const createdAt = new Date(activation.created_at).getTime();
      const target = createdAt + 180000; // 3 minutos a partir da criação
      
      const tick = () => {
        const remaining = target - Date.now();
        setRemainingMs(Math.max(0, remaining));
      };
      tick();
      const countdownInterval = setInterval(tick, 1000);

      return () => {
        clearInterval(smsInterval);
        clearInterval(countdownInterval);
      };
    } else {
      setRemainingMs(null);
    }
  }, [activation]);

  const fetchActivation = async () => {
    // CRITICAL: Main site can only view activations where source_bot_id IS NULL
    // Reseller bot activations must NOT be accessible from main site
    const { data } = await supabase
      .from("activations")
      .select("*")
      .eq("id", id)
      .is("source_bot_id", null)
      .single();

    if (!data) {
      console.log('[ActivationDetails] Activation not found or belongs to reseller bot');
    }
    
    setActivation(data);
    setLoading(false);
  };

  const checkSMS = async () => {
    if (checking) return;
    
    setChecking(true);
    try {
      const { data } = await supabase.functions.invoke("check-sms", {
        body: { activation_id: id },
      });

      if (data.sms_received) {
        setActivation(data);
        toast({
          title: "SMS Recebido!",
          description: `Código: ${data.sms_code}`,
        });
      }
    } catch (error) {
      console.error("Error checking SMS:", error);
    } finally {
      setChecking(false);
    }
  };

  const handleCancel = async () => {
    setError(null);
    setChecking(true);
    
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("cancel-activation", {
        body: { activation_id: id },
      });

      console.log('Cancel response:', { data, invokeError });

      // Verificar se há erro na resposta (success: false)
      if (data && !data.success) {
        setError(data);
        await fetchActivation(); // Refresh para pegar estado atual
        return;
      }

      // Verificar erro de rede/timeout
      if (invokeError) {
        console.error('Network/invoke error:', invokeError);
        setError({
          error: 'Erro de conexão',
          message: 'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.',
          code: 'NETWORK_ERROR'
        });
        await fetchActivation();
        return;
      }

      // Sucesso
      toast({
        title: "Ativação cancelada",
        description: "Seu saldo foi reembolsado.",
      });

      await refreshProfile();
      setActivation(data.data);
    } catch (err: any) {
      console.error('Cancel error:', err);
      
      // Construir objeto de erro padronizado
      const errorObj = {
        error: err.message || 'Erro ao cancelar',
        message: err.message || 'Ocorreu um erro ao cancelar a ativação.',
        code: err.code || 'UNKNOWN_ERROR',
        details: err.details
      };
      
      setError(errorObj);
      await fetchActivation(); // Refresh para pegar estado atual
    } finally {
      setChecking(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copiado!",
      description: "Número copiado para a área de transferência.",
    });
  };

  const formatMs = (ms: number | null) => {
    if (ms === null) return "";
    const total = Math.ceil(ms / 1000);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const getStatusBadge = () => {
    switch (activation?.status) {
      case "completed":
        return <Badge className="bg-green-500">Concluído</Badge>;
      case "waiting_sms":
        return <Badge className="bg-yellow-500">Aguardando SMS</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Cancelado</Badge>;
      case "pending":
        return <Badge variant="secondary">Pendente</Badge>;
      default:
        return null;
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!activation) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 py-8 pt-24 md:pt-20">
          <p className="text-center">Ativação não encontrada</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 pt-24 md:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto space-y-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Detalhes da Ativação</h1>
              <p className="text-muted-foreground">{activation.service_name}</p>
            </div>
            {getStatusBadge()}
          </div>

          {/* Error Alert */}
          {error && (
            <ErrorAlert 
              error={error}
              onRetry={() => {
                setError(null);
                handleCancel();
              }}
              onContactSupport={() => navigate('/support')}
            />
          )}

          {activation.status === "waiting_sms" && (
            <Card className="bg-primary/5 border-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 justify-center">
                  <Clock className="h-5 w-5 animate-pulse" />
                  Aguardando SMS
                </CardTitle>
                <CardDescription className="text-center">
                  Use o número abaixo para receber o código de verificação
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {remainingMs !== null && (
                  <div className="flex justify-center">
                    <CircularProgress 
                      progress={(remainingMs / 180000) * 100}
                      size={140}
                      strokeWidth={10}
                      showPercentage={false}
                      className="mb-4"
                    />
                  </div>
                )}
                {remainingMs !== null && remainingMs > 0 && (
                  <div className="text-center text-sm font-medium text-primary">
                    Tempo restante: {formatMs(remainingMs)}
                  </div>
                )}
                <div className="flex items-center gap-4 bg-background p-4 rounded-lg"
                >
                  <Phone className="h-8 w-8 text-primary" />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Número:</p>
                    <p className="text-2xl font-bold">{activation.phone_number}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => copyToClipboard(activation.phone_number)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="mt-4 pt-4 border-t border-border/50">
                  <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 space-y-3">
                    <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-3">💡 Dicas importantes</p>
                    <div className="flex items-center gap-3 text-sm text-foreground">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <Wifi className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-medium">Use 4G/5G ao invés de Wi-Fi</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-foreground">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <Timer className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-medium">Mantenha a página aberta</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activation.status === "waiting_sms" && false && (
            <Card className="bg-muted/30">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <AlertCircle className="h-4 w-4 text-primary" />
                  Dicas importantes
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Wifi className="h-4 w-4 text-primary flex-shrink-0" />
                    <p className="text-muted-foreground">Use 4G/5G ao invés de Wi-Fi</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary flex-shrink-0" />
                    <p className="text-muted-foreground">Configure VPN brasileira</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-primary flex-shrink-0" />
                    <p className="text-muted-foreground">Mantenha a página aberta</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activation.status === "completed" && activation.sms_code && (
            <Card className="bg-green-500/5 border-green-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  SMS Recebido!
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <MessageSquare className="h-8 w-8 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Código:</p>
                    <p className="text-3xl font-bold text-green-600">
                      {activation.sms_code}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => copyToClipboard(activation.sms_code)}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                  size="lg"
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copiar Código
                </Button>
              </CardContent>
            </Card>
          )}

          {activation.status === "cancelled" && (
            <Card className="bg-destructive/5 border-destructive">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <XCircle className="h-5 w-5" />
                  Ativação Cancelada
                </CardTitle>
                <CardDescription>
                  Esta ativação foi cancelada e seu saldo foi reembolsado.
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Informações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Serviço:</span>
                <span className="font-medium">{activation.service_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Preço:</span>
                <span className="font-medium">
                  R$ {Number(activation.price).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Criado em:</span>
                <span className="font-medium">
                  {new Date(activation.created_at).toLocaleString("pt-BR")}
                </span>
              </div>
              {activation.completed_at && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Concluído em:</span>
                  <span className="font-medium">
                    {new Date(activation.completed_at).toLocaleString("pt-BR")}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={() => navigate("/dashboard")}
              className="flex-1"
            >
              Voltar
            </Button>
            {activation.status === "waiting_sms" && (
              <Button
                variant="destructive"
                onClick={() => handleCancel()}
                disabled={(remainingMs !== null && remainingMs > 0) || checking}
                className="flex-1"
              >
                {checking 
                  ? "Cancelando..." 
                  : (remainingMs !== null && remainingMs > 0 
                      ? `Bloqueado ${formatMs(remainingMs)}` 
                      : "Cancelar Ativação")}
              </Button>
            )}
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default ActivationDetails;