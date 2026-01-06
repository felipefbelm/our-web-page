import { useRef, useState } from "react";
import * as htmlToImage from "html-to-image";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Download, Printer, FileText } from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/logo.png";

const ResellerRules = () => {
  const documentRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownloadPDF = async () => {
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
      link.download = "regras-revendedor-chipfacil.png";
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      
      toast.success("Documento baixado com sucesso!");
    } catch (error) {
      console.error("Error generating PDF:", error);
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
            <h1 className="text-2xl font-bold">Regras para Revendedores</h1>
            <p className="text-muted-foreground">Documento oficial com as regras do programa</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Imprimir
            </Button>
            <Button onClick={handleDownloadPDF} disabled={isGenerating}>
              <Download className="h-4 w-4 mr-2" />
              {isGenerating ? "Gerando..." : "Baixar Imagem"}
            </Button>
          </div>
        </div>

        {/* PDF Document */}
        <div className="flex justify-center">
          <div 
            ref={documentRef}
            className="bg-white text-black w-[210mm] min-h-[297mm] p-12 shadow-2xl print:shadow-none"
            style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-emerald-500 pb-6 mb-8">
              <div className="flex items-center gap-4">
                <img src={logo} alt="Chip Fácil" className="h-16 w-16 object-contain" />
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Chip Fácil</h1>
                  <p className="text-emerald-600 font-medium">Programa de Revendedores</p>
                </div>
              </div>
              <div className="text-right">
                <FileText className="h-12 w-12 text-emerald-500 ml-auto" />
                <p className="text-sm text-gray-500 mt-1">Documento Oficial</p>
              </div>
            </div>

            {/* Title */}
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                TERMOS E REGRAS PARA REVENDEDORES
              </h2>
              <p className="text-gray-600">
                Leia atentamente todas as regras antes de iniciar suas atividades
              </p>
            </div>

            {/* Section 1 */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                  1
                </div>
                <h3 className="text-xl font-bold text-gray-900">Regras Financeiras</h3>
              </div>
              <div className="ml-11 space-y-3">
                <div className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">•</span>
                  <p className="text-gray-700"><strong>Saque mínimo:</strong> R$ 10,00 via PIX</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">•</span>
                  <p className="text-gray-700"><strong>Prazo de processamento:</strong> Até 48 horas úteis após aprovação</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">•</span>
                  <p className="text-gray-700"><strong>Margem de lucro:</strong> Configurável entre 0% e 100% sobre o preço base</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">•</span>
                  <p className="text-gray-700"><strong>Método de pagamento:</strong> Exclusivamente via PIX</p>
                </div>
              </div>
            </div>

            {/* Section 2 */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white font-bold">
                  2
                </div>
                <h3 className="text-xl font-bold text-gray-900">Proibições Absolutas</h3>
              </div>
              <div className="ml-11 space-y-3 bg-red-50 p-4 rounded-lg border border-red-200">
                <div className="flex items-start gap-2">
                  <span className="text-red-500 font-bold">✗</span>
                  <p className="text-gray-700"><strong>Fraude:</strong> Proibido usar números para atividades fraudulentas</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-500 font-bold">✗</span>
                  <p className="text-gray-700"><strong>Spam:</strong> Proibido enviar mensagens em massa não solicitadas</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-500 font-bold">✗</span>
                  <p className="text-gray-700"><strong>Golpes:</strong> Proibido aplicar golpes em clientes ou terceiros</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-500 font-bold">✗</span>
                  <p className="text-gray-700"><strong>Lavagem de dinheiro:</strong> Proibida qualquer atividade ilícita</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-500 font-bold">✗</span>
                  <p className="text-gray-700"><strong>Revenda de acesso:</strong> Proibido compartilhar acesso ao painel</p>
                </div>
              </div>
            </div>

            {/* Section 3 */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                  3
                </div>
                <h3 className="text-xl font-bold text-gray-900">Atendimento ao Cliente</h3>
              </div>
              <div className="ml-11 space-y-3">
                <div className="flex items-start gap-2">
                  <span className="text-blue-500 font-bold">•</span>
                  <p className="text-gray-700"><strong>Suporte obrigatório:</strong> Você é responsável pelo suporte aos seus clientes</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-blue-500 font-bold">•</span>
                  <p className="text-gray-700"><strong>Reembolsos:</strong> Apenas ativações sem SMS recebido são reembolsadas automaticamente</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-blue-500 font-bold">•</span>
                  <p className="text-gray-700"><strong>Transparência:</strong> Informe claramente os preços e condições aos clientes</p>
                </div>
              </div>
            </div>

            {/* Section 4 */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                  4
                </div>
                <h3 className="text-xl font-bold text-gray-900">Regras Operacionais</h3>
              </div>
              <div className="ml-11 space-y-3">
                <div className="flex items-start gap-2">
                  <span className="text-purple-500 font-bold">•</span>
                  <p className="text-gray-700"><strong>Bot ativo:</strong> Mantenha seu bot Telegram sempre funcionando</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-purple-500 font-bold">•</span>
                  <p className="text-gray-700"><strong>Preços justos:</strong> Não pratique preços abusivos que prejudiquem a reputação</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-purple-500 font-bold">•</span>
                  <p className="text-gray-700"><strong>Marca própria:</strong> Use sua própria identidade visual</p>
                </div>
              </div>
            </div>

            {/* Section 5 */}
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold">
                  5
                </div>
                <h3 className="text-xl font-bold text-gray-900">Penalidades</h3>
              </div>
              <div className="ml-11 space-y-3 bg-orange-50 p-4 rounded-lg border border-orange-200">
                <div className="flex items-start gap-2">
                  <span className="text-orange-500 font-bold">⚠</span>
                  <p className="text-gray-700"><strong>Suspensão:</strong> Violações podem resultar em suspensão imediata do bot</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-orange-500 font-bold">⚠</span>
                  <p className="text-gray-700"><strong>Cancelamento:</strong> Reincidências resultam em banimento permanente</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-orange-500 font-bold">⚠</span>
                  <p className="text-gray-700"><strong>Saldo retido:</strong> Em caso de fraude, saldo pendente será bloqueado</p>
                </div>
              </div>
            </div>

            {/* Agreement Box */}
            <div className="bg-gray-100 p-6 rounded-lg border-2 border-gray-300 mb-8">
              <p className="text-gray-700 text-center mb-4">
                Ao utilizar o programa de revendedores, você concorda automaticamente com todas as regras acima.
                O descumprimento de qualquer regra pode resultar em penalidades.
              </p>
              <div className="flex justify-center gap-8 mt-6">
                <div className="text-center">
                  <div className="border-b-2 border-gray-400 w-48 mb-2"></div>
                  <p className="text-sm text-gray-600">Assinatura do Revendedor</p>
                </div>
                <div className="text-center">
                  <div className="border-b-2 border-gray-400 w-48 mb-2"></div>
                  <p className="text-sm text-gray-600">Data</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t-2 border-gray-200 pt-4 text-center">
              <p className="text-sm text-gray-500">
                Chip Fácil © {new Date().getFullYear()} - Todos os direitos reservados
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Este documento é de uso interno e confidencial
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

export default ResellerRules;
