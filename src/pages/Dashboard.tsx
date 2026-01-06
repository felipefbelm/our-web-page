import { useAuth } from "@/contexts/AuthContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet, Zap, History, TrendingUp, Shield, Bot, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { useRealtimeActivations } from "@/hooks/useRealtimeActivations";
import { useAdminRole } from "@/hooks/useAdminRole";
import { useIsBotAdmin } from "@/hooks/useIsBotAdmin";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { WelcomeTermsModal } from "@/components/WelcomeTermsModal";
import { EmailConfirmationAlert } from "@/components/EmailConfirmationAlert";

const Dashboard = () => {
  const { profile, refreshProfile, emailConfirmed, user } = useAuth();
  const [recentActivations, setRecentActivations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const { isAdmin } = useAdminRole();
  const { managedBots, isBotAdmin } = useIsBotAdmin();
  // Enable realtime notifications
  useRealtimeActivations();

  useEffect(() => {
    const fetchData = async () => {
      // Only show activations from main platform (source_bot_id = null)
      // Reseller bot activations should only appear in the reseller MiniApp
      const { data } = await supabase
        .from("activations")
        .select("*")
        .is("source_bot_id", null)
        .order("created_at", { ascending: false })
        .limit(5);

      setRecentActivations(data || []);
      setLoading(false);
    };

    fetchData();
    
    // Check if user needs to accept terms (only after email is confirmed)
    if (profile && emailConfirmed && profile.accepted_terms === false) {
      setShowTermsModal(true);
    }
  }, [profile, emailConfirmed]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-500";
      case "waiting_sms":
        return "text-yellow-500";
      case "cancelled":
        return "text-red-500";
      default:
        return "text-muted-foreground";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Concluído";
      case "waiting_sms":
        return "Aguardando";
      case "cancelled":
        return "Cancelado";
      case "pending":
        return "Pendente";
      default:
        return status;
    }
  };

  const handleTermsAccepted = () => {
    setShowTermsModal(false);
    refreshProfile();
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 mt-20">
        {/* Email Confirmation Alert */}
        {user && !emailConfirmed && (
          <EmailConfirmationAlert email={user.email || ""} />
        )}
        
        {/* Welcome Terms Modal */}
        {profile && user && (
          <WelcomeTermsModal
            open={showTermsModal}
            userId={user.id}
            onAccept={handleTermsAccepted}
          />
        )}
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div>
            <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
            <p className="text-muted-foreground">
              Bem-vindo de volta, {profile?.full_name || "Usuário"}!
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Saldo</CardTitle>
                <Wallet className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  <AnimatedNumber 
                    value={Number(profile?.balance || 0)} 
                    prefix="R$ " 
                    decimals={2}
                  />
                </div>
                <Link to="/recharge">
                  <Button variant="link" className="p-0 h-auto mt-1">
                    Adicionar saldo
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Ações Rápidas
                </CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <Link to="/services">
                  <Button className="w-full mt-2">Nova Ativação</Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Histórico</CardTitle>
                <History className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <Link to="/history">
                  <Button variant="outline" className="w-full mt-2">
                    Ver Histórico
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{recentActivations.length}</div>
                <p className="text-xs text-muted-foreground">
                  ativações recentes
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Reseller Card - Admin only */}
          {isAdmin && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 }}
            >
              <Card className="border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-emerald-500/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bot className="h-5 w-5 text-emerald-500" />
                    Seja um Revendedor
                  </CardTitle>
                  <CardDescription>
                    Crie seu próprio bot e ganhe comissões em cada venda
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link to="/reseller">
                    <Button className="w-full" variant="outline">
                      <Bot className="mr-2 h-4 w-4" />
                      Área de Revenda
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* My Bots Section - For bot admins */}
          {isBotAdmin && managedBots.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.18 }}
            >
              <Card className="border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-blue-500/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5 text-blue-500" />
                    Meus Bots
                  </CardTitle>
                  <CardDescription>
                    Gerencie seus bots de revenda
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {managedBots.map((bot) => (
                    <Link key={bot.id} to={`/bot/${bot.id}/admin`}>
                      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Bot className="h-5 w-5 text-blue-500" />
                          <div>
                            <p className="font-medium">@{bot.bot_username}</p>
                            <p className="text-xs text-muted-foreground">{bot.bot_name}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">R$ {(bot.pending_balance || 0).toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground">{bot.total_sales} vendas</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {isAdmin && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-primary/50 bg-gradient-to-br from-primary/5 to-primary/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    Painel Administrativo
                  </CardTitle>
                  <CardDescription>
                    Você tem acesso ao painel de administração
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link to="/admin/dashboard">
                    <Button className="w-full" variant="default">
                      <Shield className="mr-2 h-4 w-4" />
                      Acessar Painel Admin
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Ativações Recentes</CardTitle>
              <CardDescription>
                Suas últimas 5 ativações
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">Carregando...</div>
              ) : recentActivations.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    Você ainda não tem ativações
                  </p>
                  <Link to="/services">
                    <Button>Criar primeira ativação</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentActivations.map((activation) => (
                    <Link
                      key={activation.id}
                      to={`/activation/${activation.id}`}
                      className="block"
                    >
                      <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                        <div>
                          <p className="font-medium">{activation.service_name}</p>
                          <p className="text-sm text-muted-foreground">
                            {activation.phone_number || "Aguardando número"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-medium ${getStatusColor(activation.status)}`}>
                            {getStatusText(activation.status)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            R$ {Number(activation.price).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;