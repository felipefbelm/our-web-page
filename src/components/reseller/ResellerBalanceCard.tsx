import { Wallet, User, LayoutDashboard, Clock, HelpCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useResellerBalance } from '@/hooks/useResellerBalance';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ResellerBalanceCardProps {
  onRecharge: () => void;
  onNavigate?: (tab: 'services' | 'history' | 'panel' | 'help') => void;
}

// Animated number component for smooth balance updates
const AnimatedBalance = ({ value, isLoading }: { value: number; isLoading: boolean }) => {
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 h-8">
        <div className="w-24 h-6 bg-white/10 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <motion.p 
      key={value}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-2xl font-bold text-white tracking-tight"
    >
      R$ {value.toFixed(2).replace('.', ',')}
    </motion.p>
  );
};

export const ResellerBalanceCard = ({ onRecharge, onNavigate }: ResellerBalanceCardProps) => {
  const { user } = useAuth();
  const { balance, isLoading, refetch } = useResellerBalance();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  if (!user) {
    return null;
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-4 mb-4"
    >
      <div className="relative overflow-hidden bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/[0.08] rounded-2xl p-5">
        {/* Animated accent glow */}
        <motion.div 
          animate={{ 
            opacity: [0.1, 0.2, 0.1],
            x: [0, 10, 0]
          }}
          transition={{ 
            duration: 4, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl" 
        />
        
        <div className="relative flex items-center justify-between">
          {/* Clickable Balance Area */}
          <motion.button 
            whileTap={{ scale: 0.98 }}
            onClick={onRecharge}
            className="flex items-center gap-4 text-left group"
          >
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors"
            >
              <Wallet className="h-6 w-6 text-white/60 group-hover:text-white/80 transition-colors" />
            </motion.div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-white/40 text-sm mb-0.5">Seu saldo</p>
                <motion.button
                  whileTap={{ scale: 0.9, rotate: 180 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRefresh();
                  }}
                  className="p-1 -m-1 text-white/30 hover:text-white/60 transition-colors"
                >
                  <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
                </motion.button>
              </div>
              <AnimatedBalance value={balance} isLoading={isLoading} />
            </div>
          </motion.button>

          {/* Profile Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <motion.div whileTap={{ scale: 0.95 }}>
                <Button 
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all"
                >
                  <User className="h-5 w-5" />
                </Button>
              </motion.div>
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="end" 
              className="w-52 bg-zinc-900/95 backdrop-blur-xl border-white/10 text-white"
            >
              <motion.div 
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="px-3 py-2 border-b border-white/10"
              >
                <p className="text-sm font-medium text-white truncate">{user.email}</p>
                <p className="text-xs text-white/50">Minha conta</p>
              </motion.div>
              
              <DropdownMenuItem 
                onClick={() => onNavigate?.('panel')}
                className="gap-3 py-2.5 text-white/80 hover:text-white focus:text-white focus:bg-white/10 cursor-pointer"
              >
                <LayoutDashboard className="h-4 w-4" />
                Painel
              </DropdownMenuItem>
              
              <DropdownMenuItem 
                onClick={() => onNavigate?.('history')}
                className="gap-3 py-2.5 text-white/80 hover:text-white focus:text-white focus:bg-white/10 cursor-pointer"
              >
                <Clock className="h-4 w-4" />
                Histórico
              </DropdownMenuItem>
              
              <DropdownMenuItem 
                onClick={onRecharge}
                className="gap-3 py-2.5 text-white/80 hover:text-white focus:text-white focus:bg-white/10 cursor-pointer"
              >
                <Wallet className="h-4 w-4" />
                Recarregar
              </DropdownMenuItem>
              
              <DropdownMenuSeparator className="bg-white/10" />
              
              <DropdownMenuItem 
                className="gap-3 py-2.5 text-white/80 hover:text-white focus:text-white focus:bg-white/10 cursor-pointer"
                onClick={() => onNavigate?.('help')}
              >
                <HelpCircle className="h-4 w-4" />
                Ajuda
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </motion.div>
  );
};
