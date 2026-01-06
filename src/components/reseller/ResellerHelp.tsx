import { ArrowLeft, MessageCircle, Smartphone, CreditCard, Clock, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useResellerBotContext } from '@/hooks/useResellerBot';

interface ResellerHelpProps {
  onBack: () => void;
}

export const ResellerHelp = ({ onBack }: ResellerHelpProps) => {
  const { botConfig } = useResellerBotContext();
  const supportUsername = botConfig?.theme?.support_username || 'chipfacilsuporte';
  const steps = [
    {
      number: 1,
      title: 'Recarregue seu saldo',
      description: 'Clique no seu saldo e escolha um valor para adicionar via PIX. O pagamento é instantâneo.',
      icon: CreditCard,
      color: 'blue'
    },
    {
      number: 2,
      title: 'Escolha o serviço',
      description: 'Selecione o aplicativo para o qual você precisa receber o SMS de verificação (WhatsApp, Telegram, etc).',
      icon: Smartphone,
      color: 'purple'
    },
    {
      number: 3,
      title: 'Selecione o país',
      description: 'Escolha o país do número. O Brasil geralmente tem a melhor taxa de sucesso para apps brasileiros.',
      icon: MessageCircle,
      color: 'emerald'
    },
    {
      number: 4,
      title: 'Aguarde o SMS',
      description: 'Use o número fornecido no app desejado. O SMS chegará automaticamente em até 3 minutos.',
      icon: Clock,
      color: 'amber'
    },
    {
      number: 5,
      title: 'Copie o código',
      description: 'Quando o SMS chegar, copie o código de verificação e use no aplicativo. Pronto!',
      icon: CheckCircle,
      color: 'emerald'
    }
  ];

  const tips = [
    {
      title: '📶 Use 4G/5G',
      description: 'Evite Wi-Fi ao cadastrar contas novas. Use dados móveis para melhor resultado.',
      color: 'blue'
    },
    {
      title: '⏱️ Cancele se não receber',
      description: 'Se o SMS não chegar em 3 minutos, cancele para receber reembolso e tente outro número.',
      color: 'amber'
    },
    {
      title: '🔢 Números são únicos',
      description: 'Cada número só pode ser usado uma vez por serviço. Use um novo para cada conta.',
      color: 'purple'
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Subtle gradient background */}
      <div className="fixed inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
      
      {/* Header */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="flex items-center gap-3 px-4 py-3">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onBack}
            className="text-white/60 hover:text-white hover:bg-white/5"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="font-semibold">Ajuda</h1>
            <p className="text-xs text-white/40">Como usar o serviço</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6 relative pb-32">
        {/* Introduction */}
        <div className="bg-gradient-to-br from-blue-500/10 to-transparent rounded-2xl border border-blue-500/20 p-5">
          <h2 className="text-lg font-bold text-white mb-2">Como ativar um número?</h2>
          <p className="text-white/60 text-sm">
            Siga o passo a passo abaixo para receber seu código de verificação SMS de forma rápida e segura.
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-3">
          <p className="text-xs text-blue-400/70 uppercase tracking-wider font-medium px-1">
            Passo a Passo
          </p>
          
          {steps.map((step, index) => {
            const Icon = step.icon;
            const colorClasses = {
              blue: 'bg-blue-500/20 text-blue-400',
              purple: 'bg-purple-500/20 text-purple-400',
              emerald: 'bg-emerald-500/20 text-emerald-400',
              amber: 'bg-amber-500/20 text-amber-400'
            };
            
            return (
              <div 
                key={step.number}
                className="bg-white/[0.03] rounded-2xl border border-white/[0.06] p-4"
              >
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${colorClasses[step.color as keyof typeof colorClasses]}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-white/30 font-medium">PASSO {step.number}</span>
                    </div>
                    <h3 className="font-semibold text-white mb-1">{step.title}</h3>
                    <p className="text-sm text-white/50">{step.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tips */}
        <div className="space-y-3">
          <p className="text-xs text-amber-400/70 uppercase tracking-wider font-medium px-1">
            ⚠️ Dicas Importantes
          </p>
          
          <div className="space-y-3">
            {tips.map((tip, index) => {
              const colorClasses = {
                blue: 'from-blue-500/20 to-blue-600/10 border-blue-500/30',
                amber: 'from-amber-500/20 to-amber-600/10 border-amber-500/30',
                purple: 'from-purple-500/20 to-purple-600/10 border-purple-500/30'
              };
              
              return (
                <div 
                  key={index} 
                  className={`bg-gradient-to-br ${colorClasses[tip.color as keyof typeof colorClasses]} rounded-2xl border p-4`}
                >
                  <p className="font-bold text-white text-base mb-1">{tip.title}</p>
                  <p className="text-sm text-white/70">{tip.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Support CTA */}
        <div className="space-y-3">
          <p className="text-xs text-white/30 uppercase tracking-wider font-medium px-1">
            Precisa de mais ajuda?
          </p>
          
          <div className="bg-white/[0.03] rounded-2xl border border-white/[0.06] p-5 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/20 flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="h-7 w-7 text-blue-400" />
            </div>
            <h3 className="font-bold text-white mb-2">Fale com o Suporte</h3>
            <p className="text-sm text-white/50 mb-4">
              Nossa equipe está pronta para ajudar você com qualquer dúvida ou problema.
            </p>
            <Button
              onClick={() => window.open(`https://t.me/${supportUsername}`, '_blank')}
              className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-xl"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Abrir Suporte no Telegram
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
