import logo from "@/assets/logo.png";
import chipFacilLogo from "@/assets/chip-facil-bot-logo.png";
import { Send, Instagram } from "lucide-react";
import { motion } from "framer-motion";

export const Footer = () => {
  return (
    <footer className="bg-secondary text-secondary-foreground py-12 mt-20 relative overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <img 
              src={chipFacilLogo} 
              alt="Chip Fácil Bot" 
              className="h-16 w-auto mb-4"
              width="64"
              height="64"
              loading="lazy"
            />
            <p className="text-sm text-secondary-foreground/70">
              A plataforma mais confiável para ativação de números virtuais no Brasil.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Serviços</h4>
            <ul className="space-y-2 text-sm text-secondary-foreground/70">
              <motion.li whileHover={{ x: 5 }} transition={{ duration: 0.2 }}>
                <a href="/services?tab=all" className="hover:text-secondary-foreground transition-colors relative group">
                  SMS Ativação
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
                </a>
              </motion.li>
              <motion.li whileHover={{ x: 5 }} transition={{ duration: 0.2 }}>
                <a href="/services?tab=all" className="hover:text-secondary-foreground transition-colors relative group">
                  Números Virtuais
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
                </a>
              </motion.li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Suporte</h4>
            <ul className="space-y-2 text-sm text-secondary-foreground/70">
              <motion.li whileHover={{ x: 5 }} transition={{ duration: 0.2 }}>
                <a href="/support" className="hover:text-secondary-foreground transition-colors relative group">
                  Central de Ajuda
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
                </a>
              </motion.li>
              <motion.li whileHover={{ x: 5 }} transition={{ duration: 0.2 }}>
                <a href="/faq" className="hover:text-secondary-foreground transition-colors relative group">
                  FAQ
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
                </a>
              </motion.li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Redes Sociais</h4>
            <div className="flex gap-3">
              {[
                { icon: Send, label: "Telegram", href: "https://t.me/chipfacilgrupo" },
                { icon: Instagram, label: "Instagram", href: "https://instagram.com/chipfacilbot" },
              ].map((social) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -5, rotate: 360 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="h-10 w-10 bg-secondary-foreground/10 rounded-lg flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all"
                  aria-label={`Visitar nosso ${social.label}`}
                >
                  <social.icon className="h-5 w-5" />
                </motion.a>
              ))}
            </div>
          </div>
        </div>
        
        <div className="border-t border-secondary-foreground/10 pt-8 text-center text-sm text-secondary-foreground/70">
          <p>© 2025 Chip Fácil Bot. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};
