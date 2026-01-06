import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import * as htmlToImage from "html-to-image";
import JSZip from "jszip";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, Image, Palette, RectangleVertical, Square, RectangleHorizontal, Loader2, FolderArchive, Megaphone, Package } from "lucide-react";
import { toast } from "sonner";
import { ResellerBanner, BannerFormat, BannerTheme } from "./ResellerBanner";
import { PromotionalBanner, PromoBannerTemplate } from "./PromotionalBanner";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

interface BotConfig {
  bot_id: string;
  bot_name: string;
  bot_username: string;
  profit_margin: number;
  theme_config?: {
    primary_color?: string;
    logo_url?: string;
    tagline?: string;
  } | null;
}

interface ResellerBannerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  botConfig: BotConfig;
}

export function ResellerBannerDialog({ open, onOpenChange, botConfig }: ResellerBannerDialogProps) {
  const [activeTab, setActiveTab] = useState<"services" | "promo">("services");
  const [servicePrices, setServicePrices] = useState<Record<string, number>>({});
  const [loadingServices, setLoadingServices] = useState(true);
  const [selectedService, setSelectedService] = useState<{ code: string; name: string } | null>(null);
  const [customPrice, setCustomPrice] = useState<string>("");
  const [customName, setCustomName] = useState<string>("");
  const [bannerFormat, setBannerFormat] = useState<BannerFormat>("square");
  const [theme, setTheme] = useState<BannerTheme>("gradient");
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);
  const [isDownloadingEverything, setIsDownloadingEverything] = useState(false);
  const [isDownloadingMegaPack, setIsDownloadingMegaPack] = useState(false);
  const [bulkRender, setBulkRender] = useState(false);
  const [bulkRenderEverything, setBulkRenderEverything] = useState(false);
  const [bulkRenderMegaPack, setBulkRenderMegaPack] = useState(false);
  
  // Promo banner state
  const [selectedTemplate, setSelectedTemplate] = useState<PromoBannerTemplate>("receba-sms");
  const [promoCustomTitle, setPromoCustomTitle] = useState<string>("");
  const [promoCustomSubtitle, setPromoCustomSubtitle] = useState<string>("");
  const [isDownloadingPromo, setIsDownloadingPromo] = useState(false);
  const [isDownloadingPromoAll, setIsDownloadingPromoAll] = useState(false);
  const [bulkRenderPromo, setBulkRenderPromo] = useState(false);
  
  const bannerRef = useRef<HTMLDivElement>(null);
  const captureRef = useRef<HTMLDivElement>(null);
  const promoCaptureRef = useRef<HTMLDivElement>(null);
  const bulkRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const promoRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const everythingRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const megaPackServiceRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const megaPackPromoRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const popularServices = [
    { code: "wa", label: "Whatsapp" },
    { code: "tg", label: "Telegram" },
    { code: "ki", label: "99app" },
    { code: "fb", label: "facebook" },
    { code: "go", label: "Google" },
    { code: "ub", label: "Uber" },
    { code: "oi", label: "Tinder" },
    { code: "ka", label: "Shopee" },
    { code: "ev", label: "Picpay" },
    { code: "pd", label: "IFood" },
  ] as const;

  const promoTemplates: { value: PromoBannerTemplate; label: string; description: string }[] = [
    { value: "receba-sms", label: "Receba SMS", description: "De qualquer serviço" },
    { value: "ative-whatsapp", label: "Ative WhatsApp", description: "Número virtual" },
    { value: "numeros-virtuais", label: "Números Virtuais", description: "Premium e Seguros" },
    { value: "verificacao", label: "Verificação SMS", description: "Rápido e Seguro" },
    { value: "multi-servicos", label: "+160 Serviços", description: "WhatsApp, Google..." },
    { value: "sms-instantaneo", label: "SMS Instantâneo", description: "Receba em segundos!" },
    { value: "24-horas", label: "Disponível 24h", description: "Automático sempre" },
    { value: "melhor-preco", label: "Melhor Preço", description: "Garantia de valor" },
    { value: "telegram-oficial", label: "Ative Telegram", description: "Número exclusivo" },
    { value: "google-verificado", label: "Conta Google", description: "Verificação 100%" },
    { value: "sem-complicacao", label: "Sem Complicação", description: "Simples e direto" },
    { value: "promocao-especial", label: "Promoção Especial", description: "Ofertas limitadas" },
    { value: "pix-instantaneo", label: "Pague com PIX", description: "Liberação imediata" },
    { value: "privacidade-total", label: "Privacidade Total", description: "100% anônimo" },
    { value: "uber-99-apps", label: "Apps Transporte", description: "Uber, 99, DiDi" },
  ];

  useEffect(() => {
    if (open) {
      fetchAllPrices();
    }
  }, [open, botConfig.profit_margin]);

  // Fetch prices using the EXACT same flow as ResellerCountryList
  const fetchAllPrices = async () => {
    setLoadingServices(true);
    try {
      // Fetch exchange rate, settings, and prices for each service in parallel
      const [rateResp, settingsResp] = await Promise.all([
        supabase
          .from("exchange_rates")
          .select("rate")
          .eq("currency_from", "USD")
          .eq("currency_to", "BRL")
          .single(),
        supabase.functions.invoke("public-settings"),
      ]);

      const exchangeRate = rateResp.data?.rate || 5.0;
      const globalMargin = settingsResp.data?.profit_margin || 50;
      const resellerDiscount = settingsResp.data?.reseller_discount || 0;
      const botMargin = botConfig.profit_margin || 0;

      // Fetch prices for each service from sms-metadata (Brazil = country 73)
      const pricePromises = popularServices.map(async (svc) => {
        try {
          const { data, error } = await supabase.functions.invoke("sms-metadata", {
            body: { type: "prices", service: svc.code },
          });
          if (error || !data?.prices) return { code: svc.code, price: 0 };

          // Get Brazil price (country ID 73)
          const brazilData = data.prices["73"];
          if (!brazilData?.cost) return { code: svc.code, price: 0 };

          const priceUSD = brazilData.cost;
          // EXACT same formula as ResellerCountryList.tsx lines 479-486
          const basePrice = priceUSD * exchangeRate * (1 + globalMargin / 100);
          const discountedPrice = basePrice * (1 - resellerDiscount / 100);
          const finalPrice = botMargin > 0
            ? discountedPrice * (1 + botMargin / 100)
            : discountedPrice;

          return { code: svc.code, price: parseFloat(finalPrice.toFixed(2)) };
        } catch {
          return { code: svc.code, price: 0 };
        }
      });

      const results = await Promise.all(pricePromises);
      const priceMap: Record<string, number> = {};
      results.forEach((r) => {
        priceMap[r.code] = r.price;
      });
      setServicePrices(priceMap);
    } catch (error) {
      console.error("Error fetching prices:", error);
      toast.error("Erro ao carregar preços");
    } finally {
      setLoadingServices(false);
    }
  };

  const handleSelectService = (svc: { code: string; label: string }) => {
    setSelectedService({ code: svc.code, name: svc.label });
    setCustomName(svc.label);

    const price = servicePrices[svc.code];
    if (!price || price <= 0) {
      setCustomPrice("");
      toast.warning("Preço não encontrado", {
        description: "Digite o preço manualmente para este serviço.",
      });
      return;
    }

    setCustomPrice(price.toFixed(2));
  };

  const CAPTURE_PIXEL_RATIO = 2;

  const waitForFontsAndImages = async (element: HTMLElement) => {
    try {
      // Fonts
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const fonts = (document as any).fonts;
      if (fonts?.ready) await fonts.ready;

      // Images
      const images = Array.from(element.querySelectorAll("img"));
      await Promise.all(
        images.map(
          (img) =>
            img.complete
              ? Promise.resolve()
              : new Promise<void>((resolve) => {
                  const done = () => resolve();
                  img.addEventListener("load", done, { once: true });
                  img.addEventListener("error", done, { once: true });
                })
        )
      );

      // Next paint (ensures layout + styles applied)
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    } catch {
      // ignore
    }
  };

  const getCaptureBackgroundColor = (element: HTMLElement) => {
    const cs = window.getComputedStyle(element);
    const bgImage = cs.backgroundImage;
    const bgColor = cs.backgroundColor;

    // If the banner uses gradients/images, don't override; let it render naturally.
    if (bgImage && bgImage !== "none") return undefined;

    // Avoid fully transparent exports (shows as black in Telegram dark mode).
    if (!bgColor || bgColor === "transparent" || bgColor === "rgba(0, 0, 0, 0)") {
      return "#000000";
    }

    return bgColor;
  };

  const renderToBlob = async (element: HTMLElement) => {
    const stage = element.closest('[data-capture-stage="true"]') as HTMLElement | null;
    const prevVisibility = stage?.style.visibility;

    if (stage) {
      stage.style.visibility = "visible";
      stage.style.transform = "none";
    }

    try {
      await waitForFontsAndImages(element);

      const rect = element.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const backgroundColor = getCaptureBackgroundColor(element);

      const blob = await htmlToImage.toBlob(element, {
        cacheBust: true,
        // Prevent cross-origin stylesheet/font embedding errors from breaking export.
        skipFonts: true,
        backgroundColor,
        pixelRatio: CAPTURE_PIXEL_RATIO,
        width,
        height,
        style: {
          transform: "none",
          filter: "none",
        },
      });

      if (!blob) throw new Error("Falha ao gerar imagem");
      return blob;
    } finally {
      if (stage) {
        stage.style.visibility = prevVisibility ?? "";
      }
    }
  };

  const handleDownload = async () => {
    if (!selectedService) return;

    // Portal pode ainda não ter montado no mesmo tick
    if (!captureRef.current) {
      await new Promise<void>((r) => requestAnimationFrame(() => r()));
    }
    if (!captureRef.current) {
      toast.error("Aguarde um instante e tente novamente");
      return;
    }

    setIsDownloading(true);
    try {
      const blob = await renderToBlob(captureRef.current);
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.download = `banner-${botConfig.bot_username}-${selectedService.code}-${bannerFormat}-${Date.now()}.png`;
      link.href = url;
      link.click();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      toast.success("Banner baixado com sucesso!");
    } catch (error) {
      console.error("Error downloading banner:", error);
      toast.error("Erro ao baixar banner");
    } finally {
      setIsDownloading(false);
    }
  };

  const allFormats: BannerFormat[] = ["story", "square", "wide"];
  const allThemes: BannerTheme[] = ["gradient", "dark", "neon", "minimal", "vibrant"];

  const handleDownloadAll = async () => {
    if (!selectedService) return;

    setIsDownloadingAll(true);
    setBulkRender(true);

    const zip = new JSZip();

    try {
      // Ensure hidden banners (portal) are mounted and laid out
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

      for (const format of allFormats) {
        const formatFolder = zip.folder(format);
        if (!formatFolder) continue;

        for (const themeOption of allThemes) {
          const themeFolder = formatFolder.folder(themeOption);
          if (!themeFolder) continue;

          const key = `${format}_${themeOption}`;
          const el = bulkRefs.current[key];
          if (!el) continue;

          const blob = await renderToBlob(el);
          themeFolder.file(`${selectedService.code}.png`, blob);
        }
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.download = `banners-${botConfig.bot_username}-${selectedService.code}-${Date.now()}.zip`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);

      toast.success("Todos os banners baixados com sucesso!");
    } catch (error) {
      console.error("Error downloading all banners:", error);
      toast.error("Erro ao baixar banners");
    } finally {
      setBulkRender(false);
      setIsDownloadingAll(false);
    }
  };

  const handleDownloadEverything = async () => {
    setIsDownloadingEverything(true);
    setBulkRenderEverything(true);

    const zip = new JSZip();

    try {
      // Wait for all banners to mount
      await new Promise<void>((r) => setTimeout(r, 500));
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

      let totalGenerated = 0;
      const totalExpected = popularServices.length * allFormats.length * allThemes.length;

      for (const service of popularServices) {
        const serviceFolder = zip.folder(service.code);
        if (!serviceFolder) continue;

        for (const format of allFormats) {
          const formatFolder = serviceFolder.folder(format);
          if (!formatFolder) continue;

          for (const themeOption of allThemes) {
            const key = `everything_${service.code}_${format}_${themeOption}`;
            const el = everythingRefs.current[key];
            if (!el) continue;

            try {
              const blob = await renderToBlob(el);
              formatFolder.file(`${themeOption}.png`, blob);
              totalGenerated++;
            } catch (err) {
              console.error(`Error generating ${key}:`, err);
            }
          }
        }
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.download = `pack-completo-${botConfig.bot_username}-${Date.now()}.zip`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);

      toast.success(`Pack completo baixado! (${totalGenerated} banners)`);
    } catch (error) {
      console.error("Error downloading everything:", error);
      toast.error("Erro ao baixar pack completo");
    } finally {
      setBulkRenderEverything(false);
      setIsDownloadingEverything(false);
    }
  };

  // Promo banner download
  const handleDownloadPromo = async () => {
    if (!promoCaptureRef.current) {
      await new Promise<void>((r) => requestAnimationFrame(() => r()));
    }
    if (!promoCaptureRef.current) {
      toast.error("Aguarde um instante e tente novamente");
      return;
    }

    setIsDownloadingPromo(true);
    try {
      const blob = await renderToBlob(promoCaptureRef.current);
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.download = `banner-promo-${botConfig.bot_username}-${selectedTemplate}-${bannerFormat}-${Date.now()}.png`;
      link.href = url;
      link.click();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success("Banner promocional baixado!");
    } catch (error) {
      console.error("Error downloading promo banner:", error);
      toast.error("Erro ao baixar banner");
    } finally {
      setIsDownloadingPromo(false);
    }
  };

  const handleDownloadAllPromo = async () => {
    setIsDownloadingPromoAll(true);
    setBulkRenderPromo(true);

    const zip = new JSZip();

    try {
      await new Promise<void>((r) => setTimeout(r, 300));
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

      for (const template of promoTemplates) {
        const templateFolder = zip.folder(template.value);
        if (!templateFolder) continue;

        for (const format of allFormats) {
          const formatFolder = templateFolder.folder(format);
          if (!formatFolder) continue;

          for (const themeOption of allThemes) {
            const key = `promo_${template.value}_${format}_${themeOption}`;
            const el = promoRefs.current[key];
            if (!el) continue;

            try {
              const blob = await renderToBlob(el);
              formatFolder.file(`${themeOption}.png`, blob);
            } catch (err) {
              console.error(`Error generating ${key}:`, err);
            }
          }
        }
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.download = `banners-promo-${botConfig.bot_username}-${Date.now()}.zip`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);

      toast.success("Pack promocional baixado!");
    } catch (error) {
      console.error("Error downloading promo pack:", error);
      toast.error("Erro ao baixar pack promocional");
    } finally {
      setBulkRenderPromo(false);
      setIsDownloadingPromoAll(false);
    }
  };

  // Mega pack: ALL services + ALL promo banners
  const handleDownloadMegaPack = async () => {
    setIsDownloadingMegaPack(true);
    setBulkRenderMegaPack(true);

    const zip = new JSZip();
    const servicosFolder = zip.folder("servicos");
    const promoFolder = zip.folder("promo");

    try {
      // Wait for all banners to mount
      await new Promise<void>((r) => setTimeout(r, 600));
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

      let totalGenerated = 0;

      // Generate service banners
      if (servicosFolder) {
        for (const service of popularServices) {
          const serviceFolder = servicosFolder.folder(service.code);
          if (!serviceFolder) continue;

          for (const format of allFormats) {
            const formatFolder = serviceFolder.folder(format);
            if (!formatFolder) continue;

            for (const themeOption of allThemes) {
              const key = `megapack_service_${service.code}_${format}_${themeOption}`;
              const el = megaPackServiceRefs.current[key];
              if (!el) continue;

              try {
                const blob = await renderToBlob(el);
                formatFolder.file(`${themeOption}.png`, blob);
                totalGenerated++;
              } catch (err) {
                console.error(`Error generating ${key}:`, err);
              }
            }
          }
        }
      }

      // Generate promo banners
      if (promoFolder) {
        for (const template of promoTemplates) {
          const templateFolder = promoFolder.folder(template.value);
          if (!templateFolder) continue;

          for (const format of allFormats) {
            const formatFolder = templateFolder.folder(format);
            if (!formatFolder) continue;

            for (const themeOption of allThemes) {
              const key = `megapack_promo_${template.value}_${format}_${themeOption}`;
              const el = megaPackPromoRefs.current[key];
              if (!el) continue;

              try {
                const blob = await renderToBlob(el);
                formatFolder.file(`${themeOption}.png`, blob);
                totalGenerated++;
              } catch (err) {
                console.error(`Error generating ${key}:`, err);
              }
            }
          }
        }
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.download = `mega-pack-${botConfig.bot_username}-${Date.now()}.zip`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);

      toast.success(`Mega Pack baixado! (${totalGenerated} banners)`);
    } catch (error) {
      console.error("Error downloading mega pack:", error);
      toast.error("Erro ao baixar mega pack");
    } finally {
      setBulkRenderMegaPack(false);
      setIsDownloadingMegaPack(false);
    }
  };

  const themes: { value: BannerTheme; label: string; preview: string }[] = [
    { value: "gradient", label: "Gradiente", preview: "bg-gradient-to-br from-emerald-600 to-teal-800" },
    { value: "dark", label: "Escuro", preview: "bg-gradient-to-br from-zinc-800 to-zinc-900" },
    { value: "neon", label: "Neon", preview: "bg-black border border-cyan-500" },
    { value: "minimal", label: "Claro", preview: "bg-white border border-gray-300" },
    { value: "vibrant", label: "Vibrante", preview: "bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500" },
  ];

  const formats: { value: BannerFormat; label: string; icon: React.ReactNode; description: string }[] = [
    { value: "story", label: "Story", icon: <RectangleVertical className="w-4 h-4" />, description: "9:16 Stories" },
    { value: "square", label: "Quadrado", icon: <Square className="w-4 h-4" />, description: "1:1 Feed" },
    { value: "wide", label: "Wide", icon: <RectangleHorizontal className="w-4 h-4" />, description: "Horizontal" },
  ];

  const displayPrice = parseFloat(customPrice) || 0;
  const displayName = customName || selectedService?.name || "Serviço";

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Image className="w-5 h-5" />
              Gerador de Banners - @{botConfig.bot_username}
            </DialogTitle>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "services" | "promo")} className="w-full">
            <div className="flex items-center gap-4 mb-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="services" className="gap-2">
                  <Package className="w-4 h-4" />
                  Serviços
                </TabsTrigger>
                <TabsTrigger value="promo" className="gap-2">
                  <Megaphone className="w-4 h-4" />
                  Divulgação
                </TabsTrigger>
              </TabsList>
              <Button
                onClick={handleDownloadMegaPack}
                disabled={isDownloadingMegaPack || loadingServices}
                variant="default"
                size="sm"
                className="whitespace-nowrap"
                title="Baixar TODOS os banners de serviços e promoção em um único arquivo ZIP"
              >
                <FolderArchive className="w-4 h-4 mr-2" />
                {isDownloadingMegaPack ? "Gerando..." : "Baixar Tudo"}
              </Button>
            </div>

            <TabsContent value="services">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left column - Controls */}
                <div className="space-y-6">
                  {/* Service selection */}
                  <div className="space-y-3">
                    <Label>Selecione o Serviço</Label>
                <div className="flex flex-wrap gap-2">
                  {loadingServices ? (
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  ) : (
                    popularServices.map((svc) => (
                      <Button
                        key={svc.code}
                        size="sm"
                        variant={selectedService?.code === svc.code ? "default" : "outline"}
                        onClick={() => handleSelectService(svc)}
                        className="text-xs"
                      >
                        {svc.label}
                      </Button>
                    ))
                  )}
                </div>
              </div>

              {/* Customization */}
              {selectedService && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Nome Personalizado</Label>
                      <Input
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder="Nome do serviço"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Preço (R$)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={customPrice}
                        onChange={(e) => setCustomPrice(e.target.value)}
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  {/* Theme selection */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Palette className="w-4 h-4 text-muted-foreground" />
                      <Label>Tema</Label>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {themes.map((t) => (
                        <button
                          key={t.value}
                          onClick={() => setTheme(t.value)}
                          className={cn(
                            "flex flex-col items-center gap-1 p-2 rounded-lg transition-all",
                            theme === t.value && "ring-2 ring-primary ring-offset-2 ring-offset-background"
                          )}
                        >
                          <div className={cn("w-10 h-10 rounded-lg", t.preview)} />
                          <span className="text-xs">{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Format selection */}
                  <div className="space-y-3">
                    <Label>Formato</Label>
                    <div className="flex gap-2">
                      {formats.map((f) => (
                        <Button
                          key={f.value}
                          size="sm"
                          variant={bannerFormat === f.value ? "default" : "outline"}
                          onClick={() => setBannerFormat(f.value)}
                          className="gap-1.5 flex-1"
                        >
                          {f.icon}
                          <span className="hidden sm:inline">{f.label}</span>
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Download buttons */}
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <Button
                        onClick={handleDownload}
                        disabled={isDownloading || isDownloadingAll || isDownloadingEverything}
                        className="flex-1"
                        size="lg"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        {isDownloading ? "Baixando..." : "Baixar Banner"}
                      </Button>
                      <Button
                        onClick={handleDownloadAll}
                        disabled={isDownloading || isDownloadingAll || isDownloadingEverything}
                        variant="secondary"
                        size="lg"
                        title="Baixar todos os formatos e temas deste serviço"
                      >
                        <FolderArchive className="w-4 h-4 mr-2" />
                        {isDownloadingAll ? "Gerando..." : "Todos Temas"}
                      </Button>
                    </div>
                    <Button
                      onClick={handleDownloadEverything}
                      disabled={isDownloading || isDownloadingAll || isDownloadingEverything}
                      variant="outline"
                      size="lg"
                      className="w-full"
                      title="Baixar TODOS os serviços, formatos e temas em um único arquivo"
                    >
                      <FolderArchive className="w-4 h-4 mr-2" />
                      {isDownloadingEverything ? "Gerando pack completo..." : "Baixar Pack Completo (Todos Serviços)"}
                    </Button>
                  </div>
                </>
              )}
            </div>

            {/* Right column - Preview */}
            <div className="space-y-3">
              <Label>Pré-visualização</Label>
              <div
                className={cn(
                  "bg-[#1a1a2e] rounded-xl overflow-auto flex items-center justify-center p-6",
                  bannerFormat === "story" && "min-h-[700px]",
                  bannerFormat === "square" && "min-h-[450px]",
                  bannerFormat === "wide" && "min-h-[380px]"
                )}
              >
                {selectedService ? (
                  <ResellerBanner
                    ref={bannerRef}
                    serviceName={displayName}
                    serviceCode={selectedService.code}
                    price={displayPrice}
                    resellerName={botConfig.bot_name}
                    resellerLogo={botConfig.theme_config?.logo_url}
                    primaryColor={botConfig.theme_config?.primary_color || "#10B981"}
                    bannerFormat={bannerFormat}
                    theme={theme}
                    tagline={botConfig.theme_config?.tagline}
                  />
                ) : (
                  <div className="text-muted-foreground text-center py-12">
                    <Image className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Selecione um serviço para gerar o banner</p>
                  </div>
                )}
              </div>
            </div>
          </div>
            </TabsContent>

            <TabsContent value="promo">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left column - Controls */}
                <div className="space-y-6">
                  {/* Template selection */}
                  <div className="space-y-3">
                    <Label>Modelo de Banner</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {promoTemplates.map((t) => (
                        <Button
                          key={t.value}
                          size="sm"
                          variant={selectedTemplate === t.value ? "default" : "outline"}
                          onClick={() => setSelectedTemplate(t.value)}
                          className="text-xs flex flex-col items-start h-auto py-2"
                        >
                          <span className="font-medium">{t.label}</span>
                          <span className="text-[10px] opacity-70">{t.description}</span>
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Custom text */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Título (opcional)</Label>
                      <Input
                        value={promoCustomTitle}
                        onChange={(e) => setPromoCustomTitle(e.target.value)}
                        placeholder="Usar padrão"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Subtítulo (opcional)</Label>
                      <Input
                        value={promoCustomSubtitle}
                        onChange={(e) => setPromoCustomSubtitle(e.target.value)}
                        placeholder="Usar padrão"
                      />
                    </div>
                  </div>

                  {/* Theme selection */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Palette className="w-4 h-4 text-muted-foreground" />
                      <Label>Tema</Label>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {themes.map((t) => (
                        <button
                          key={t.value}
                          onClick={() => setTheme(t.value)}
                          className={cn(
                            "flex flex-col items-center gap-1 p-2 rounded-lg transition-all",
                            theme === t.value && "ring-2 ring-primary ring-offset-2 ring-offset-background"
                          )}
                        >
                          <div className={cn("w-10 h-10 rounded-lg", t.preview)} />
                          <span className="text-xs">{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Format selection */}
                  <div className="space-y-3">
                    <Label>Formato</Label>
                    <div className="flex gap-2">
                      {formats.map((f) => (
                        <Button
                          key={f.value}
                          size="sm"
                          variant={bannerFormat === f.value ? "default" : "outline"}
                          onClick={() => setBannerFormat(f.value)}
                          className="gap-1.5 flex-1"
                        >
                          {f.icon}
                          <span className="hidden sm:inline">{f.label}</span>
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Download buttons */}
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <Button
                        onClick={handleDownloadPromo}
                        disabled={isDownloadingPromo || isDownloadingPromoAll}
                        className="flex-1"
                        size="lg"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        {isDownloadingPromo ? "Baixando..." : "Baixar Banner"}
                      </Button>
                      <Button
                        onClick={handleDownloadAllPromo}
                        disabled={isDownloadingPromo || isDownloadingPromoAll}
                        variant="secondary"
                        size="lg"
                        title="Baixar todos os modelos, formatos e temas"
                      >
                        <FolderArchive className="w-4 h-4 mr-2" />
                        {isDownloadingPromoAll ? "Gerando..." : "Pack Completo"}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Right column - Preview */}
                <div className="space-y-3">
                  <Label>Pré-visualização</Label>
                  <div
                    className={cn(
                      "bg-[#1a1a2e] rounded-xl overflow-auto flex items-center justify-center p-6",
                      bannerFormat === "story" && "min-h-[700px]",
                      bannerFormat === "square" && "min-h-[450px]",
                      bannerFormat === "wide" && "min-h-[380px]"
                    )}
                  >
                    <PromotionalBanner
                      template={selectedTemplate}
                      resellerName={botConfig.bot_name}
                      resellerLogo={botConfig.theme_config?.logo_url}
                      primaryColor={botConfig.theme_config?.primary_color || "#10B981"}
                      bannerFormat={bannerFormat}
                      theme={theme}
                      tagline={botConfig.theme_config?.tagline}
                      customTitle={promoCustomTitle || undefined}
                      customSubtitle={promoCustomSubtitle || undefined}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Captura fora do modal (evita transform/scale do Dialog que deixa a imagem "torta") */}
      {open &&
        selectedService &&
        activeTab === "services" &&
        createPortal(
          <div
            data-capture-stage="true"
            className="fixed left-0 top-0 pointer-events-none"
            aria-hidden="true"
            style={{ transform: "none", willChange: "auto", visibility: "hidden", zIndex: -9999 }}
          >
            <ResellerBanner
              ref={captureRef}
              serviceName={displayName}
              serviceCode={selectedService.code}
              price={displayPrice}
              resellerName={botConfig.bot_name}
              resellerLogo={botConfig.theme_config?.logo_url}
              primaryColor={botConfig.theme_config?.primary_color || "#10B981"}
              bannerFormat={bannerFormat}
              theme={theme}
              tagline={botConfig.theme_config?.tagline}
            />

            {bulkRender && selectedService && (
              <div>
                {allFormats.map((format) => (
                  <div key={format}>
                    {allThemes.map((themeOption) => (
                      <ResellerBanner
                        key={`${format}-${themeOption}`}
                        ref={(el) => {
                          bulkRefs.current[`${format}_${themeOption}`] = el;
                        }}
                        serviceName={displayName}
                        serviceCode={selectedService.code}
                        price={displayPrice}
                        resellerName={botConfig.bot_name}
                        resellerLogo={botConfig.theme_config?.logo_url}
                        primaryColor={botConfig.theme_config?.primary_color || "#10B981"}
                        bannerFormat={format}
                        theme={themeOption}
                        tagline={botConfig.theme_config?.tagline}
                      />
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* Render all services for "Pack Completo" */}
            {bulkRenderEverything && (
              <div>
                {popularServices.map((service) => (
                  <div key={service.code}>
                    {allFormats.map((format) => (
                      <div key={format}>
                        {allThemes.map((themeOption) => (
                          <ResellerBanner
                            key={`everything_${service.code}_${format}_${themeOption}`}
                            ref={(el) => {
                              everythingRefs.current[`everything_${service.code}_${format}_${themeOption}`] = el;
                            }}
                            serviceName={service.label}
                            serviceCode={service.code}
                            price={servicePrices[service.code] || 0}
                            resellerName={botConfig.bot_name}
                            resellerLogo={botConfig.theme_config?.logo_url}
                            primaryColor={botConfig.theme_config?.primary_color || "#10B981"}
                            bannerFormat={format}
                            theme={themeOption}
                            tagline={botConfig.theme_config?.tagline}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>,
          document.body
        )}

      {/* Promo banner capture portal */}
      {open &&
        activeTab === "promo" &&
        createPortal(
          <div
            data-capture-stage="true"
            className="fixed left-0 top-0 pointer-events-none"
            aria-hidden="true"
            style={{ transform: "none", willChange: "auto", visibility: "hidden", zIndex: -9999 }}
          >
            <PromotionalBanner
              ref={promoCaptureRef}
              template={selectedTemplate}
              resellerName={botConfig.bot_name}
              resellerLogo={botConfig.theme_config?.logo_url}
              primaryColor={botConfig.theme_config?.primary_color || "#10B981"}
              bannerFormat={bannerFormat}
              theme={theme}
              tagline={botConfig.theme_config?.tagline}
              customTitle={promoCustomTitle || undefined}
              customSubtitle={promoCustomSubtitle || undefined}
            />

            {bulkRenderPromo && (
              <div>
                {promoTemplates.map((template) => (
                  <div key={template.value}>
                    {allFormats.map((format) => (
                      <div key={format}>
                        {allThemes.map((themeOption) => (
                          <PromotionalBanner
                            key={`promo_${template.value}_${format}_${themeOption}`}
                            ref={(el) => {
                              promoRefs.current[`promo_${template.value}_${format}_${themeOption}`] = el;
                            }}
                            template={template.value}
                            resellerName={botConfig.bot_name}
                            resellerLogo={botConfig.theme_config?.logo_url}
                            primaryColor={botConfig.theme_config?.primary_color || "#10B981"}
                            bannerFormat={format}
                            theme={themeOption}
                            tagline={botConfig.theme_config?.tagline}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>,
          document.body
        )}

      {/* Mega pack capture portal - ALL services + ALL promo banners */}
      {open &&
        bulkRenderMegaPack &&
        createPortal(
          <div
            data-capture-stage="true"
            className="fixed left-0 top-0 pointer-events-none"
            aria-hidden="true"
            style={{ transform: "none", willChange: "auto", visibility: "hidden", zIndex: -9999 }}
          >
            {/* Service banners */}
            {popularServices.map((service) => (
              <div key={service.code}>
                {allFormats.map((format) => (
                  <div key={format}>
                    {allThemes.map((themeOption) => (
                      <ResellerBanner
                        key={`megapack_service_${service.code}_${format}_${themeOption}`}
                        ref={(el) => {
                          megaPackServiceRefs.current[`megapack_service_${service.code}_${format}_${themeOption}`] = el;
                        }}
                        serviceName={service.label}
                        serviceCode={service.code}
                        price={servicePrices[service.code] || 0}
                        resellerName={botConfig.bot_name}
                        resellerLogo={botConfig.theme_config?.logo_url}
                        primaryColor={botConfig.theme_config?.primary_color || "#10B981"}
                        bannerFormat={format}
                        theme={themeOption}
                        tagline={botConfig.theme_config?.tagline}
                      />
                    ))}
                  </div>
                ))}
              </div>
            ))}

            {/* Promo banners */}
            {promoTemplates.map((template) => (
              <div key={template.value}>
                {allFormats.map((format) => (
                  <div key={format}>
                    {allThemes.map((themeOption) => (
                      <PromotionalBanner
                        key={`megapack_promo_${template.value}_${format}_${themeOption}`}
                        ref={(el) => {
                          megaPackPromoRefs.current[`megapack_promo_${template.value}_${format}_${themeOption}`] = el;
                        }}
                        template={template.value}
                        resellerName={botConfig.bot_name}
                        resellerLogo={botConfig.theme_config?.logo_url}
                        primaryColor={botConfig.theme_config?.primary_color || "#10B981"}
                        bannerFormat={format}
                        theme={themeOption}
                        tagline={botConfig.theme_config?.tagline}
                      />
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>,
          document.body
        )}
    </>
  );
}
