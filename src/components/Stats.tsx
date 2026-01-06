import { TrendingUp, Users, Smartphone, Zap } from "lucide-react";
import { motion } from "framer-motion";
import CountUp from "react-countup";
import { useScrollReveal } from "@/hooks/useScrollReveal";

export const Stats = () => {
  const stats = [
    { icon: Users, label: "Usuários Ativos", value: 50000, suffix: "K+", display: 50, color: "from-primary to-primary/70" },
    { icon: Smartphone, label: "Números Ativados", value: 1000000, suffix: "M+", display: 1, color: "from-primary to-primary/70" },
    { icon: TrendingUp, label: "Taxa de Sucesso", value: 99.9, suffix: "%", display: 99.9, color: "from-primary to-primary/70" },
    { icon: Zap, label: "Tempo Médio", value: 30, suffix: "s", display: 30, prefix: "<", color: "from-primary to-primary/70" },
  ];

  return (
    <section className="py-16 bg-gradient-to-br from-primary/5 via-background to-primary/5 relative overflow-hidden">
      {/* Animated background elements - otimizado para GPU */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <motion.div
          className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/30 rounded-full blur-xl"
          style={{ transform: "translateZ(0)", willChange: "transform" }}
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear"
          }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-accent/30 rounded-full blur-xl"
          style={{ transform: "translateZ(0)", willChange: "transform" }}
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -50, 0],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">
            Números que Impressionam
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
          {stats.map((stat, index) => {
            const { ref, inView } = useScrollReveal({ delay: index * 100 });
            
            return (
              <motion.div
                key={stat.label}
                ref={ref}
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
                transition={{ 
                  duration: 0.5, 
                  delay: index * 0.1,
                  ease: "easeOut"
                }}
                style={{ transform: "translateZ(0)" }}
                className="text-center group"
              >
                <motion.div 
                  className={`inline-flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} mb-4 shadow-lg relative overflow-hidden`}
                  style={{ transform: "translateZ(0)" }}
                  whileHover={{ 
                    scale: 1.1,
                    transition: { duration: 0.2 }
                  }}
                >
                  <stat.icon className="h-8 w-8 text-primary-foreground relative z-10" />
                </motion.div>
                <h3 className="text-4xl font-bold mb-2 text-foreground">
                  {inView && (
                    <>
                      {stat.prefix}
                      <CountUp
                        end={stat.display}
                        duration={2}
                        decimals={stat.label === "Taxa de Sucesso" ? 1 : 0}
                        useEasing={true}
                        easingFn={(t, b, c, d) => c * t / d + b}
                      />
                      {stat.suffix}
                    </>
                  )}
                </h3>
                <p className="text-muted-foreground">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
