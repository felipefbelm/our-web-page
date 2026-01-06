import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Smartphone,
  CreditCard,
  Settings as SettingsIcon,
  BarChart3,
  Wrench,
  ArrowLeft,
  Megaphone,
  UserX,
  Shield,
  Palette,
  Bot,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

interface AdminLayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/admin/dashboard" },
  { icon: Users, label: "Usuários", path: "/admin/users" },
  { icon: Smartphone, label: "Ativações", path: "/admin/activations" },
  { icon: CreditCard, label: "Transações", path: "/admin/transactions" },
  { icon: Wrench, label: "Serviços", path: "/admin/services" },
  { icon: Bot, label: "Revendedores", path: "/admin/resellers" },
  { icon: BarChart3, label: "Relatórios", path: "/admin/reports" },
  { icon: Megaphone, label: "Transmissão", path: "/admin/broadcast" },
  { icon: UserX, label: "Restrições", path: "/admin/restrictions" },
  { icon: Shield, label: "Anti-Spam", path: "/admin/anti-spam" },
  { icon: Palette, label: "Temas", path: "/admin/themes" },
  { icon: SettingsIcon, label: "Configurações", path: "/admin/settings" },
];

export function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-background/95">
      <Header />
      
      <div className="flex-1 container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Painel Administrativo
            </h1>
            <p className="text-muted-foreground mt-1">
              Gerencie todos os aspectos da plataforma
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar ao Dashboard
            </Link>
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="sticky top-24 space-y-2 bg-card/50 backdrop-blur-sm rounded-xl border p-4">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link key={item.path} to={item.path}>
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      className={cn(
                        "w-full justify-start",
                        isActive && "bg-primary text-primary-foreground"
                      )}
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
            </div>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-3"
          >
            {children}
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
