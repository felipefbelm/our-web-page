import { useState } from 'react';
import { Smartphone, History } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useResellerBotContext } from '@/hooks/useResellerBot';
import { useAuth } from '@/contexts/AuthContext';
import { ResellerBalanceCard } from './ResellerBalanceCard';
import { ResellerServiceList } from './ResellerServiceList';
import { ResellerAuth } from './ResellerAuth';
import { ResellerCountryList } from './ResellerCountryList';
import { ResellerHistoryList } from './ResellerHistoryList';
import { ResellerRecharge } from './ResellerRecharge';
import { ResellerPanel } from './ResellerPanel';
import { ResellerHelp } from './ResellerHelp';
import { ResellerBrandHeader } from './ResellerBrandHeader';
import { TelegramWebAppInit } from '@/components/TelegramWebAppInit';

type Tab = 'services' | 'history';
type View = 'main' | 'recharge' | 'panel' | 'help';

interface SelectedService {
  code: string;
  name: string;
  icon?: React.ReactNode;
}

// Animation variants for page transitions
const pageVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 }
};

const fadeVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 }
};

// Loading skeleton component
const LoadingSkeleton = () => (
  <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative"
    >
      <div className="w-12 h-12 rounded-full border-2 border-white/10 border-t-blue-500 animate-spin" />
      <div className="absolute inset-0 w-12 h-12 rounded-full bg-blue-500/20 blur-xl" />
    </motion.div>
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="text-white/40 text-sm"
    >
      Carregando...
    </motion.p>
  </div>
);

export const ResellerAppLayout = () => {
  const [activeTab, setActiveTab] = useState<Tab>('services');
  const [currentView, setCurrentView] = useState<View>('main');
  const [selectedService, setSelectedService] = useState<SelectedService | null>(null);
  const { botConfig, isLoading, isResellerBot } = useResellerBotContext();
  const { user, loading: authLoading } = useAuth();

  // Show loading while checking auth and bot config
  if (isLoading || authLoading) {
    return <LoadingSkeleton />;
  }

  // If no bot config found (main bot or invalid bot), show message
  // This prevents showing reseller data when accessing from main bot
  if (!isResellerBot || !botConfig?.bot_id) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center"
      >
        <TelegramWebAppInit />
        <div className="w-16 h-16 rounded-2xl bg-white/[0.03] flex items-center justify-center mx-auto mb-4">
          <Smartphone className="h-8 w-8 text-white/20" />
        </div>
        <h2 className="text-xl font-semibold text-white mb-2">Bot não encontrado</h2>
        <p className="text-white/50 text-sm max-w-xs">
          Este MiniApp precisa ser acessado através de um bot de revendedor válido.
        </p>
      </motion.div>
    );
  }

  // Show login if not authenticated - only Telegram auth
  if (!user) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-black flex flex-col"
      >
        <TelegramWebAppInit />
        <ResellerBrandHeader />
        <ResellerAuth />
      </motion.div>
    );
  }

  // Show recharge view
  if (currentView === 'recharge') {
    return (
      <motion.div 
        key="recharge"
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.2 }}
        className="min-h-screen bg-black flex flex-col"
      >
        <TelegramWebAppInit />
        <ResellerBrandHeader />
        <ResellerRecharge onBack={() => setCurrentView('main')} />
      </motion.div>
    );
  }

  // Show panel view
  if (currentView === 'panel') {
    return (
      <motion.div 
        key="panel"
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.2 }}
        className="min-h-screen bg-black flex flex-col"
      >
        <TelegramWebAppInit />
        <ResellerBrandHeader />
        <ResellerPanel onBack={() => setCurrentView('main')} />
      </motion.div>
    );
  }

  // Show help view
  if (currentView === 'help') {
    return (
      <motion.div 
        key="help"
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.2 }}
        className="min-h-screen bg-black flex flex-col"
      >
        <TelegramWebAppInit />
        <ResellerBrandHeader />
        <ResellerHelp onBack={() => setCurrentView('main')} />
      </motion.div>
    );
  }

  // Show country list if service is selected
  if (selectedService) {
    return (
      <motion.div 
        key="countries"
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.2 }}
        className="min-h-screen bg-black flex flex-col"
      >
        <TelegramWebAppInit />
        <ResellerBrandHeader />
        <ResellerCountryList
          service={selectedService}
          onBack={() => setSelectedService(null)}
        />
      </motion.div>
    );
  }

  const handleNavigate = (tab: 'services' | 'history' | 'panel' | 'help') => {
    if (tab === 'panel' || tab === 'help') {
      setCurrentView(tab);
    } else {
      setActiveTab(tab);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative">
      <TelegramWebAppInit />
      <ResellerBrandHeader />
      
      {/* Animated gradient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent" />
        <motion.div 
          animate={{ 
            opacity: [0.3, 0.5, 0.3],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            duration: 8, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl"
        />
      </div>

      {/* Balance Card */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="pt-4 relative z-10"
      >
        <ResellerBalanceCard 
          onRecharge={() => setCurrentView('recharge')} 
          onNavigate={handleNavigate}
        />
      </motion.div>

      {/* Content with tab transitions */}
      <div className="flex-1 flex flex-col relative z-10">
        <AnimatePresence mode="wait">
          {activeTab === 'services' && (
            <motion.div
              key="services-tab"
              variants={fadeVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.15 }}
              className="flex-1 flex flex-col"
            >
              <ResellerServiceList onSelectService={setSelectedService} />
            </motion.div>
          )}
          {activeTab === 'history' && (
            <motion.div
              key="history-tab"
              variants={fadeVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.15 }}
              className="flex-1 flex flex-col"
            >
              <ResellerHistoryList />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Navigation with haptic-style feedback */}
      <nav className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-xl border-t border-white/[0.06] px-4 py-3 z-50">
        <div className="flex items-center justify-around max-w-md mx-auto">
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setActiveTab('services')}
            className={`relative flex flex-col items-center gap-1.5 px-8 py-2 rounded-xl transition-all ${
              activeTab === 'services'
                ? 'text-blue-400'
                : 'text-white/40 hover:text-white/60'
            }`}
          >
            {activeTab === 'services' && (
              <motion.div
                layoutId="tab-indicator"
                className="absolute inset-0 bg-blue-500/10 rounded-xl"
                transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
              />
            )}
            <Smartphone className="h-5 w-5 relative z-10" />
            <span className="text-xs font-medium relative z-10">Serviços</span>
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setActiveTab('history')}
            className={`relative flex flex-col items-center gap-1.5 px-8 py-2 rounded-xl transition-all ${
              activeTab === 'history'
                ? 'text-blue-400'
                : 'text-white/40 hover:text-white/60'
            }`}
          >
            {activeTab === 'history' && (
              <motion.div
                layoutId="tab-indicator"
                className="absolute inset-0 bg-blue-500/10 rounded-xl"
                transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
              />
            )}
            <History className="h-5 w-5 relative z-10" />
            <span className="text-xs font-medium relative z-10">Histórico</span>
          </motion.button>
        </div>
      </nav>
    </div>
  );
};
