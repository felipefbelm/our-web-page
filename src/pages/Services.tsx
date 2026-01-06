import { useState, useEffect } from "react";

import { Footer } from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, RefreshCw, Heart, PackageX } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import servicesMap from "@/data/services.json";
import { ServiceSelectDialog } from "@/components/ServiceSelectDialog";
import { ServiceCard } from "@/components/ServiceCard";
import { SkeletonCard } from "@/components/ui/skeleton-card";
import { EmptyState } from "@/components/EmptyState";
import { useFavorites } from "@/hooks/useFavorites";
import { calculateServicePrice, getMarginForService } from "@/lib/priceCalculations";
import { cn } from "@/lib/utils";
import { useSearchParams } from "react-router-dom";
import { useResellerBotContext } from "@/hooks/useResellerBot";

// Traduções de nomes de serviços comuns
const serviceTranslations: Record<string, string> = {
  "Any other": "Qualquer outro",
  "Any": "Qualquer",
  "Other": "Outro",
  "Unknown": "Desconhecido",
  "Virtual": "Virtual",
  "Real": "Real",
  "Temporary": "Temporário",
  "Permanent": "Permanente",
};

// Overrides pontuais para nomes exibidos no app
const serviceNameOverrides: Record<string, string> = {
  go: "Google",
};

const translateServiceName = (name: string): string => {
  return serviceTranslations[name] || name;
};

const Services = () => {
  const [services, setServices] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<{ code: string; name: string; price?: number } | null>(null);
  const { favorites, toggleFavorite, isFavorite } = useFavorites();
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get("tab") || "all";
  const preSelectedService = searchParams.get("service");
  const preSelectedName = searchParams.get("name");
  
  // Get reseller bot context for applying reseller margin
  const { isResellerBot, botConfig } = useResellerBotContext();

  useEffect(() => {
    fetchServices();
  }, [isResellerBot, botConfig?.reseller_margin]);

  useEffect(() => {
    if (preSelectedService && preSelectedName && !loading) {
      setSelectedService({ code: preSelectedService, name: decodeURIComponent(preSelectedName) });
      setDialogOpen(true);
    }
  }, [preSelectedService, preSelectedName, loading]);

  const fetchServices = async (showToast = false) => {
    if (showToast) setRefreshing(true);
    else setLoading(true);
    
    try {
      const allLocalServices = Object.entries(servicesMap as Record<string, string>).map(([code, name]) => ({
        service_code: code,
        service_name: name,
        category: 'geral',
        price: 0,
        available_count: 0,
      }));

      try {
        const [
          { data: apiResp },
          { data: svcRows },
          { data: rateRows },
          { data: settingsData },
          { data: { user } },
        ] = await Promise.all([
          supabase.functions.invoke("get-services"),
          supabase.from("services").select("service_code, price, available_count, is_active, profit_margin"),
          supabase
            .from("exchange_rates")
            .select("rate")
            .eq("currency_from", "USD")
            .eq("currency_to", "BRL")
            .order("created_at", { ascending: false })
            .limit(1),
          supabase.functions.invoke("public-settings"),
          supabase.auth.getUser(),
        ]);

        // Handle both old format (array) and new format ({ services: [...], primary_provider: string })
        const apiData = Array.isArray(apiResp) ? apiResp : (apiResp?.services || []);
        const primaryProvider = apiResp?.primary_provider || 'herosms';
        const apiServicesMap = new Map(apiData.map((s: any) => [s.service_code, s]));
        const servicesTableMap = new Map((svcRows ?? []).map((s: any) => [s.service_code, s]));
        const exchangeRate = Number(rateRows?.[0]?.rate ?? 0);
        const globalMargin = Number(settingsData?.profit_margin ?? 0);
        const pwaDiscount = Number(settingsData?.pwa_discount ?? 0);
        
        let isPWAUser = false;
        if (user) {
          const { data: profileData } = await supabase
            .from("profiles")
            .select("is_pwa_user")
            .eq("id", user.id)
            .single();
          isPWAUser = profileData?.is_pwa_user || false;
        }
        
        if (!globalMargin) {
          toast.warning("Margem global 0%", {
            description: "Usando apenas margens específicas por serviço ou preços da API.",
          });
        }

        const mergedServices = allLocalServices.map((localService) => {
          const api = apiServicesMap.get(localService.service_code) as any;
          const svc = servicesTableMap.get(localService.service_code) as any;

          const marginForService = svc ? getMarginForService(svc.profit_margin, globalMargin) : globalMargin;

          // Calculate fallback price from database if available
          const fallbackPrice = svc && exchangeRate && Number(svc.price) > 0
            ? calculateServicePrice({
                priceUSD: Number(svc.price),
                exchangeRate,
                margin: marginForService,
                pwaDiscount,
                isPWAUser
              }).finalPrice
            : 0;

          // Use API price if valid and > 0, otherwise use fallback from database
          let client_price = api?.price && api.price > 0 ? Number(api.price) : fallbackPrice;
          
          // Apply PWA discount only if using API price (fallback already has it applied)
          if (api?.price && api.price > 0 && isPWAUser && pwaDiscount > 0) {
            client_price = Number((client_price * (1 - pwaDiscount / 100)).toFixed(2));
          }

          // Apply reseller margin if accessing via reseller bot
          if (isResellerBot && botConfig?.reseller_margin && botConfig.reseller_margin > 0) {
            client_price = Number((client_price * (1 + botConfig.reseller_margin / 100)).toFixed(2));
          }
          
          const rawName = api?.service_name || svc?.service_name || localService.service_name;
          const normalizedName =
            serviceNameOverrides[localService.service_code.toLowerCase()] ?? rawName;

          // Check if service is unavailable on primary provider (OnlineSim)
          const unavailableOnPrimary = api?.unavailable_on_primary || false;

          return {
            ...localService,
            service_name: translateServiceName(normalizedName),
            category: api?.category || svc?.category || 'geral',
            price: api?.price || svc?.price || 0,
            client_price,
            available_count: api?.available_count ?? svc?.available_count ?? 0,
            is_active: svc?.is_active ?? true,
            available_on_onlinesim: api?.available_on_onlinesim ?? true,
            unavailable_on_primary: unavailableOnPrimary,
          };
        }).filter(s => s.is_active);

        // Priorizar WhatsApp, Google e Telegram no topo
        const priorityServices = ['wa', 'go', 'tg'];
        const sortedServices = mergedServices.sort((a, b) => {
          const aIsPriority = priorityServices.includes(a.service_code.toLowerCase());
          const bIsPriority = priorityServices.includes(b.service_code.toLowerCase());
          
          // Se ambos são prioritários, manter ordem da lista de prioridade
          if (aIsPriority && bIsPriority) {
            return priorityServices.indexOf(a.service_code.toLowerCase()) - 
                   priorityServices.indexOf(b.service_code.toLowerCase());
          }
          
          // Se apenas A é prioritário, vem primeiro
          if (aIsPriority && !bIsPriority) return -1;
          
          // Se apenas B é prioritário, vem primeiro
          if (!aIsPriority && bIsPriority) return 1;
          
          // Para os demais, ordem alfabética
          return a.service_name.localeCompare(b.service_name);
        });
        
        setServices(sortedServices);

        if (showToast) {
          toast.success("Serviços atualizados", {
            description: `${mergedServices.length} serviços disponíveis`,
          });
        }
      } catch (error) {
        console.error('Error fetching services:', error);
        setServices(allLocalServices);
        if (showToast) {
          toast.error("Erro ao atualizar serviços");
        }
      }
    } catch (error) {
      console.error('Fatal error:', error);
      toast.error("Erro ao carregar serviços");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filteredServices = services.filter((service) =>
    service.service_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.service_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredFavorites = filteredServices.filter((service) =>
    favorites.has(service.service_code)
  );

  return (
    <div className="min-h-screen bg-background">
      
      {/* Hero Section Moderna com Gradiente */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10 pt-24 pb-16">
        {/* Grid Background Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8882_1px,transparent_1px),linear-gradient(to_bottom,#8882_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto space-y-6"
          >
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                Serviços de SMS
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Escolha entre <span className="text-primary font-semibold">{services.length}+ serviços</span> disponíveis
            </p>
            
            {/* Search Bar Modernizada - Otimizada para Mobile */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="relative max-w-2xl mx-auto"
            >
              <Search className="absolute left-4 md:left-5 top-1/2 -translate-y-1/2 h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar por WhatsApp, Instagram..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 md:pl-14 h-12 md:h-16 text-base md:text-lg bg-background/80 backdrop-blur-sm border-2 hover:border-primary/50 focus:border-primary transition-all shadow-lg"
              />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12 pb-32">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            {/* Stats Bar */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-3"
            >
              <div className="group relative overflow-hidden bg-gradient-to-br from-primary/10 to-primary/5 backdrop-blur-sm rounded-xl p-4 border border-primary/20 hover:border-primary/40 transition-all">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <div className="text-2xl font-bold text-primary mb-0.5">{services.length}</div>
                  <div className="text-xs text-muted-foreground">Serviços Disponíveis</div>
                </div>
              </div>
              
              <div className="group relative overflow-hidden bg-gradient-to-br from-green-500/10 to-green-500/5 backdrop-blur-sm rounded-xl p-4 border border-green-500/20 hover:border-green-500/40 transition-all">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <div className="text-2xl font-bold text-green-500 mb-0.5">{filteredFavorites.length}</div>
                  <div className="text-xs text-muted-foreground">Favoritos</div>
                </div>
              </div>
              
              <div className="group relative overflow-hidden bg-gradient-to-br from-blue-500/10 to-blue-500/5 backdrop-blur-sm rounded-xl p-4 border border-blue-500/20 hover:border-blue-500/40 transition-all">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <div className="text-2xl font-bold text-blue-500 mb-0.5">{filteredServices.length}</div>
                  <div className="text-xs text-muted-foreground">Resultados</div>
                </div>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => fetchServices(true)}
                disabled={refreshing}
                className="group relative overflow-hidden bg-gradient-to-br from-orange-500/10 to-orange-500/5 backdrop-blur-sm rounded-xl p-4 border border-orange-500/20 hover:border-orange-500/40 transition-all disabled:opacity-50"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex flex-col items-center justify-center h-full">
                  <RefreshCw className={cn(
                    "h-5 w-5 mb-1 text-orange-500 transition-transform",
                    refreshing && "animate-spin"
                  )} />
                  <div className="text-xs text-muted-foreground">Atualizar</div>
                </div>
              </motion.button>
            </motion.div>

            {/* Tabs Modernizadas */}
            <Tabs defaultValue={defaultTab} className="w-full">
              <div className="flex items-center justify-center mb-8">
                <TabsList className="inline-flex h-14 items-center justify-center rounded-2xl bg-muted/50 backdrop-blur-sm p-1.5 shadow-lg">
                  <TabsTrigger 
                    value="favorites" 
                    className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-md rounded-xl px-8 h-11 transition-all"
                  >
                    <Heart className="h-4 w-4" />
                    <span className="font-semibold">Favoritos</span>
                    <Badge variant="secondary" className="ml-2 bg-primary/10 text-primary border-0">
                      {filteredFavorites.length}
                    </Badge>
                  </TabsTrigger>
                  <TabsTrigger 
                    value="all" 
                    className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-md rounded-xl px-8 h-11 transition-all"
                  >
                    <span className="font-semibold">Todos</span>
                    <Badge variant="secondary" className="ml-2 bg-primary/10 text-primary border-0">
                      {filteredServices.length}
                    </Badge>
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="favorites" className="mt-0">
                {filteredFavorites.length === 0 ? (
                  <EmptyState
                    icon={Heart}
                    title={searchTerm ? 'Nenhum favorito encontrado' : 'Nenhum favorito adicionado'}
                    description={searchTerm 
                      ? 'Tente buscar com outros termos' 
                      : 'Adicione serviços aos favoritos clicando no ❤️'
                    }
                  />
                ) : (
                  <motion.div 
                    className="grid grid-cols-2 gap-4 md:gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    initial="hidden"
                    animate="visible"
                    variants={{
                      visible: {
                        transition: {
                          staggerChildren: 0.05,
                          delayChildren: 0.1
                        }
                      }
                    }}
                  >
                    {filteredFavorites.map((service) => (
                      <motion.div
                        key={service.service_code}
                        variants={{
                          hidden: { 
                            opacity: 0, 
                            y: 30,
                            scale: 0.9
                          },
                          visible: { 
                            opacity: 1, 
                            y: 0,
                            scale: 1,
                            transition: {
                              type: "spring",
                              stiffness: 100,
                              damping: 12
                            }
                          }
                        }}
                        whileHover={{ 
                          y: -8,
                          scale: 1.03,
                          transition: { duration: 0.2 }
                        }}
                      >
                        <ServiceCard
                          service={service}
                          isFavorite={isFavorite(service.service_code)}
                          onToggleFavorite={toggleFavorite}
                          onSelect={() => {
                            setSelectedService({ 
                              code: service.service_code, 
                              name: service.service_name,
                              price: service.client_price ?? service.price 
                            });
                            setDialogOpen(true);
                          }}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </TabsContent>

              <TabsContent value="all" className="mt-0">
                {filteredServices.length === 0 ? (
                  <EmptyState
                    icon={PackageX}
                    title={searchTerm ? 'Nenhum serviço encontrado' : 'Nenhum serviço disponível'}
                    description={searchTerm 
                      ? 'Tente buscar com outros termos' 
                      : 'Não há serviços disponíveis no momento'
                    }
                    actionLabel={!searchTerm ? "Tentar Novamente" : undefined}
                    onAction={!searchTerm ? fetchServices : undefined}
                  />
                ) : (
                  <motion.div 
                    className="grid grid-cols-2 gap-4 md:gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    initial="hidden"
                    animate="visible"
                    variants={{
                      visible: {
                        transition: {
                          staggerChildren: 0.05,
                          delayChildren: 0.1
                        }
                      }
                    }}
                  >
                    {filteredServices.map((service) => (
                      <motion.div
                        key={service.service_code}
                        variants={{
                          hidden: { 
                            opacity: 0, 
                            y: 30,
                            scale: 0.9
                          },
                          visible: { 
                            opacity: 1, 
                            y: 0,
                            scale: 1,
                            transition: {
                              type: "spring",
                              stiffness: 100,
                              damping: 12
                            }
                          }
                        }}
                        whileHover={{ 
                          y: -8,
                          scale: 1.03,
                          transition: { duration: 0.2 }
                        }}
                      >
                        <ServiceCard
                          service={service}
                          isFavorite={isFavorite(service.service_code)}
                          onToggleFavorite={toggleFavorite}
                          onSelect={() => {
                            setSelectedService({ 
                              code: service.service_code, 
                              name: service.service_name,
                              price: service.client_price ?? service.price 
                            });
                            setDialogOpen(true);
                          }}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </TabsContent>
            </Tabs>
          </motion.div>
        )}
        
        <ServiceSelectDialog 
          open={dialogOpen} 
          onOpenChange={setDialogOpen} 
          service={selectedService} 
        />
      </main>
      
      <Footer />
    </div>
  );
};

export default Services;
