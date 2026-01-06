import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageCircle, Send, Mail, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const popularServices = [
  {
    code: "wa",
    name: "WhatsApp",
    icon: MessageCircle,
    description: "Ative números para WhatsApp Business ou pessoal",
    color: "from-green-500 to-green-600",
  },
  {
    code: "tg",
    name: "Telegram",
    icon: Send,
    description: "Números virtuais para ativação no Telegram",
    color: "from-blue-500 to-blue-600",
  },
  {
    code: "go",
    name: "Google",
    icon: Mail,
    description: "Crie contas Google com verificação SMS",
    color: "from-red-500 to-red-600",
  },
];

export const PopularServices = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleServiceClick = (serviceCode: string, serviceName: string) => {
    if (user) {
      navigate(`/services?tab=all&service=${serviceCode}&name=${encodeURIComponent(serviceName)}`);
    } else {
      navigate("/auth");
    }
  };

  return (
    <section className="py-20 bg-muted/30 relative overflow-hidden">
      {/* Animated background accent */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-2xl will-change-transform gpu-accelerated contain-layout"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <motion.h2 
            className="text-3xl md:text-4xl font-bold mb-4"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Serviços Mais Populares
          </motion.h2>
          <motion.p 
            className="text-muted-foreground text-lg"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Ative números virtuais para os serviços mais utilizados
          </motion.p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {popularServices.map((service, index) => {
            const slideDirection = index === 0 ? -50 : index === 2 ? 50 : 0;
            
            return (
              <motion.div
                key={service.code}
                initial={{ 
                  opacity: 0, 
                  y: 50,
                  x: slideDirection,
                  scale: 0.9
                }}
                whileInView={{ 
                  opacity: 1, 
                  y: 0,
                  x: 0,
                  scale: 1
                }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ 
                  duration: 0.7, 
                  delay: index * 0.15,
                  ease: [0.25, 0.4, 0.25, 1]
                }}
              >
              <Card className="h-full hover:shadow-lg transition-all duration-300 group cursor-pointer border-2 hover:border-primary/50" onClick={() => handleServiceClick(service.code, service.name)}>
                <CardHeader>
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${service.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <service.icon className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl">{service.name}</CardTitle>
                  <CardDescription className="text-base">
                    {service.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    Ativar Agora
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="text-center"
        >
          <Button
            size="lg"
            onClick={() => navigate("/services?tab=all")}
            className="group"
          >
            Ver Todos os Serviços
            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>
      </div>
    </section>
  );
};
