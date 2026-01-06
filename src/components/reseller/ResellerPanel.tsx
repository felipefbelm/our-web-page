import { ArrowLeft, User, Calendar, Wallet, Hash, Clock, Shield, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useResellerBalance } from '@/hooks/useResellerBalance';
import { useResellerBotContext } from '@/hooks/useResellerBot';
import { motion } from 'framer-motion';

interface ResellerPanelProps {
  onBack: () => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0 }
};

export const ResellerPanel = ({ onBack }: ResellerPanelProps) => {
  const { user, profile } = useAuth();
  const { botConfig, isLoading: isBotLoading } = useResellerBotContext();
  const { balance, isLoading: isBalanceLoading } = useResellerBalance();

  // Ensure bot context is loaded before displaying data
  if (isBotLoading || !botConfig?.bot_id) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-white/50 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Subtle gradient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent" />
        <motion.div 
          animate={{ 
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{ 
            duration: 4, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-20 right-10 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl"
        />
      </div>
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-10 bg-black/80 backdrop-blur-xl border-b border-white/[0.06]"
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <motion.div whileTap={{ scale: 0.9 }}>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={onBack}
              className="text-white/60 hover:text-white hover:bg-white/5"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </motion.div>
          <div className="flex-1">
            <h1 className="font-semibold">Meu Painel</h1>
            <p className="text-xs text-white/40">Informações da conta</p>
          </div>
        </div>
      </motion.div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="p-4 space-y-4 relative"
      >
        {/* Profile Card */}
        <motion.div 
          variants={itemVariants}
          className="bg-gradient-to-br from-blue-500/10 to-transparent rounded-2xl border border-blue-500/20 p-6 relative overflow-hidden"
        >
          <motion.div 
            className="absolute -top-10 -right-10 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          <div className="flex items-center gap-4 relative">
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="w-16 h-16 rounded-2xl bg-blue-500/20 flex items-center justify-center"
            >
              <User className="h-8 w-8 text-blue-400" />
            </motion.div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold text-white truncate">
                {profile?.full_name || (profile as any)?.telegram_username || 'Usuário'}
              </h2>
              {(profile as any)?.telegram_username && (
                <p className="text-blue-400/70 text-sm">@{(profile as any).telegram_username}</p>
              )}
            </div>
          </div>
        </motion.div>

        {/* Balance Card */}
        <motion.div 
          variants={itemVariants}
          whileHover={{ scale: 1.01 }}
          className="bg-white/[0.03] rounded-2xl border border-white/[0.06] p-5"
        >
          <div className="flex items-center gap-4">
            <motion.div 
              animate={{ rotate: [0, 5, 0, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center"
            >
              <Wallet className="h-6 w-6 text-emerald-400" />
            </motion.div>
            <div>
              <p className="text-white/40 text-sm">Saldo disponível</p>
              <motion.p 
                key={balance}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl font-bold text-emerald-400"
              >
                R$ {balance.toFixed(2).replace('.', ',')}
              </motion.p>
            </div>
          </div>
        </motion.div>

        {/* Account Details */}
        <motion.div 
          variants={itemVariants}
          className="bg-white/[0.03] rounded-2xl border border-white/[0.06] p-4 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-3 w-3 text-blue-400/70" />
            <p className="text-xs text-blue-400/70 uppercase tracking-wider font-medium">
              Detalhes da Conta
            </p>
          </div>
          
          <div className="space-y-3">
            {profile?.unique_id && (
              <motion.div 
                whileHover={{ x: 3 }}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                  <Hash className="h-5 w-5 text-white/50" />
                </div>
                <div>
                  <p className="text-xs text-white/40">ID do Usuário</p>
                  <p className="text-white/80 font-mono">#{profile.unique_id}</p>
                </div>
              </motion.div>
            )}

            {(profile as any)?.telegram_username && (
              <motion.div 
                whileHover={{ x: 3 }}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                  <User className="h-5 w-5 text-white/50" />
                </div>
                <div>
                  <p className="text-xs text-white/40">Telegram</p>
                  <p className="text-white/80">@{(profile as any).telegram_username}</p>
                </div>
              </motion.div>
            )}

            <motion.div 
              whileHover={{ x: 3 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-white/50" />
              </div>
              <div>
                <p className="text-xs text-white/40">Membro desde</p>
                <p className="text-white/80">
                  {profile?.created_at 
                    ? new Date(profile.created_at).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric'
                      })
                    : '-'
                  }
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3">
          <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-white/[0.03] rounded-2xl border border-white/[0.06] p-4 text-center"
          >
            <motion.div 
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-2"
            >
              <Clock className="h-5 w-5 text-emerald-400" />
            </motion.div>
            <p className="text-xs text-white/40 mb-1">Status</p>
            <p className="text-sm font-medium text-emerald-400">Ativo</p>
          </motion.div>
          <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-white/[0.03] rounded-2xl border border-white/[0.06] p-4 text-center"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center mx-auto mb-2">
              <Shield className="h-5 w-5 text-blue-400" />
            </div>
            <p className="text-xs text-white/40 mb-1">Conta</p>
            <p className="text-sm font-medium text-blue-400">Verificada</p>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};
