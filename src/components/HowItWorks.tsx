import { UserPlus, Wallet, Smartphone, MessageSquare } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { memo } from "react";

const steps = [
  {
    icon: UserPlus,
    title: "1. Crie sua conta",
    description: "Cadastre-se gratuitamente em segundos",
    gradient: "from-primary/20 to-primary/5"
  },
  {
    icon: Wallet,
    title: "2. Adicione créditos",
    description: "Recarregue via PIX de forma rápida e segura",
    gradient: "from-accent/20 to-accent/5"
  },
  {
    icon: Smartphone,
    title: "3. Escolha o serviço",
    description: "Selecione o app e país desejado",
    gradient: "from-secondary/20 to-secondary/5"
  },
  {
    icon: MessageSquare,
    title: "4. Receba o SMS",
    description: "Ative sua conta instantaneamente",
    gradient: "from-primary/20 to-primary/5"
  }
];

export const HowItWorks = memo(() => {
  return (
    <section className="py-20 px-4 bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Como Funciona?
          </h2>
          <p className="text-muted-foreground text-lg">
            Ative suas contas em 4 passos simples
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
            >
              <Card 
                className="relative overflow-hidden border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-card group h-full"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${step.gradient} opacity-50 group-hover:opacity-70 transition-opacity`} />
                
                {/* Number badge */}
                <motion.div
                  className="absolute top-4 right-4 w-8 h-8 rounded-full bg-primary/20 backdrop-blur-sm flex items-center justify-center font-bold text-primary text-sm"
                  whileHover={{ scale: 1.2, rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  {index + 1}
                </motion.div>

                <CardContent className="relative p-6 text-center">
                  <motion.div 
                    className="mb-4 inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent group-hover:scale-110 transition-transform duration-300"
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.5 }}
                  >
                    <step.icon className="w-8 h-8 text-primary-foreground" />
                  </motion.div>
                  <h3 className="font-semibold text-lg mb-2 text-foreground">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground">
            💡 Dica: O processo todo leva menos de 2 minutos!
          </p>
        </div>
      </div>
    </section>
  );
});
