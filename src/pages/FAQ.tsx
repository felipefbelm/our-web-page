import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { motion } from "framer-motion";
import { HelpCircle } from "lucide-react";

const FAQ = () => {
  const location = useLocation();

  useEffect(() => {
    // Scroll to section if hash is present
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    }
  }, [location]);
  const faqs = [
    {
      question: "Como Usar o Chip Fácil Bot",
      answer: "Passo 1: Faça login na sua conta. Passo 2: Navegue até 'Serviços' e escolha o serviço desejado (WhatsApp, Telegram, etc). Passo 3: Selecione o país e operadora de sua preferência. Passo 4: Confirme a ativação e aguarde receber o número. Passo 5: Use o número recebido no serviço para verificação. Passo 6: O SMS chegará automaticamente na sua dashboard em até 15 minutos."
    },
    {
      question: "Como funciona o serviço?",
      answer: "O Chip Fácil Bot fornece números virtuais temporários para receber SMS de verificação. Você escolhe o serviço desejado, fazemos a ativação e você recebe o número instantaneamente. Quando o SMS chegar, ele aparece automaticamente na sua dashboard."
    },
    {
      question: "Quanto custa cada ativação?",
      answer: "Os preços variam de acordo com o serviço e país escolhido. Você pode ver o preço exato antes de confirmar a ativação. Geralmente os valores ficam entre R$ 1,00 e R$ 15,00."
    },
    {
      question: "Quanto tempo demora para receber o SMS?",
      answer: "Na maioria dos casos, o SMS chega em até 5 minutos. Se após 15 minutos você não receber, a ativação é automaticamente cancelada e o valor é reembolsado para sua conta."
    },
    {
      question: "E se eu não receber o SMS?",
      answer: "Se o SMS não chegar em até 15 minutos, o sistema cancela automaticamente a ativação e reembolsa 100% do valor pago para sua conta. Você também pode cancelar manualmente a qualquer momento antes de receber o código."
    },
    {
      question: "Como faço para recarregar meu saldo?",
      answer: "Clique no botão 'Recarregar' no seu dashboard. Oferecemos pagamento via PIX através do MercadoPago. O saldo é creditado automaticamente após a confirmação do pagamento."
    },
    {
      question: "O sistema de indicação funciona como?",
      answer: "Você ganha 10% de cada recarga bem-sucedida que usuários indicados por você fizerem. Para isso, eles precisam se cadastrar usando seu link de indicação. Você pode encontrar seu link na página de Perfil."
    },
    {
      question: "Posso usar o mesmo número várias vezes?",
      answer: "Não. Cada número é descartável e pode ser usado apenas uma vez. Após receber o SMS, o número é liberado e não pode mais ser acessado."
    },
    {
      question: "Quais serviços são suportados?",
      answer: "Suportamos centenas de serviços populares como WhatsApp, Telegram, Instagram, Facebook, Google, Discord, TikTok, Twitter e muitos outros. Você pode pesquisar na página de Serviços."
    },
    {
      question: "Meus dados estão seguros?",
      answer: "Sim! Utilizamos criptografia de ponta a ponta e não armazenamos mensagens SMS após a entrega. Seus dados de pagamento são processados pelo MercadoPago, nunca passam pelos nossos servidores."
    },
    {
      question: "Como posso entrar em contato com o suporte?",
      answer: "Você pode enviar uma mensagem através da nossa página de Contato ou acessar a Central de Ajuda para consultar guias detalhados."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 mt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto space-y-6"
        >
          <div className="text-center mb-12">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4"
            >
              <HelpCircle className="h-8 w-8 text-primary" />
            </motion.div>
            <h1 className="text-4xl font-bold mb-2">Perguntas Frequentes</h1>
            <p className="text-muted-foreground">
              Encontre respostas para as dúvidas mais comuns
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full space-y-4" defaultValue="item-0">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                id={index === 0 ? "como-usar" : undefined}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <AccordionItem 
                  value={`item-${index}`}
                  className="border rounded-lg px-6 bg-card"
                >
                  <AccordionTrigger className="text-left hover:no-underline">
                    <span className="font-semibold">{faq.question}</span>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default FAQ;
