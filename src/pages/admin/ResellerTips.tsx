import { useRef, useState } from "react";
import * as htmlToImage from "html-to-image";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Download, Printer, Lightbulb, Wifi, Smartphone, Clock, AlertTriangle, MessageCircle, Shield, RefreshCw, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/logo.png";

const ResellerTips = () => {
  const documentRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownloadImage = async () => {
    if (!documentRef.current) return;
    
    setIsGenerating(true);
    try {
      const blob = await htmlToImage.toBlob(documentRef.current, {
        cacheBust: true,
        backgroundColor: "#ffffff",
        pixelRatio: 2,
      });
      
      if (!blob) throw new Error("Falha ao gerar imagem");
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = "dicas-revendedor-chipfacil.png";
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      
      toast.success("Documento baixado com sucesso!");
    } catch (error) {
      console.error("Error generating image:", error);
      toast.error("Erro ao gerar documento");
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Dicas de Uso</h1>
            <p className="text-muted-foreground">Guia para orientar seus clientes</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Imprimir
            </Button>
            <Button onClick={handleDownloadImage} disabled={isGenerating}>
              <Download className="h-4 w-4 mr-2" />
              {isGenerating ? "Gerando..." : "Baixar Imagem"}
            </Button>
          </div>
        </div>

        {/* Document */}
        <div className="flex justify-center overflow-x-auto">
          <div 
            ref={documentRef}
            className="bg-white text-black w-[297mm] p-8 shadow-2xl print:shadow-none"
            style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-emerald-500 pb-4 mb-6">
              <div className="flex items-center gap-4">
                <img src={logo} alt="Chip Fácil" className="h-12 w-12 object-contain" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Chip Fácil</h1>
                  <p className="text-emerald-600 font-medium text-sm">Guia para Revendedores</p>
                </div>
              </div>
              <div className="text-center">
                <h2 className="text-xl font-bold text-gray-900">
                  DICAS ESSENCIAIS PARA SEUS CLIENTES
                </h2>
                <p className="text-gray-600 text-sm">
                  Oriente seus clientes para garantir o sucesso das ativações
                </p>
              </div>
              <div className="text-right">
                <Lightbulb className="h-10 w-10 text-emerald-500 ml-auto" />
              </div>
            </div>

            {/* Grid Layout - 2 columns */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              {/* Section 1 - Conexão */}
              <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                    <Wifi className="h-4 w-4 text-white" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900">Conexão de Internet</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <p className="text-gray-700"><strong>SEMPRE usar 4G/5G</strong> - nunca Wi-Fi</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <p className="text-gray-700">IP do Wi-Fi pode estar "sujo" e causar bloqueio</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <p className="text-gray-700">Modo avião 10s antes para renovar IP</p>
                  </div>
                </div>
              </div>

              {/* Section 2 - Dispositivo */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <Smartphone className="h-4 w-4 text-white" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900">Dispositivo e Navegador</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">✓</span>
                    <p className="text-gray-700">Usar <strong>aba anônima</strong> ou navegador limpo</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">✓</span>
                    <p className="text-gray-700">Limpar cache e cookies antes de criar contas</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">✓</span>
                    <p className="text-gray-700">Desativar VPN - alguns serviços bloqueiam</p>
                  </div>
                </div>
              </div>

              {/* Section 3 - Tempo */}
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                    <Clock className="h-4 w-4 text-white" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900">Tempo e Paciência</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <span className="text-purple-600 font-bold">✓</span>
                    <p className="text-gray-700">SMS pode demorar até <strong>3 minutos</strong></p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-purple-600 font-bold">✓</span>
                    <p className="text-gray-700">Não solicitar novo código até expirar</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-purple-600 font-bold">✓</span>
                    <p className="text-gray-700">Se não chegar, cancelar e tentar outro número</p>
                  </div>
                </div>
              </div>

              {/* Section 4 - Boas Práticas */}
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-white" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900">Boas Práticas</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <span className="text-green-600 font-bold">★</span>
                    <p className="text-gray-700">Copiar número <strong>antes</strong> de iniciar cadastro</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-green-600 font-bold">★</span>
                    <p className="text-gray-700">Manter tela de ativação aberta até receber SMS</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-green-600 font-bold">★</span>
                    <p className="text-gray-700">Evitar várias contas do mesmo serviço em sequência</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 5 - Problemas Comuns - Full Width */}
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                  <AlertTriangle className="h-4 w-4 text-white" />
                </div>
                <h3 className="text-base font-bold text-gray-900">Problemas Comuns e Soluções</h3>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-start gap-2">
                  <span className="text-orange-600 font-bold">!</span>
                  <p className="text-gray-700"><strong>"Número já usado":</strong> Pedir outro número</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-orange-600 font-bold">!</span>
                  <p className="text-gray-700"><strong>"SMS não chegou":</strong> Cancelar e tentar outro DDD/país</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-orange-600 font-bold">!</span>
                  <p className="text-gray-700"><strong>"Conta banida":</strong> Seguir dicas de IP e dispositivo</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-orange-600 font-bold">!</span>
                  <p className="text-gray-700"><strong>"Código inválido":</strong> Digitar manualmente, não copiar</p>
                </div>
              </div>
            </div>

            {/* Quick Tips Box */}
            <div className="bg-gray-100 p-4 rounded-lg border-2 border-gray-300 mb-4">
              <h4 className="text-base font-bold text-center text-gray-800 mb-3">📱 RESUMO RÁPIDO</h4>
              <div className="grid grid-cols-5 gap-3 text-center">
                <div className="bg-white p-2 rounded-lg shadow-sm">
                  <Wifi className="h-6 w-6 text-emerald-500 mx-auto mb-1" />
                  <p className="text-xs font-medium text-gray-700">Usar 4G/5G</p>
                </div>
                <div className="bg-white p-2 rounded-lg shadow-sm">
                  <RefreshCw className="h-6 w-6 text-blue-500 mx-auto mb-1" />
                  <p className="text-xs font-medium text-gray-700">Limpar Cache</p>
                </div>
                <div className="bg-white p-2 rounded-lg shadow-sm">
                  <Clock className="h-6 w-6 text-purple-500 mx-auto mb-1" />
                  <p className="text-xs font-medium text-gray-700">Aguardar 3min</p>
                </div>
                <div className="bg-white p-2 rounded-lg shadow-sm">
                  <Shield className="h-6 w-6 text-red-500 mx-auto mb-1" />
                  <p className="text-xs font-medium text-gray-700">Sem VPN</p>
                </div>
                <div className="bg-white p-2 rounded-lg shadow-sm">
                  <Smartphone className="h-6 w-6 text-gray-500 mx-auto mb-1" />
                  <p className="text-xs font-medium text-gray-700">Aba Anônima</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 pt-3 text-center">
              <p className="text-xs text-gray-500">
                Chip Fácil © {new Date().getFullYear()} - Compartilhe este guia com seus clientes
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #root {
            visibility: visible;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
        }
      `}</style>
    </AdminLayout>
  );
};

export default ResellerTips;
