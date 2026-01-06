import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useResellerBotContext } from "@/hooks/useResellerBot";
import { motion } from "framer-motion";
import { Copy, Clock, CheckCircle, XCircle, Phone, MessageSquare, Wifi, Shield, Timer, ArrowLeft, Sparkles } from "lucide-react";
import { triggerSuccessConfetti } from "@/lib/confetti";

const ResellerActivationDetails = () => {
  const { id } = useParams();
  const [activation, setActivation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const [previousStatus, setPreviousStatus] = useState<string | null>(null);
  const { toast } = useToast();
  const { refreshProfile } = useAuth();
  const { botConfig } = useResellerBotContext();
  const navigate = useNavigate();

  useEffect(() => {
    if (botConfig?.bot_id) {
      fetchActivation();
    }
    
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
          // Only update if it belongs to current bot
          if (payload.new.source_bot_id === botConfig?.bot_id) {
            setActivation(payload.new);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, botConfig?.bot_id]);

  useEffect(() => {
    if (activation?.status === "completed" && previousStatus === "waiting_sms") {
      triggerSuccessConfetti();
      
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

      const createdAt = new Date(activation.created_at).getTime();
      const target = createdAt + 180000;
      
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
    let query = supabase
      .from("activations")
      .select("*")
      .eq("id", id);

    // Filter by bot_id to ensure data isolation between bots
    if (botConfig?.bot_id) {
      query = query.eq("source_bot_id", botConfig.bot_id);
    }

    const { data } = await query.single();

    // If no data found (wrong bot), redirect back to history
    if (!data) {
      navigate('/reseller', { replace: true });
      return;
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
    setChecking(true);
    
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("cancel-activation", {
        body: { activation_id: id },
      });

      if (data && !data.success) {
        toast({
          title: "Erro",
          description: data.message || "Não foi possível cancelar a ativação.",
          variant: "destructive",
        });
        await fetchActivation();
        return;
      }

      if (invokeError) {
        toast({
          title: "Erro de conexão",
          description: "Não foi possível conectar ao servidor.",
          variant: "destructive",
        });
        await fetchActivation();
        return;
      }

      toast({
        title: "Ativação cancelada",
        description: "Seu saldo foi reembolsado.",
      });

      await refreshProfile();
      setActivation(data.data);
    } catch (err: any) {
      toast({
        title: "Erro",
        description: err.message || "Ocorreu um erro ao cancelar.",
        variant: "destructive",
      });
      await fetchActivation();
    } finally {
      setChecking(false);
    }
  };

  const copyToClipboard = (text: string, label: string = "Copiado") => {
    navigator.clipboard.writeText(text);
    toast({
      title: label,
      description: "Copiado para a área de transferência.",
    });
  };

  const formatMs = (ms: number | null) => {
    if (ms === null) return "";
    const total = Math.ceil(ms / 1000);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const progress = remainingMs !== null ? (remainingMs / 180000) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-white/20 border-t-white"></div>
      </div>
    );
  }

  if (!activation) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
        <p className="text-white/60 mb-4">Ativação não encontrada</p>
        <Button 
          variant="outline" 
          onClick={() => navigate(-1)}
          className="bg-white/5 border-white/10 text-white hover:bg-white/10"
        >
          Voltar
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Subtle gradient background */}
      <div className="fixed inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
      
      {/* Header */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="flex items-center gap-3 px-4 py-3">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigate(-1)}
            className="text-white/60 hover:text-white hover:bg-white/5"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="font-semibold">{activation.service_name}</h1>
            <p className="text-xs text-white/40">R$ {Number(activation.price).toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="p-4 pb-2 space-y-4 relative">
        {/* Waiting SMS State */}
        {activation.status === "waiting_sms" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Timer Circle */}
            <div className="flex flex-col items-center py-4">
              <div className="relative w-36 h-36">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="64"
                    stroke="rgba(59,130,246,0.15)"
                    strokeWidth="6"
                    fill="none"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="64"
                    stroke="rgba(59,130,246,0.9)"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 64}`}
                    strokeDashoffset={`${2 * Math.PI * 64 * (1 - progress / 100)}`}
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Clock className="h-5 w-5 text-blue-400 mb-1 animate-pulse" />
                  <span className="text-3xl font-bold tracking-tight">{formatMs(remainingMs)}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-blue-400/70 text-sm mt-4">
                <MessageSquare className="h-4 w-4" />
                <span>Aguardando SMS...</span>
              </div>
            </div>

            {/* Phone Number Card */}
            <div className="bg-white/[0.03] rounded-2xl border border-white/[0.06] p-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center">
                  <Phone className="h-5 w-5 text-white/60" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-white/40 mb-0.5">Número</p>
                  <p className="text-xl font-mono font-bold tracking-wider">{activation.phone_number}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => copyToClipboard(activation.phone_number, "Número copiado")}
                  className="text-white/40 hover:text-white hover:bg-white/5"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-white/[0.03] rounded-2xl border border-white/[0.06] p-4 space-y-3">
              <p className="text-xs text-white/30 uppercase tracking-wider font-medium">Dicas</p>
              <div className="space-y-2.5">
                <div className="flex items-center gap-3 text-sm text-white/60">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                    <Wifi className="h-4 w-4 text-white/50" />
                  </div>
                  <span>Use 4G/5G ao invés de Wi-Fi</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-white/60">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                    <Shield className="h-4 w-4 text-white/50" />
                  </div>
                  <span>Configure VPN brasileira</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-white/60">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                    <Timer className="h-4 w-4 text-white/50" />
                  </div>
                  <span>Mantenha a página aberta</span>
                </div>
              </div>
            </div>

            {/* Cancel Button */}
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={(remainingMs !== null && remainingMs > 0) || checking}
              className="w-full h-12 bg-transparent border-white/10 text-white/60 hover:bg-white/5 hover:text-white hover:border-white/20 disabled:opacity-30"
            >
              {checking 
                ? "Cancelando..." 
                : (remainingMs !== null && remainingMs > 0 
                    ? `Aguarde ${formatMs(remainingMs)}` 
                    : "Cancelar Ativação")}
            </Button>
          </motion.div>
        )}

        {/* Completed State */}
        {activation.status === "completed" && activation.sms_code && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <div className="bg-gradient-to-b from-emerald-500/10 to-transparent rounded-2xl border border-emerald-500/20 p-6">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center mb-4">
                  <CheckCircle className="h-8 w-8 text-emerald-400" />
                </div>
                <div className="flex items-center gap-1.5 text-emerald-400/70 text-xs mb-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Sucesso</span>
                </div>
                <h2 className="text-xl font-bold text-white mb-1">SMS Recebido!</h2>
                
                <div className="bg-black/40 rounded-xl px-6 py-5 mt-4 w-full border border-white/[0.06]">
                  <p className="text-xs text-white/40 mb-2">Código</p>
                  <p className="text-4xl font-mono font-bold text-white tracking-wider">{activation.sms_code}</p>
                </div>

                <Button
                  onClick={() => copyToClipboard(activation.sms_code, "Código copiado")}
                  className="w-full mt-4 h-12 bg-white text-black hover:bg-white/90 font-semibold"
                  size="lg"
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copiar Código
                </Button>
              </div>
            </div>

            {/* Phone Number Info */}
            <div className="bg-white/[0.03] rounded-2xl border border-white/[0.06] p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                  <Phone className="h-5 w-5 text-white/50" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-white/40">Número utilizado</p>
                  <p className="font-mono text-white/80">{activation.phone_number}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Cancelled State */}
        {activation.status === "cancelled" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-gradient-to-b from-amber-500/10 to-transparent rounded-2xl border border-amber-500/20 p-6"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 flex items-center justify-center mb-4">
                <XCircle className="h-8 w-8 text-amber-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Ativação Cancelada</h2>
              <p className="text-amber-400/70 text-sm">Seu saldo foi reembolsado.</p>
            </div>
          </motion.div>
        )}

        {/* Expired State */}
        {activation.status === "expired" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-gradient-to-b from-red-500/10 to-transparent rounded-2xl border border-red-500/20 p-6"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-500/20 flex items-center justify-center mb-4">
                <Clock className="h-8 w-8 text-red-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Ativação Expirada</h2>
              <p className="text-red-400/70 text-sm">O tempo para receber o SMS acabou.</p>
            </div>
          </motion.div>
        )}

        {/* Info Card */}
        <div className="bg-white/[0.03] rounded-2xl border border-white/[0.06] p-4 space-y-3">
          <p className="text-xs text-blue-400/70 uppercase tracking-wider font-medium">Informações</p>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-white/40">Serviço</span>
              <span className="text-white/80">{activation.service_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/40">Preço</span>
              <span className="text-white/80">R$ {Number(activation.price).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/40">Criado em</span>
              <span className="text-white/80">{new Date(activation.created_at).toLocaleString("pt-BR")}</span>
            </div>
            {activation.completed_at && (
              <div className="flex justify-between">
                <span className="text-white/40">Concluído em</span>
                <span className="text-white/80">{new Date(activation.completed_at).toLocaleString("pt-BR")}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResellerActivationDetails;
