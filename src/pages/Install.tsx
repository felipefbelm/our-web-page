import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Smartphone, Download, Share, Home, MoreVertical, CheckCircle } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

type Platform = "ios" | "android" | "desktop";

const Install = () => {
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  useEffect(() => {
    // Detect platform
    const userAgent = navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(userAgent);
    const isAndroid = /android/.test(userAgent);

    if (isIOS) {
      setPlatform("ios");
    } else if (isAndroid) {
      setPlatform("android");
    } else {
      setPlatform("desktop");
    }

    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    // Listen for beforeinstallprompt event (Android/Desktop Chrome)
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === "accepted") {
      setIsInstalled(true);
    }
    
    setDeferredPrompt(null);
  };

  const renderIOSInstructions = () => (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-primary" />
          Instalação no iPhone/iPad
        </CardTitle>
        <CardDescription>
          Siga os passos abaixo para instalar o ChipFácilBot no seu dispositivo iOS
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
            1
          </div>
          <div>
            <p className="font-medium mb-1">Abra no Safari</p>
            <p className="text-sm text-muted-foreground">
              Certifique-se de que está usando o navegador Safari (não funciona em outros navegadores no iOS)
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
            2
          </div>
          <div>
            <p className="font-medium mb-1 flex items-center gap-2">
              Toque no botão <Share className="w-4 h-4 inline" /> (Compartilhar)
            </p>
            <p className="text-sm text-muted-foreground">
              Localizado na parte inferior da tela (iPhone) ou superior (iPad)
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
            3
          </div>
          <div>
            <p className="font-medium mb-1 flex items-center gap-2">
              Selecione "Adicionar à Tela de Início" <Home className="w-4 h-4 inline" />
            </p>
            <p className="text-sm text-muted-foreground">
              Role para baixo no menu até encontrar esta opção
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
            4
          </div>
          <div>
            <p className="font-medium mb-1">Confirme a instalação</p>
            <p className="text-sm text-muted-foreground">
              Toque em "Adicionar" no canto superior direito
            </p>
          </div>
        </div>

        <div className="p-4 bg-primary/10 rounded-lg mt-4">
          <p className="text-sm font-medium flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-primary" />
            Pronto! O ícone do ChipFácilBot aparecerá na sua tela inicial
          </p>
        </div>
      </CardContent>
    </Card>
  );

  const renderAndroidInstructions = () => (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-primary" />
          Instalação no Android
        </CardTitle>
        <CardDescription>
          Siga os passos abaixo para instalar o ChipFácilBot no seu dispositivo Android
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {deferredPrompt ? (
          <>
            <div className="p-4 bg-primary/10 rounded-lg">
              <p className="text-sm font-medium mb-3">
                Seu navegador suporta instalação rápida!
              </p>
              <Button onClick={handleInstallClick} className="w-full" size="lg">
                <Download className="w-4 h-4 mr-2" />
                Baixar o APP
              </Button>
            </div>
            <div className="text-center text-sm text-muted-foreground">ou siga as instruções manuais abaixo</div>
          </>
        ) : null}

        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
            1
          </div>
          <div>
            <p className="font-medium mb-1">Abra no Chrome</p>
            <p className="text-sm text-muted-foreground">
              Recomendamos usar o Google Chrome para melhor experiência
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
            2
          </div>
          <div>
            <p className="font-medium mb-1 flex items-center gap-2">
              Toque no menu <MoreVertical className="w-4 h-4 inline" /> (três pontos)
            </p>
            <p className="text-sm text-muted-foreground">
              Localizado no canto superior direito do navegador
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
            3
          </div>
          <div>
            <p className="font-medium mb-1 flex items-center gap-2">
              Selecione "Adicionar à tela inicial" <Download className="w-4 h-4 inline" />
            </p>
            <p className="text-sm text-muted-foreground">
              Ou "Instalar aplicativo" se disponível
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
            4
          </div>
          <div>
            <p className="font-medium mb-1">Confirme a instalação</p>
            <p className="text-sm text-muted-foreground">
              Toque em "Adicionar" ou "Instalar" para finalizar
            </p>
          </div>
        </div>

        <div className="p-4 bg-primary/10 rounded-lg mt-4">
          <p className="text-sm font-medium flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-primary" />
            Pronto! O ícone do ChipFácilBot aparecerá na sua tela inicial
          </p>
        </div>
      </CardContent>
    </Card>
  );

  const renderDesktopInstructions = () => (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-primary" />
          Instalação no Computador
        </CardTitle>
        <CardDescription>
          Instale o ChipFácilBot como um aplicativo no seu computador
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {deferredPrompt ? (
          <>
            <div className="p-4 bg-primary/10 rounded-lg">
              <p className="text-sm font-medium mb-3">
                Seu navegador suporta instalação!
              </p>
              <Button onClick={handleInstallClick} className="w-full" size="lg">
                <Download className="w-4 h-4 mr-2" />
                Baixar o APP
              </Button>
            </div>
          </>
        ) : (
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              Para instalar no computador, use o Google Chrome ou Microsoft Edge e procure pelo ícone de instalação <Download className="w-4 h-4 inline" /> na barra de endereços.
            </p>
          </div>
        )}

        <div className="p-4 bg-primary/10 rounded-lg mt-4">
          <p className="text-sm font-medium mb-2">💡 Melhor experiência no celular</p>
          <p className="text-sm text-muted-foreground">
            Acesse este site pelo seu smartphone para instalar como aplicativo móvel e ter a melhor experiência!
          </p>
        </div>
      </CardContent>
    </Card>
  );

  if (isInstalled) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 py-12">
          <div className="max-w-2xl mx-auto text-center">
            <div className="mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/20 mb-4">
                <CheckCircle className="w-10 h-10 text-primary" />
              </div>
              <h1 className="text-3xl font-bold mb-2">Aplicativo Instalado!</h1>
              <p className="text-muted-foreground">
                O ChipFácilBot já está instalado no seu dispositivo
              </p>
            </div>
            <Button onClick={() => navigate("/")} size="lg">
              Voltar para o início
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/20 mb-4">
              <Download className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Instalar ChipFácilBot
            </h1>
            <p className="text-muted-foreground text-lg">
              Tenha acesso rápido direto da tela inicial do seu dispositivo
            </p>
          </div>

          <div className="mb-8">
            {platform === "ios" && renderIOSInstructions()}
            {platform === "android" && renderAndroidInstructions()}
            {platform === "desktop" && renderDesktopInstructions()}
          </div>

          <div className="text-center">
            <Button onClick={() => navigate("/")} variant="outline">
              Voltar para o início
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Install;
