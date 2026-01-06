import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useResellerBotContext } from '@/hooks/useResellerBot';
import { History, Phone, CheckCircle, XCircle, Clock, MessageSquare, Copy, ChevronRight, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { getCircleLogo } from '@/lib/circleLogos';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

type ActivationStatus = 'pending' | 'waiting_sms' | 'completed' | 'cancelled' | 'expired';

interface Activation {
  id: string;
  service_name: string;
  service_code: string;
  phone_number: string | null;
  sms_code: string | null;
  status: ActivationStatus;
  price: number;
  created_at: string;
}

const statusConfig: Record<ActivationStatus, { label: string; icon: React.ElementType; color: string; bgColor: string }> = {
  pending: { label: 'Pendente', icon: Clock, color: 'text-amber-400', bgColor: 'bg-amber-500/10' },
  waiting_sms: { label: 'Aguardando', icon: MessageSquare, color: 'text-blue-400', bgColor: 'bg-blue-500/10' },
  completed: { label: 'Concluído', icon: CheckCircle, color: 'text-emerald-400', bgColor: 'bg-emerald-500/10' },
  cancelled: { label: 'Cancelado', icon: XCircle, color: 'text-white/50', bgColor: 'bg-white/5' },
  expired: { label: 'Expirado', icon: Clock, color: 'text-white/40', bgColor: 'bg-white/5' },
};

// Skeleton loading component
const ActivationSkeleton = ({ index }: { index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.05, duration: 0.2 }}
    className="rounded-2xl p-4 border bg-white/[0.03] border-white/[0.06]"
  >
    <div className="flex items-center gap-3 mb-3">
      <div className="w-10 h-10 rounded-full bg-white/10 animate-pulse" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-28 bg-white/10 rounded animate-pulse" />
        <div className="h-3 w-20 bg-white/5 rounded animate-pulse" />
      </div>
      <div className="h-6 w-20 bg-white/5 rounded-full animate-pulse" />
    </div>
    <div className="h-4 w-32 bg-white/5 rounded animate-pulse" />
  </motion.div>
);

export const ResellerHistoryList = () => {
  const { user } = useAuth();
  const { botConfig } = useResellerBotContext();
  const navigate = useNavigate();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data: activations, isLoading, refetch } = useQuery({
    queryKey: ['reseller-activations', user?.id, botConfig?.bot_id || 'main'],
    queryFn: async () => {
      if (!user?.id) return [];

      // CRITICAL: Filter by specific bot_id if available, otherwise this component
      // should not be used for main platform (main platform uses Dashboard.tsx)
      // If botConfig is null but we're in this component, something is wrong
      if (!botConfig?.bot_id) {
        console.warn('ResellerHistoryList: No bot_id available, returning empty');
        return [];
      }

      const { data, error } = await supabase
        .from('activations')
        .select('*')
        .eq('user_id', user.id)
        .eq('source_bot_id', botConfig.bot_id) // CRITICAL: Always filter by bot_id
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('ResellerHistoryList query error:', error);
        throw error;
      }
      
      console.log(`ResellerHistoryList: Loaded ${data?.length || 0} activations for bot ${botConfig.bot_id}`);
      return data as Activation[];
    },
    // Only run query when both user and bot are loaded
    enabled: !!user?.id && !!botConfig?.bot_id,
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const copyToClipboard = (text: string, label: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    toast.success(`${label} copiado!`, {
      icon: <Copy className="h-4 w-4" />,
    });
  };

  const handleActivationClick = (activationId: string) => {
    navigate(`/reseller/activation/${activationId}`);
  };

  if (isLoading) {
    return (
      <div className="flex-1 px-4 py-4 pb-24 overflow-y-auto">
        <div className="space-y-2.5">
          {[...Array(5)].map((_, i) => (
            <ActivationSkeleton key={i} index={i} />
          ))}
        </div>
      </div>
    );
  }

  if (!activations || activations.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex-1 flex items-center justify-center text-white/40 px-4"
      >
        <div className="text-center">
          <motion.div 
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.4 }}
            className="w-16 h-16 rounded-2xl bg-white/[0.03] flex items-center justify-center mx-auto mb-4"
          >
            <History className="h-8 w-8 text-white/20" />
          </motion.div>
          <p className="font-medium">Nenhuma ativação</p>
          <p className="text-sm text-white/30 mt-1">Suas ativações aparecerão aqui</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="flex-1 px-4 py-4 pb-24 overflow-y-auto">
      {/* Pull to refresh indicator */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-center mb-3"
      >
        <motion.button
          whileTap={{ scale: 0.95, rotate: 180 }}
          onClick={handleRefresh}
          className="flex items-center gap-2 text-white/30 hover:text-white/50 text-xs transition-colors"
        >
          <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
          Atualizar
        </motion.button>
      </motion.div>

      <div className="space-y-2.5">
        <AnimatePresence>
          {activations.map((activation, index) => {
            const status = statusConfig[activation.status] || statusConfig.pending;
            const StatusIcon = status.icon;
            const CircleLogo = getCircleLogo(activation.service_code);
            const isActive = activation.status === 'waiting_sms';

            return (
              <motion.div
                key={activation.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.03, 0.3), duration: 0.2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleActivationClick(activation.id)}
                className={`rounded-2xl p-4 border transition-all cursor-pointer
                  ${isActive 
                    ? 'bg-gradient-to-r from-blue-500/10 to-transparent border-blue-500/20 hover:border-blue-500/30' 
                    : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.05]'
                  }
                `}
              >
                {/* Header */}
                <div className="flex items-center gap-3 mb-3">
                  {/* Service Icon */}
                  <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 ring-1 ring-white/10">
                    {CircleLogo ? (
                      <CircleLogo className="w-10 h-10" />
                    ) : (
                      <div className="w-full h-full bg-white/10 flex items-center justify-center rounded-full">
                        <span className="text-white/60 font-semibold text-xs">
                          {activation.service_code.substring(0, 2).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate">{activation.service_name}</p>
                    <p className="text-xs text-white/40">
                      {format(new Date(activation.created_at), "dd/MM 'às' HH:mm", { locale: ptBR })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <motion.div 
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${status.bgColor} ${status.color}`}
                    >
                      <StatusIcon className="h-3 w-3" />
                      <span>{status.label}</span>
                    </motion.div>
                    <ChevronRight className="h-4 w-4 text-white/20" />
                  </div>
                </div>

                {/* Phone Number */}
                {activation.phone_number && (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={(e) => copyToClipboard(activation.phone_number!, 'Número', e)}
                    className="flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-2 group text-sm"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span className="font-mono">{activation.phone_number}</span>
                    <Copy className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </motion.button>
                )}

                {/* SMS Code */}
                {activation.sms_code && (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={(e) => copyToClipboard(activation.sms_code!, 'Código', e)}
                    className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 transition-colors group text-sm"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span className="font-mono font-medium">{activation.sms_code}</span>
                    <Copy className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </motion.button>
                )}

                {/* Footer */}
                <div className="flex items-center justify-end mt-3 pt-3 border-t border-white/[0.06]">
                  <span className="font-medium text-white/50 text-sm">
                    R$ {activation.price.toFixed(2)}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};
