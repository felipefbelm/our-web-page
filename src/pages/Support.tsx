import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { GlowButton } from "@/components/GlowButton";
import { motion } from "framer-motion";
import { BookOpen, CreditCard, Search, Smartphone, MessageSquare, HelpCircle, Send } from "lucide-react";

const Support = () => {
  const steps = [
    {
      icon: BookOpen,
      title: "1. Criar Conta e Fazer Login",
      description: "Crie sua conta gratuitamente e faça login para acessar a plataforma."
    },
    {
      icon: CreditCard,
      title: "2. Recarregar Saldo via PIX",
      description: "Adicione créditos à sua conta usando PIX através do MercadoPago de forma rápida e segura."
    },
    {
      icon: Search,
      title: "3. Escolher o Serviço Desejado",
      description: "Navegue pelos serviços disponíveis e escolha o que precisa (WhatsApp, Telegram, etc.)."
    },
    {
      icon: Smartphone,
      title: "4. Ativar e Receber o Número",
      description: "Confirme a ativação e receba instantaneamente o número virtual para uso."
    },
    {
      icon: MessageSquare,
      title: "5. Aguardar o SMS Chegar",
      description: "O SMS chegará em até 5 minutos e aparecerá automaticamente no seu painel."
    }
  ];

  const faqs = [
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
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 mt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto space-y-16"
        >
          {/* Tutorial Section */}
          <section className="space-y-8">
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.5 }}
                className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4"
              >
                <BookOpen className="h-8 w-8 text-primary" />
              </motion.div>
              <h1 className="text-4xl font-bold mb-2">Como Usar o Chip Fácil Bot</h1>
              <p className="text-muted-foreground">
                Siga este tutorial simples para começar a usar nosso serviço
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {steps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="h-full hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
                        <step.icon className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle className="text-lg">{step.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-base">
                        {step.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </section>

          {/* FAQ Section */}
          <section className="space-y-8">
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.5, delay: 0.5 }}
                className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4"
              >
                <HelpCircle className="h-8 w-8 text-primary" />
              </motion.div>
              <h2 className="text-3xl font-bold mb-2">Dúvidas Frequentes</h2>
              <p className="text-muted-foreground">
                Encontre respostas para as perguntas mais comuns
              </p>
            </div>

            <Accordion type="single" collapsible className="w-full space-y-4">
              {faqs.map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.05 }}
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
          </section>

          {/* Support CTA Section */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="pb-8"
          >
            <Card className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/80 border-0 shadow-2xl">
              {/* Decorative background elements */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent)] pointer-events-none" />
              <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
              
              <CardHeader className="relative text-center space-y-6 pb-6 pt-12">
                <motion.div 
                  className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm mx-auto border-2 border-white/30"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Send className="h-10 w-10 text-white" />
                </motion.div>
                <div>
                  <CardTitle className="text-3xl font-bold text-white mb-3">
                    Ainda precisa de ajuda?
                  </CardTitle>
                  <CardDescription className="text-white/90 text-lg max-w-md mx-auto">
                    Nossa equipe de suporte está pronta para te ajudar no Telegram
                  </CardDescription>
                </div>
                
                {/* Info badges */}
                <div className="flex flex-wrap justify-center gap-4 pt-2">
                  <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full border border-white/30">
                    <MessageSquare className="h-4 w-4 text-white" />
                    <span className="text-sm text-white font-medium">Resposta Rápida</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full border border-white/30">
                    <HelpCircle className="h-4 w-4 text-white" />
                    <span className="text-sm text-white font-medium">Suporte 24/7</span>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="relative flex justify-center pb-12">
                <motion.a
                  href="https://t.me/chipfacilsuporte"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-3 bg-white text-primary px-10 py-4 rounded-lg text-lg font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Send className="h-5 w-5" />
                  Falar com Suporte
                </motion.a>
              </CardContent>
            </Card>
          </motion.section>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default Support;
