import { useResellerBotContext } from "@/hooks/useResellerBot";
import { motion } from "framer-motion";
import { CreditCard, Smartphone, MessageSquare } from "lucide-react";

const steps = [
  {
    icon: CreditCard,
    title: "1. Recarregue",
    description: "Adicione saldo via PIX instantâneo",
  },
  {
    icon: Smartphone,
    title: "2. Escolha o Serviço",
    description: "Selecione o serviço desejado",
  },
  {
    icon: MessageSquare,
    title: "3. Receba o SMS",
    description: "Código chega em segundos",
  },
];

export const ResellerHowItWorks = () => {
  const { botConfig } = useResellerBotContext();
  const primaryColor = botConfig?.theme?.primary_color || "#10b981";

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-2xl md:text-3xl font-bold text-center mb-4"
        >
          Como <span style={{ color: primaryColor }}>Funciona</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-muted-foreground text-center mb-16 max-w-md mx-auto"
        >
          Simples, rápido e seguro. Em apenas 3 passos você recebe seu código.
        </motion.p>

        <div className="relative max-w-4xl mx-auto">
          {/* Connecting line */}
          <div 
            className="hidden md:block absolute top-24 left-1/2 -translate-x-1/2 w-2/3 h-1 rounded-full"
            style={{ backgroundColor: `${primaryColor}20` }}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="relative flex flex-col items-center text-center"
              >
                {/* Step number badge */}
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="relative z-10 w-20 h-20 rounded-2xl flex items-center justify-center mb-6 shadow-lg"
                  style={{ 
                    background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}80)`,
                    boxShadow: `0 10px 30px ${primaryColor}30`
                  }}
                >
                  <step.icon className="w-10 h-10 text-white" />
                </motion.div>

                <h3 className="text-xl font-bold text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm max-w-xs">
                  {step.description}
                </p>

                {/* Vertical connector for mobile */}
                {index < steps.length - 1 && (
                  <div 
                    className="md:hidden w-1 h-8 mt-6 rounded-full"
                    style={{ backgroundColor: `${primaryColor}30` }}
                  />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
