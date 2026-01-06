import { useState, useMemo, useEffect } from 'react';
import { Search, ChevronRight, Heart } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import serviceNamesJson from '@/data/services.json';
import { getCircleLogo } from '@/lib/circleLogos';
import { useResellerBotContext } from '@/hooks/useResellerBot';

interface Service {
  code: string;
  name: string;
}

interface ResellerServiceListProps {
  onSelectService: (service: { code: string; name: string }) => void;
}

const serviceNames: Record<string, string> = serviceNamesJson;

const priorityServices = ['wa', 'go', 'tg'];

// Skeleton loading component
const ServiceSkeleton = ({ index }: { index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.05, duration: 0.3 }}
    className="w-full flex items-center gap-3.5 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06]"
  >
    <div className="w-11 h-11 rounded-full bg-white/10 animate-pulse" />
    <div className="flex-1 space-y-2">
      <div className="h-4 w-32 bg-white/10 rounded animate-pulse" />
      <div className="h-3 w-20 bg-white/5 rounded animate-pulse" />
    </div>
    <div className="w-8 h-8 rounded-full bg-white/5 animate-pulse" />
  </motion.div>
);

export const ResellerServiceList = ({ onSelectService }: ResellerServiceListProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { botConfig } = useResellerBotContext();

  // Simulate initial loading for smooth animation
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  // Load favorites from localStorage on mount
  useEffect(() => {
    const storageKey = `reseller_favorites_${botConfig?.bot_id || 'default'}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch {
        setFavorites([]);
      }
    }
  }, [botConfig?.bot_id]);

  // Save favorites to localStorage
  const saveFavorites = (newFavorites: string[]) => {
    const storageKey = `reseller_favorites_${botConfig?.bot_id || 'default'}`;
    localStorage.setItem(storageKey, JSON.stringify(newFavorites));
    setFavorites(newFavorites);
  };

  const toggleFavorite = (e: React.MouseEvent, serviceCode: string) => {
    e.stopPropagation();
    if (favorites.includes(serviceCode)) {
      saveFavorites(favorites.filter(f => f !== serviceCode));
    } else {
      saveFavorites([...favorites, serviceCode]);
    }
  };

  const services = useMemo(() => {
    const allServices = Object.entries(serviceNames).map(([code, name]) => ({
      code,
      name,
    }));

    return allServices.sort((a, b) => {
      const aIsPriority = priorityServices.includes(a.code.toLowerCase());
      const bIsPriority = priorityServices.includes(b.code.toLowerCase());
      const aIsFavorite = favorites.includes(a.code);
      const bIsFavorite = favorites.includes(b.code);
      
      // Priority services come first
      if (aIsPriority && !bIsPriority) return -1;
      if (!aIsPriority && bIsPriority) return 1;
      
      // Among priority services, maintain their order
      if (aIsPriority && bIsPriority) {
        return priorityServices.indexOf(a.code.toLowerCase()) - priorityServices.indexOf(b.code.toLowerCase());
      }
      
      // Favorites come after priority, before others
      if (aIsFavorite && !bIsFavorite) return -1;
      if (!aIsFavorite && bIsFavorite) return 1;
      
      // Alphabetical for the rest
      return a.name.localeCompare(b.name);
    });
  }, [favorites]);

  const filteredServices = services.filter(service =>
    service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleServiceClick = (service: Service) => {
    onSelectService({
      code: service.code,
      name: service.name,
    });
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="px-4 mb-4"
      >
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
          <Input
            placeholder="Buscar serviço..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-12 bg-white/[0.03] border-white/[0.06] text-white placeholder:text-white/30 rounded-xl focus:border-blue-500/50 focus:ring-blue-500/20"
          />
        </div>
      </motion.div>

      {/* Service List */}
      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(8)].map((_, i) => (
              <ServiceSkeleton key={i} index={i} />
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-12 text-white/40"
          >
            <Search className="h-10 w-10 mx-auto mb-3 opacity-50" />
            <p>Nenhum serviço encontrado</p>
          </motion.div>
        ) : (
          <div className="space-y-2">
            {filteredServices.map((service, index) => {
              const CircleLogo = getCircleLogo(service.code);
              const isPriority = priorityServices.includes(service.code.toLowerCase());
              const isFavorite = favorites.includes(service.code);
              
              return (
                <motion.button
                  key={service.code}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ 
                    delay: Math.min(index * 0.03, 0.5), 
                    duration: 0.3,
                    ease: "easeOut"
                  }}
                  onClick={() => handleServiceClick(service)}
                  className={`w-full flex items-center gap-3.5 p-3.5 rounded-xl transition-all text-left group
                    ${isPriority 
                      ? 'bg-gradient-to-r from-blue-500/10 to-transparent border border-blue-500/20 hover:border-blue-500/30' 
                      : isFavorite
                        ? 'bg-gradient-to-r from-pink-500/10 to-transparent border border-pink-500/20 hover:border-pink-500/30'
                        : 'bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06]'
                    }
                    hover:scale-[1.01] active:scale-[0.99]
                  `}
                >
                  {/* Icon */}
                  <div className="w-11 h-11 rounded-full overflow-hidden flex-shrink-0 ring-1 ring-white/10">
                    {CircleLogo ? (
                      <CircleLogo className="w-11 h-11" />
                    ) : (
                      <div className="w-full h-full bg-white/10 flex items-center justify-center rounded-full">
                        <span className="text-white/60 font-semibold text-sm">
                          {service.code.substring(0, 2).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Name */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate">
                      {service.name}
                    </p>
                    {isPriority && (
                      <p className="text-xs text-blue-400/70 mt-0.5">Popular</p>
                    )}
                    {isFavorite && !isPriority && (
                      <p className="text-xs text-pink-400/70 mt-0.5">Favorito</p>
                    )}
                  </div>

                  {/* Favorite Button */}
                  <button
                    onClick={(e) => toggleFavorite(e, service.code)}
                    className={`p-2 rounded-full transition-all flex-shrink-0
                      ${isFavorite 
                        ? 'text-pink-400 hover:text-pink-300' 
                        : 'text-white/20 hover:text-white/40'
                      }
                    `}
                  >
                    <Heart 
                      className={`h-5 w-5 transition-all ${isFavorite ? 'fill-current scale-110' : ''}`} 
                    />
                  </button>

                  <ChevronRight className="h-4 w-4 text-white/20 flex-shrink-0 group-hover:text-white/40 transition-colors" />
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
