import { useScrollReveal } from "@/hooks/useScrollReveal";
import { getServiceIcon, getServiceColor } from "@/data/serviceIcons";

const popularServices = [
  { code: "wa", name: "WhatsApp" },
  { code: "ig", name: "Instagram" },
  { code: "tg", name: "Telegram" },
  { code: "fb", name: "Facebook" },
  { code: "go", name: "Google" },
  { code: "lf", name: "TikTok" },
  { code: "tw", name: "Twitter" },
  { code: "ds", name: "Discord" },
  { code: "nf", name: "Netflix" },
  { code: "ub", name: "Uber" },
  { code: "ki", name: "99App" },
  { code: "am", name: "Amazon" },
];

export const ServiceLogos = () => {
  const { ref, inView } = useScrollReveal({ threshold: 0.1 });

  return (
    <section ref={ref} className="py-20 bg-background/50 backdrop-blur-sm">
      <div className="container mx-auto px-4">
        <div
          className={`text-center mb-12 transition-all duration-700 ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-primary via-primary/80 to-primary bg-clip-text text-transparent">
            Ative em Centenas de Serviços
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Compatível com os aplicativos e plataformas mais populares do mundo
          </p>
        </div>

        <div
          className={`grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 transition-all duration-700 delay-200 ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          {popularServices.map((service, index) => {
            const Icon = getServiceIcon(service.code);
            const colorClass = getServiceColor(service.code);

            return (
              <div
                key={service.code}
                className="group relative"
                style={{
                  animationDelay: `${index * 50}ms`,
                }}
              >
                <div className="relative bg-card/50 backdrop-blur-sm rounded-2xl p-6 border border-border/50 hover:border-primary/50 transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-primary/20">
                  <div className="flex flex-col items-center gap-3">
                    <div className={`${colorClass} transition-all duration-300 group-hover:scale-110`}>
                      <Icon size={40} strokeWidth={1.5} />
                    </div>
                    <span className="text-xs font-medium text-foreground/80 text-center group-hover:text-foreground transition-colors">
                      {service.name}
                    </span>
                  </div>
                  
                  {/* Glow effect on hover */}
                  <div className="absolute inset-0 rounded-2xl bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />
                </div>
              </div>
            );
          })}
        </div>

        <div
          className={`text-center mt-12 transition-all duration-700 delay-400 ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <p className="text-muted-foreground">
            E muito mais! <span className="text-primary font-semibold">+150 serviços disponíveis</span>
          </p>
        </div>
      </div>
    </section>
  );
};
