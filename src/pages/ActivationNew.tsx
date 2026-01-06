import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { useFingerprint } from "@/hooks/useFingerprint";
import { RateLimitAlert } from "@/components/RateLimitAlert";
import { EmailConfirmationAlert } from "@/components/EmailConfirmationAlert";
import { ErrorAlert } from "@/components/ErrorAlert";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { AlertCircle, Mail, ShieldAlert, Clock, Check } from "lucide-react";
import { getCountryName } from "@/lib/countryUtils";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { calculateServicePrice, getMarginForService } from "@/lib/priceCalculations";
import { useResellerBotContext } from "@/hooks/useResellerBot";
import { Use4GWarningDialog, use4GWarningCheck } from "@/components/Use4GWarningDialog";

const ActivationNew = () => {
  const [searchParams] = useSearchParams();
  const serviceCode = searchParams.get("service");
  const selectedCountry = searchParams.get("country") || "73";
  const selectedOperator = searchParams.get("operator") || "any";
  const urlPrice = searchParams.get("price"); // Price from URL (already calculated in Services page)
  const [service, setService] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [calculatedPrice, setCalculatedPrice] = useState<number>(0);
  const [priceWithoutPWADiscount, setPriceWithoutPWADiscount] = useState<number>(0);
  const [pwaDiscountApplied, setPWADiscountApplied] = useState<number>(0);
  const [activeRestriction, setActiveRestriction] = useState<any>(null);
  const [checkingRestriction, setCheckingRestriction] = useState(true);
  const [error, setError] = useState<any>(null);
  const { fingerprint } = useFingerprint();
  const { profile, refreshProfile, emailConfirmed, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { botConfig } = useResellerBotContext();
  const { shouldShowWarning, markWarningShown } = use4GWarningCheck();
  const [show4GDialog, setShow4GDialog] = useState(false);
  const hasInsufficientBalance = !profile || Number(profile.balance) < calculatedPrice;

  useEffect(() => {
    if (serviceCode) {
      fetchServiceAndPrice();
    }
    if (user) {
      checkRestrictions();
    }
  }, [serviceCode, selectedCountry, selectedOperator, user]);

  const checkRestrictions = async () => {
    if (!user) return;
    
    setCheckingRestriction(true);
    try {
      const { data, error } = await supabase
        .from("user_restrictions")
        .select("*")
        .eq("user_id", user.id)
        .gt("restricted_until", new Date().toISOString())
        .order("restricted_until", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        setActiveRestriction(data);
      } else {
        setActiveRestriction(null);
      }
    } catch (error) {
      console.error("Error checking restrictions:", error);
    } finally {
      setCheckingRestriction(false);
    }
  };

  const fetchServiceAndPrice = async () => {
    setLoading(true);
    
    // If price is provided in URL, use it directly (from Services page)
    if (urlPrice) {
      const priceFromURL = parseFloat(urlPrice);
      if (!isNaN(priceFromURL) && priceFromURL > 0) {
        console.log('✅ Using pre-calculated price from URL:', priceFromURL);
        
        // Fetch service name
        const { data: serviceData } = await supabase
          .from("services")
          .select("*")
          .eq("service_code", serviceCode)
          .single();
        
        if (serviceData) {
          setService(serviceData);
          setCalculatedPrice(priceFromURL);
          setPriceWithoutPWADiscount(priceFromURL);
          setPWADiscountApplied(0);
        }
        setLoading(false);
        return;
      }
    }
    
    // Fallback: calculate price (legacy behavior)
    console.log('⚠️ No URL price provided, calculating from scratch...');
    
    // Fetch service from database
    const { data: serviceData, error: serviceError } = await supabase
      .from("services")
      .select("*")
      .eq("service_code", serviceCode)
      .single();

    if (serviceError || !serviceData) {
      console.error('Service not found:', serviceError);
      setLoading(false);
      return;
    }

    setService(serviceData);
    
    // 1. Get historical price if available
    const { data: priceHistory } = await supabase
      .from("service_prices")
      .select("last_paid_price_usd")
      .eq("service_code", serviceCode)
      .eq("country", selectedCountry)
      .order("last_price_updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    
    let priceUSD: number;
    let priceSource: string;
    
    // Se não houver histórico, buscar preço em tempo real da API
    if (!priceHistory) {
      console.log('No price history found, fetching real-time price from API...');
      try {
        const { data: apiData, error: apiError } = await supabase.functions.invoke("sms-metadata", {
          body: {
            type: "availability",
            service: serviceCode,
            country: selectedCountry,
          },
        });

        console.log('API response:', { apiData, apiError });

        if (!apiError && apiData?.price > 0) {
          const basePriceBRL = Number(apiData.price);
          
          // Buscar desconto PWA e status do usuário
          const [{ data: settingsResp }, { data: profileData }] = await Promise.all([
            supabase.functions.invoke("public-settings"),
            supabase.from("profiles").select("is_pwa_user").eq("id", user?.id).single(),
          ]);

          const pwaDiscount = Number(settingsResp?.pwa_discount ?? 0);
          const isPWAUser = !!profileData?.is_pwa_user;

          let finalPrice = basePriceBRL;
          let appliedPWADiscount = 0;

          if (isPWAUser && pwaDiscount > 0) {
            appliedPWADiscount = pwaDiscount;
            finalPrice = Number((basePriceBRL * (1 - pwaDiscount / 100)).toFixed(2));
            console.log('🎉 PWA Discount applied to real-time price:', {
              basePriceBRL,
              pwaDiscount,
              finalPrice,
              savings: (basePriceBRL - finalPrice).toFixed(2)
            });
          }

          console.log('Real-time price from API:', {
            basePrice: basePriceBRL,
            finalPrice,
            pwaDiscount: appliedPWADiscount,
            margin: apiData.applied_margin,
            exchangeRate: apiData.exchange_rate,
            tier: apiData.price_tier,
            available: apiData.available_count
          });

          // Atualiza estados para exibir o detalhamento do desconto
          setPriceWithoutPWADiscount(Number(basePriceBRL.toFixed(2)));
          setPWADiscountApplied(appliedPWADiscount);
          setCalculatedPrice(finalPrice);
          setLoading(false);
          return;
        } else {
          console.log('API returned no price, using base fallback. API data:', apiData);
        }
      } catch (error) {
        console.error('Error fetching real-time price:', error);
      }
    }
    
    priceUSD = priceHistory?.last_paid_price_usd 
      ? Number(priceHistory.last_paid_price_usd)
      : Number(serviceData.price);
    
    priceSource = priceHistory ? 'history' : 'base';
    console.log('Price USD:', priceUSD, `(from ${priceSource})`);
    
    // 2. Get exchange rate
    const { data: exchangeRate } = await supabase
      .from("exchange_rates")
      .select("rate")
      .eq("currency_from", "USD")
      .eq("currency_to", "BRL")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    
    const rate = exchangeRate?.rate ? Number(exchangeRate.rate) : 5.50;
    console.log('Exchange rate:', rate);
    
    // 3. Get profit margin and PWA discount (use public endpoint to bypass RLS)
    const { data: publicSettings } = await supabase.functions.invoke("public-settings");

    const globalMargin = Number(publicSettings?.profit_margin ?? 0);
    const pwaDiscount = Number(publicSettings?.pwa_discount ?? 0);

    const marginOriginal = getMarginForService(serviceData.profit_margin, globalMargin);
    
    // 4. Check if user is PWA user
    const { data: profileData } = await supabase
      .from("profiles")
      .select("is_pwa_user")
      .eq("id", user?.id)
      .single();
    
    const isPWAUser = profileData?.is_pwa_user || false;
    
    // 5. Calculate final price using centralized function
    const calculation = calculateServicePrice({
      priceUSD,
      exchangeRate: rate,
      margin: marginOriginal,
      pwaDiscount,
      isPWAUser
    });
    
    const finalPrice = calculation.finalPrice;
    const appliedPWADiscount = calculation.pwaDiscountApplied;

    console.log('💰 Cálculo Final do Preço (histórico):', {
      '1. Preço USD': priceUSD,
      '2. Taxa USD->BRL': rate,
      '3. Margem original (%)': marginOriginal,
      '4. Base BRL (sem margem)': calculation.baseBRL,
      '5. Preço antes desconto': calculation.priceBeforeDiscount,
      '6. Desconto PWA (%)': appliedPWADiscount,
      '7. Preço final': finalPrice,
      '8. Economia': appliedPWADiscount > 0 ? (calculation.priceBeforeDiscount - finalPrice).toFixed(2) : '0.00',
      '9. Usuário PWA': isPWAUser,
      fonte: priceSource
    });
    
    if (marginOriginal === 0) {
      console.warn('⚠️ AVISO: Margem de lucro está em 0%! Verifique configurações do sistema.');
    }
    
    setPriceWithoutPWADiscount(calculation.priceBeforeDiscount);
    setPWADiscountApplied(appliedPWADiscount);
    setCalculatedPrice(finalPrice);
    setLoading(false);
  };

  // Removed - now using fetchServiceAndPrice

  const handleCreate = async (retryCount = 0) => {
    // Limpar erro anterior
    setError(null);
    
    // VERIFICAÇÃO DE RESTRIÇÃO PRIMEIRO
    await checkRestrictions();
    
    if (activeRestriction) {
      const timeRemaining = formatDistanceToNow(new Date(activeRestriction.restricted_until), {
        addSuffix: true,
        locale: ptBR,
      });
      
      setError({
        error: '🚫 Acesso Restrito',
        message: `Você está temporariamente impedido de criar ativações. A restrição expira ${timeRemaining}. ${activeRestriction.reason || ''}`,
        code: 'USER_RESTRICTED'
      });
      return;
    }
    
    if (!emailConfirmed) {
      setError({
        error: 'Email não confirmado',
        message: 'Por favor, confirme seu email antes de criar uma ativação.',
        code: 'UNAUTHORIZED'
      });
      return;
    }
    
    if (!service || !profile) return;
    
    if (!calculatedPrice || calculatedPrice <= 0) {
      setError({
        error: 'Erro',
        message: 'Preço não calculado. Tente novamente.',
        code: 'INVALID_INPUT'
      });
      return;
    }

    setCreating(true);

    try {
      console.log('🚀 Tentando criar ativação:', {
        service: service.service_code,
        country: selectedCountry,
        operator: selectedOperator,
        price: calculatedPrice,
        fingerprint: fingerprint,
        retryCount
      });

      const { data, error: invokeError } = await supabase.functions.invoke("create-activation", {
        body: {
          service_code: service.service_code,
          country: selectedCountry,
          operator: selectedOperator,
          expectedPrice: calculatedPrice,
          bot_id: botConfig?.bot_id || null
        },
        headers: {
          'x-fingerprint': fingerprint
        }
      });

      console.log('📡 Resposta da edge function:', { data, invokeError });

      // Verificar se há erro na resposta (success: false)
      if (data && !data.success) {
        setError(data);
        return;
      }

      // Verificar erro de rede/timeout
      if (invokeError) {
        console.error('❌ Erro de rede:', invokeError);
        setError({
          error: 'Erro de conexão',
          message: 'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.',
          code: 'NETWORK_ERROR'
        });
        return;
      }

      // Sucesso - data.data contém a ativação
      const activation = data.data;

      toast({
        title: "✅ Ativação criada!",
        description: "Você será redirecionado para acompanhar o status.",
      });

      await refreshProfile();
      navigate(`/activation/${activation.id}`);
    } catch (err: any) {
      console.error("❌ Erro ao criar ativação:", err);
      
      // Retry automático para erros de rede (apenas 1 vez)
      if (retryCount === 0 && (
        err.message?.toLowerCase().includes('timeout') || 
        err.message?.toLowerCase().includes('network') ||
        err.name === 'NetworkError'
      )) {
        console.log('🔄 Tentando novamente devido a erro de rede...');
        setTimeout(() => handleCreate(1), 1000);
        return;
      }
      
      // Construir objeto de erro padronizado
      const errorObj = {
        error: err.message || 'Erro desconhecido',
        message: err.message || 'Ocorreu um erro inesperado. Tente novamente.',
        code: err.code || 'UNKNOWN_ERROR',
        details: err.details,
        resetIn: err.resetIn
      };
      
      setError(errorObj);
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 py-8 mt-20">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Serviço não encontrado</AlertDescription>
          </Alert>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 mt-20">
        {/* Email Confirmation Alert */}
        {user && !emailConfirmed && (
          <EmailConfirmationAlert email={user.email || ""} />
        )}

        {/* Active Restriction Alert */}
        {activeRestriction && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Alert variant="destructive" className="border-red-500/50 bg-red-500/10">
              <ShieldAlert className="h-5 w-5" />
              <AlertTitle className="flex items-center gap-2">
                <span>Acesso Temporariamente Restrito</span>
              </AlertTitle>
              <AlertDescription className="space-y-2">
                <p className="font-medium">
                  Você não pode criar novas ativações no momento.
                </p>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4" />
                  <span>
                    Expira {formatDistanceToNow(new Date(activeRestriction.restricted_until), {
                      addSuffix: true,
                      locale: ptBR,
                    })}
                  </span>
                </div>
                {activeRestriction.reason && (
                  <p className="text-sm mt-2 pt-2 border-t border-red-500/20">
                    <strong>Motivo:</strong> {activeRestriction.reason}
                  </p>
                )}
              </AlertDescription>
            </Alert>
          </motion.div>
        )}

        {/* Error Alert */}
        {error && (
          <ErrorAlert 
            error={error}
            onRetry={() => {
              setError(null);
              handleCreate();
            }}
            onContactSupport={() => navigate('/support')}
            onRecharge={() => navigate('/recharge')}
          />
        )}
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto space-y-6"
        >
          <div>
            <h1 className="text-4xl font-bold mb-2">Nova Ativação</h1>
            <p className="text-muted-foreground">
              Confirme os detalhes da sua ativação
            </p>
          </div>

          {hasInsufficientBalance && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Saldo Insuficiente</AlertTitle>
              <AlertDescription className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <span>
                  Você precisa de R$ {calculatedPrice.toFixed(2)} mas tem apenas R$ {Number(profile?.balance || 0).toFixed(2)}
                </span>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => navigate('/recharge')}
                  className="shrink-0"
                >
                  Recarregar
                </Button>
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>{service.service_name}</CardTitle>
              <CardDescription>
                Pronto para ativação
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Serviço:</span>
                  <span className="font-medium">{service.service_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">País:</span>
                  <span className="font-medium">{getCountryName(selectedCountry)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Operadora:</span>
                  <span className="font-medium">{selectedOperator === 'any' ? 'Qualquer' : selectedOperator}</span>
                </div>
                {pwaDiscountApplied > 0 && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Preço base:</span>
                      <span className="font-medium line-through text-muted-foreground">
                        R$ {priceWithoutPWADiscount.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-600 font-medium flex items-center gap-1">
                        ✅ Desconto App ({pwaDiscountApplied}%):
                      </span>
                      <span className="font-medium text-green-600">
                        -R$ {(priceWithoutPWADiscount - calculatedPrice).toFixed(2)}
                      </span>
                    </div>
                  </>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {pwaDiscountApplied > 0 ? 'Preço final:' : 'Preço:'}
                  </span>
                  <span className="font-medium text-primary">
                    R$ {calculatedPrice.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Seu saldo:</span>
                  <span className="font-medium">
                    R$ {Number(profile?.balance || 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t">
                  <span className="font-medium">Saldo após ativação:</span>
                  <span className={`font-bold ${hasInsufficientBalance ? 'text-destructive' : ''}`}>
                    R$ {hasInsufficientBalance 
                      ? '0.00' 
                      : (Number(profile?.balance || 0) - calculatedPrice).toFixed(2)
                    }
                  </span>
                </div>
              </div>

              <div className="flex gap-4">
                {!emailConfirmed && (
                  <Alert className="w-full border-yellow-500/50 bg-yellow-500/10 mb-4">
                    <Mail className="h-4 w-4 text-yellow-500" />
                    <AlertDescription className="text-sm">
                      Confirme seu email para criar ativações.
                    </AlertDescription>
                  </Alert>
                )}
                
                {hasInsufficientBalance && (
                  <Alert className="w-full border-yellow-500/50 bg-yellow-500/10 mb-4">
                    <AlertCircle className="h-4 w-4 text-yellow-500" />
                    <AlertDescription className="text-sm">
                      Saldo insuficiente. Faça uma recarga para continuar.
                    </AlertDescription>
                  </Alert>
                )}
              </div>


              <div className="flex gap-4">
                <Button
                  variant="outline"
                  onClick={() => navigate("/services")}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={() => {
                    if (shouldShowWarning) {
                      setShow4GDialog(true);
                    } else {
                      handleCreate();
                    }
                  }}
                  disabled={!emailConfirmed || creating || hasInsufficientBalance || !!activeRestriction}
                  className="flex-1"
                >
                  {creating ? "Criando..." : activeRestriction ? "Acesso Restrito" : "Confirmar"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
      <Footer />
      
      {/* 4G Warning Dialog - shows once per day */}
      <Use4GWarningDialog 
        open={show4GDialog}
        onConfirm={() => {
          markWarningShown();
          setShow4GDialog(false);
          handleCreate();
        }}
      />
    </div>
  );
};

export default ActivationNew;