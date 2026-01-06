import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const testimonials = [
  {
    name: "João Silva",
    role: "Empresário",
    text: "Cara, muito bom! Consegui ativar minha conta do WhatsApp Business rapidinho. Super recomendo!",
    rating: 5,
    avatar: "👨‍💼",
  },
  {
    name: "Maria Santos",
    role: "Lojista",
    text: "Uso direto pra verificar minhas contas de vendas. Preço justo e funciona sempre, já é a terceira vez que uso.",
    rating: 5,
    avatar: "👩‍💼",
  },
  {
    name: "Pedro Costa",
    role: "Freelancer",
    text: "Melhor custo benefício que já achei! Testei outros sites mas esse aqui é o mais confiável mesmo.",
    rating: 5,
    avatar: "👨‍💻",
  },
  {
    name: "Ana Paula",
    role: "Estudante",
    text: "Precisava verificar meu Telegram urgente e funcionou de primeira. Bem fácil de usar, até eu que não entendo muito consegui!",
    rating: 5,
    avatar: "👩‍🎓",
  },
  {
    name: "Carlos Mendes",
    role: "Revendedor",
    text: "Já ativei mais de 50 números aqui. Nunca tive problema, o suporte responde rápido quando preciso. Top demais!",
    rating: 5,
    avatar: "🧑‍💼",
  },
  {
    name: "Juliana Oliveira",
    role: "Influencer",
    text: "Uso pra minhas contas de trabalho. É rápido, barato e sempre tem número disponível. Salvou minha vida várias vezes!",
    rating: 5,
    avatar: "👩‍🎤",
  },
  {
    name: "Roberto Alves",
    role: "Dono de Loja",
    text: "Ótimo! Precisei ativar WhatsApp pra loja nova e em 5 minutos já tava pronto. Valeu cada centavo.",
    rating: 5,
    avatar: "👨‍🍳",
  },
];

export const Testimonials = () => {
  const [current, setCurrent] = useState(0);
  const { ref, inView } = useScrollReveal();

  useEffect(() => {
    if (!inView) return;
    
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [inView]);

  return (
    <section ref={ref} className="py-16 bg-gradient-to-br from-primary/5 via-background to-primary/5 relative overflow-hidden">
      {/* Animated background orbs */}
      <motion.div
        className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-2xl will-change-transform gpu-accelerated contain-layout"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: [0.4, 0, 0.6, 1]
        }}
      />
      <motion.div
        className="absolute bottom-0 left-0 w-96 h-96 bg-chart-2/20 rounded-full blur-2xl will-change-transform gpu-accelerated contain-layout"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: [0.4, 0, 0.6, 1],
          delay: 2
        }}
      />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          <motion.h2 
            className="text-4xl font-bold mb-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            O que dizem nossos clientes
          </motion.h2>
          <motion.p 
            className="text-muted-foreground text-lg"
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Milhares de usuários satisfeitos todos os dias
          </motion.p>
        </motion.div>

        <motion.div 
          className="max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.4 }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, rotateY: 90, scale: 0.9 }}
              animate={{ opacity: 1, rotateY: 0, scale: 1 }}
              exit={{ opacity: 0, rotateY: -90, scale: 0.9 }}
              transition={{ duration: 0.6, ease: [0.25, 0.4, 0.25, 1] }}
            >
              <Card className="p-8 bg-card/80 backdrop-blur-sm border-border hover:border-primary/50 transition-all glass-card">
                <div className="flex flex-col items-center text-center">
                  <div className="text-6xl mb-4">{testimonials[current].avatar}</div>
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: testimonials[current].rating }).map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-primary text-primary" />
                    ))}
                  </div>
                  <p className="text-xl text-foreground mb-6 italic">
                    "{testimonials[current].text}"
                  </p>
                  <h3 className="font-semibold text-lg">{testimonials[current].name}</h3>
                  <p className="text-muted-foreground">{testimonials[current].role}</p>
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>

          <motion.div 
            className="flex justify-center gap-2 mt-6"
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            {testimonials.map((_, index) => (
              <motion.button
                key={index}
                onClick={() => setCurrent(index)}
                className={`h-2 rounded-full transition-all ${
                  index === current ? "w-8 bg-primary" : "w-2 bg-muted"
                }`}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                aria-label={`Ver depoimento ${index + 1} de ${testimonials.length}`}
              />
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
