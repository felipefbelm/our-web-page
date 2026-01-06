import { motion } from "framer-motion";
import { 
  DollarSign, 
  Bot, 
  BarChart3, 
  Zap, 
  Banknote, 
  Target,
  MessageCircle,
  Check,
  ArrowRight,
  Sparkles,
  Shield,
  Clock,
  Users,
  Globe
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Footer } from "@/components/Footer";
import CountUp from "react-countup";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const benefits = [
  {
    icon: DollarSign,
    title: "Lucros de 50-100%",
    description: "Você define sua própria margem de lucro em cada venda",
    color: "from-green-500 to-emerald-500",
  },
  {
    icon: Bot,
    title: "Seu Bot, Sua Marca",
    description: "100% white-label com seu logo, cores e mensagens",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: BarChart3,
    title: "Painel Completo",
    description: "Acompanhe vendas, clientes e solicite saques",
    color: "from-purple-500 to-pink-500",
  },
  {
    icon: Zap,
    title: "Automação Total",
    description: "Sistema funciona 24/7 sem sua intervenção",
    color: "from-yellow-500 to-orange-500",
  },
  {
    icon: Banknote,
    title: "Saques via PIX",
    description: "Receba seus lucros via PIX quando quiser",
    color: "from-emerald-500 to-teal-500",
  },
  {
    icon: Target,
    title: "160+ Serviços",
    description: "WhatsApp, Telegram, Instagram, Nubank e muito mais",
    color: "from-red-500 to-rose-500",
  },
];

const steps = [
  {
    number: "01",
    title: "Solicite seu bot",
    description: "Entre em contato com nosso suporte via Telegram",
    icon: MessageCircle,
  },
  {
    number: "02",
    title: "Configure sua marca",
    description: "Defina nome, logo, cores e margens de lucro",
    icon: Sparkles,
  },
  {
    number: "03",
    title: "Divulgue no Telegram",
    description: "Compartilhe o link do seu bot com clientes",
    icon: Users,
  },
  {
    number: "04",
    title: "Comece a faturar",
    description: "Receba comissões em cada venda automaticamente",
    icon: DollarSign,
  },
];

const stats = [
  { value: 160, suffix: "+", label: "Serviços" },
  { value: 200, suffix: "+", label: "Países" },
  { value: 50, suffix: "-100%", label: "Margem" },
  { value: 10, prefix: "R$", label: "Saque mín." },
];

const faqs = [
  {
    question: "Quanto custa para começar?",
    answer: "Gratuito! Não há taxa de adesão.",
  },
  {
    question: "Quanto posso ganhar?",
    answer: "Depende da sua divulgação. Revendedores ativos faturam de R$1.000 a R$10.000/mês.",
  },
  {
    question: "Como recebo meus lucros?",
    answer: "Via PIX, com saque mínimo de apenas R$10.",
  },
  {
    question: "Preciso de conhecimento técnico?",
    answer: "Não! O sistema é 100% automatizado.",
  },
];

const Vender = () => {
  const heroReveal = useScrollReveal();
  const benefitsReveal = useScrollReveal({ delay: 100 });
  const stepsReveal = useScrollReveal({ delay: 200 });
  const statsReveal = useScrollReveal({ delay: 100 });
  const faqReveal = useScrollReveal({ delay: 100 });

  const handleContactSupport = () => {
    window.open("https://t.me/chipfacilsuporte", "_blank");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: "1s" }} />
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            ref={heroReveal.ref}
            initial={{ opacity: 0, y: 30 }}
            animate={heroReveal.inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6"
            >
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Programa de Revendedores</span>
            </motion.div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold mb-6">
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient">
                Ganhe Dinheiro
              </span>
              <br />
              <span className="text-foreground">Vendendo Números Virtuais</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-6 max-w-2xl mx-auto">
              Tenha seu próprio negócio no Telegram e fature vendendo números para verificação de contas. 
              <span className="text-foreground font-semibold"> Sem investimento inicial!</span>
            </p>

            {/* Highlight Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, type: "spring" }}
              className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 mb-8"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <div className="text-left">
                <p className="font-bold text-foreground text-lg">Entregamos seu bot PRONTO!</p>
                <p className="text-sm text-muted-foreground">Você não precisa fazer nada técnico. Só divulgar e lucrar!</p>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                onClick={handleContactSupport}
                size="lg"
                className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground font-bold text-lg px-8 py-6 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all"
              >
                <MessageCircle className="mr-2 h-5 w-5" />
                Quero Ser Revendedor
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 md:py-24 bg-card/50">
        <div className="container mx-auto px-4">
          <motion.div
            ref={benefitsReveal.ref}
            initial={{ opacity: 0, y: 20 }}
            animate={benefitsReveal.inView ? { opacity: 1, y: 0 } : {}}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Por que ser um <span className="text-primary">Revendedor?</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Benefícios exclusivos para quem quer empreender no mercado de números virtuais
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                animate={benefitsReveal.inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full border-border/50 bg-card/80 backdrop-blur-sm hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 group">
                  <CardContent className="p-6">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${benefit.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <benefit.icon className="h-7 w-7 text-white" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">{benefit.title}</h3>
                    <p className="text-muted-foreground">{benefit.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            ref={stepsReveal.ref}
            initial={{ opacity: 0, y: 20 }}
            animate={stepsReveal.inView ? { opacity: 1, y: 0 } : {}}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Como <span className="text-primary">Funciona?</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Em apenas 4 passos simples você começa a faturar
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                animate={stepsReveal.inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: index * 0.15 }}
                className="relative"
              >
                <div className="bg-card border border-border/50 rounded-2xl p-6 h-full hover:border-primary/30 transition-all">
                  <div className="text-6xl font-black text-primary/10 absolute top-4 right-4">
                    {step.number}
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <step.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
                {/* Connector line for desktop */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary/5 via-card to-accent/5">
        <div className="container mx-auto px-4">
          <motion.div
            ref={statsReveal.ref}
            initial={{ opacity: 0, y: 20 }}
            animate={statsReveal.inView ? { opacity: 1, y: 0 } : {}}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={statsReveal.inView ? { opacity: 1, scale: 1 } : {}}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
                  {stat.prefix}
                  {statsReveal.inView && (
                    <CountUp end={stat.value} duration={2} />
                  )}
                  {stat.suffix}
                </div>
                <div className="text-muted-foreground font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            ref={faqReveal.ref}
            initial={{ opacity: 0, y: 20 }}
            animate={faqReveal.inView ? { opacity: 1, y: 0 } : {}}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Perguntas <span className="text-primary">Frequentes</span>
            </h2>
          </motion.div>

          <div className="max-w-3xl mx-auto grid gap-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={faq.question}
                initial={{ opacity: 0, x: -20 }}
                animate={faqReveal.inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="border-border/50 bg-card/80 hover:border-primary/30 transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Check className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-bold mb-1">{faq.question}</h3>
                        <p className="text-muted-foreground">{faq.answer}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-16 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-accent/10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]" />
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto"
          >
            <h2 className="text-3xl md:text-5xl font-extrabold mb-6">
              Pronto para começar a{" "}
              <span className="bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">
                faturar?
              </span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Entre em contato com nosso suporte e comece seu negócio de números virtuais hoje mesmo!
            </p>
            
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                onClick={handleContactSupport}
                size="lg"
                className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold text-lg px-10 py-7 rounded-xl shadow-lg shadow-green-500/25 hover:shadow-xl hover:shadow-green-500/30 transition-all"
              >
                <MessageCircle className="mr-2 h-6 w-6" />
                FALAR COM SUPORTE
                <ArrowRight className="ml-2 h-6 w-6" />
              </Button>
            </motion.div>

            <div className="flex items-center justify-center gap-6 mt-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <span>100% Seguro</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                <span>Suporte 24/7</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-primary" />
                <span>200+ Países</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Vender;
