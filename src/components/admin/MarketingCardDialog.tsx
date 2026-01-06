import { useState, useRef } from "react";
import * as htmlToImage from "html-to-image";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Download, Camera, Palette, RectangleVertical, Square, LayoutTemplate } from "lucide-react";
import { toast } from "sonner";
import { MarketingCard, CardFormat } from "./MarketingCard";
import { cn } from "@/lib/utils";

interface MarketingCardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activation: {
    service_name: string;
    service_code: string;
    price: number;
    created_at: string;
    status: string;
    phone_number?: string | null;
    profiles?: { full_name: string | null; email: string } | null;
  } | null;
}

type Theme = "gradient" | "dark" | "light";

export function MarketingCardDialog({ open, onOpenChange, activation }: MarketingCardDialogProps) {
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [theme, setTheme] = useState<Theme>("gradient");
  const [cardFormat, setCardFormat] = useState<CardFormat>("default");
  const [isDownloading, setIsDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!cardRef.current) return;

    setIsDownloading(true);
    try {
      const blob = await htmlToImage.toBlob(cardRef.current, {
        cacheBust: true,
        backgroundColor: "transparent",
        pixelRatio: 2,
      });

      if (!blob) throw new Error("Falha ao gerar imagem");

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `chip-facil-${activation?.service_code || "marketing"}-${cardFormat}-${Date.now()}.png`;
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      toast.success("Imagem baixada com sucesso!");
    } catch (error) {
      console.error("Error downloading image:", error);
      toast.error("Erro ao baixar imagem");
    } finally {
      setIsDownloading(false);
    }
  };

  const themes: { value: Theme; label: string; preview: string }[] = [
    { value: "gradient", label: "Verde", preview: "bg-gradient-to-br from-emerald-600 to-teal-600" },
    { value: "dark", label: "Escuro", preview: "bg-gradient-to-br from-zinc-800 to-zinc-900" },
    { value: "light", label: "Claro", preview: "bg-gradient-to-br from-slate-100 to-white border" },
  ];

  const formats: { value: CardFormat; label: string; icon: React.ReactNode; description: string }[] = [
    { value: "default", label: "Padrão", icon: <LayoutTemplate className="w-4 h-4" />, description: "Card padrão" },
    { value: "story", label: "Story", icon: <RectangleVertical className="w-4 h-4" />, description: "9:16 Instagram/WhatsApp" },
    { value: "square", label: "Quadrado", icon: <Square className="w-4 h-4" />, description: "1:1 Feed/Post" },
  ];

  if (!activation) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="w-5 h-5" />
            Card de Marketing
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Controls */}
          <div className="flex flex-wrap items-center gap-6 p-4 bg-muted/50 rounded-lg">
            {/* Privacy Toggle */}
            <div className="flex items-center gap-2">
              <Switch
                id="privacy"
                checked={showPrivacy}
                onCheckedChange={setShowPrivacy}
              />
              <Label htmlFor="privacy" className="text-sm">
                Ocultar nome
              </Label>
            </div>

            {/* Theme Selector */}
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Tema:</span>
              <div className="flex gap-1.5">
                {themes.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setTheme(t.value)}
                    className={cn(
                      "w-8 h-8 rounded-lg transition-all",
                      t.preview,
                      theme === t.value && "ring-2 ring-primary ring-offset-2 ring-offset-background"
                    )}
                    title={t.label}
                  />
                ))}
              </div>
            </div>

            {/* Format Selector */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Formato:</span>
              <div className="flex gap-1">
                {formats.map((f) => (
                  <Button
                    key={f.value}
                    size="sm"
                    variant={cardFormat === f.value ? "default" : "outline"}
                    onClick={() => setCardFormat(f.value)}
                    className="gap-1.5"
                    title={f.description}
                  >
                    {f.icon}
                    <span className="hidden sm:inline">{f.label}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Download Button */}
            <Button
              onClick={handleDownload}
              disabled={isDownloading}
              className="ml-auto"
            >
              <Download className="w-4 h-4 mr-2" />
              {isDownloading ? "Baixando..." : "Baixar"}
            </Button>
          </div>

          {/* Card Preview */}
          <div className={cn(
            "flex justify-center p-8 bg-[#1a1a2e] rounded-xl overflow-auto",
            cardFormat === "story" && "min-h-[700px]"
          )}>
            <MarketingCard
              ref={cardRef}
              activation={activation}
              showPrivacy={showPrivacy}
              theme={theme}
              cardFormat={cardFormat}
            />
          </div>

          {/* Tips */}
          <div className="text-xs text-muted-foreground text-center space-y-1">
            <p>💡 <strong>Story (9:16)</strong> - Ideal para Instagram Stories e Status do WhatsApp</p>
            <p>💡 <strong>Quadrado (1:1)</strong> - Perfeito para posts no feed do Instagram e Facebook</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
