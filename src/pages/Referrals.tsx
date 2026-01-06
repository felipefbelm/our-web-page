import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Gift, Copy, DollarSign, Users, TrendingUp, Share2, CheckCircle2, UserPlus, Wallet } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import confetti from "canvas-confetti";
import { Header } from "@/components/Header";
import CountUp from "react-countup";

export default function Referrals() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const referralLink = `${window.location.origin}/?ref=${profile?.id}`;

  // Fetch referral earnings
  const { data: earnings } = useQuery({
    queryKey: ["referral-earnings", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("referral_earnings")
        .select("*")
        .eq("referrer_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  // Fetch referred users
  const { data: referredUsers } = useQuery({
    queryKey: ["referred-users", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, created_at, balance")
        .eq("referred_by", user?.id);

      if (error) throw error;

      // For each referred user, get their total spent
      const usersWithStats = await Promise.all(
        (data || []).map(async (refUser) => {
          const { data: activations } = await supabase
            .from("activations")
            .select("price, status")
            .eq("user_id", refUser.id)
            .eq("status", "completed");

          const totalSpent = activations?.reduce((sum, a) => sum + Number(a.price), 0) || 0;

          return { ...refUser, totalSpent };
        })
      );

      return usersWithStats;
    },
    enabled: !!user,
  });

  const totalEarned = earnings?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
  const totalReferred = referredUsers?.length || 0;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    
    // Trigger confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      zIndex: 9999,
    });

    toast({
      title: "Link copiado! 🎉",
      description: "Compartilhe com seus amigos e comece a ganhar!",
    });

    setTimeout(() => setCopied(false), 3000);
  };

  const shareWhatsApp = () => {
    const message = encodeURIComponent(
      `🎁 Ganhe números virtuais com desconto!\n\nUse meu link de indicação e ganhe vantagens:\n${referralLink}`
    );
    window.open(`https://wa.me/?text=${message}`, "_blank");
  };

  const shareTelegram = () => {
    const message = encodeURIComponent(
      `🎁 Ganhe números virtuais com desconto! Use meu link: ${referralLink}`
    );
    window.open(`https://t.me/share/url?url=${referralLink}&text=${message}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-background">
      
      <div className="container mx-auto px-4 py-8 pt-28">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 mb-4">
            <Gift className="w-12 h-12 text-primary" />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
              Ganhe R$ Indicando Amigos!
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Ganhe <span className="font-bold text-primary">10% de cada recarga</span> dos seus indicados para sempre!
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-6 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/20 rounded-full">
                  <DollarSign className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Ganho</p>
                  <p className="text-3xl font-bold text-foreground">
                    R$ <CountUp end={totalEarned} decimals={2} decimal="," />
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-6 bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-500/20 rounded-full">
                  <Users className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Indicados</p>
                  <p className="text-3xl font-bold text-foreground">
                    <CountUp end={totalReferred} />
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="p-6 bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-500/20 rounded-full">
                  <TrendingUp className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ganhos Recentes</p>
                  <p className="text-3xl font-bold text-foreground">
                    {earnings?.length || 0}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Referral Link Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-8 mb-12 bg-gradient-to-br from-primary/5 to-background border-primary/20">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Share2 className="w-6 h-6 text-primary" />
              Seu Link de Indicação
            </h2>
            <p className="text-muted-foreground mb-6">
              Compartilhe este link com seus amigos. Quando eles se cadastrarem e fizerem recargas, você ganha 10% automaticamente!
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <Input
                value={referralLink}
                readOnly
                className="flex-1 font-mono text-sm"
              />
              <Button onClick={copyToClipboard} className="gap-2 min-w-[140px]">
                {copied ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copiar Link
                  </>
                )}
              </Button>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button onClick={shareWhatsApp} variant="outline" className="gap-2">
                <Share2 className="w-4 h-4" />
                WhatsApp
              </Button>
              <Button onClick={shareTelegram} variant="outline" className="gap-2">
                <Share2 className="w-4 h-4" />
                Telegram
              </Button>
            </div>
          </Card>
        </motion.div>

        {/* How It Works */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-12"
        >
          <h2 className="text-3xl font-bold mb-8 text-center">Como Funciona?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 text-center">
              <div className="inline-flex p-4 bg-primary/10 rounded-full mb-4">
                <Share2 className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">1. Compartilhe</h3>
              <p className="text-muted-foreground">
                Envie seu link de indicação para amigos e familiares
              </p>
            </Card>

            <Card className="p-6 text-center">
              <div className="inline-flex p-4 bg-blue-500/10 rounded-full mb-4">
                <UserPlus className="w-8 h-8 text-blue-500" />
              </div>
              <h3 className="text-xl font-bold mb-2">2. Eles se Cadastram</h3>
              <p className="text-muted-foreground">
                Quando usam seu link para criar conta no sistema
              </p>
            </Card>

            <Card className="p-6 text-center">
              <div className="inline-flex p-4 bg-green-500/10 rounded-full mb-4">
                <Wallet className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-xl font-bold mb-2">3. Você Ganha 10%</h3>
              <p className="text-muted-foreground">
                De cada recarga que eles fizerem, para sempre!
              </p>
            </Card>
          </div>

          <Card className="p-6 mt-6 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <p className="text-center text-lg">
              <span className="font-bold">Exemplo:</span> Se seu amigo recarregar R$ 100, você ganha{" "}
              <span className="text-primary font-bold text-xl">R$ 10</span> automaticamente!
            </p>
          </Card>
        </motion.div>

        {/* Referred Users */}
        {referredUsers && referredUsers.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mb-12"
          >
            <h2 className="text-3xl font-bold mb-8">Seus Indicados</h2>
            
            <div className="grid gap-4">
              {referredUsers.map((refUser, index) => (
                <motion.div
                  key={refUser.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Card className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <Users className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-semibold">{refUser.full_name || "Usuário"}</p>
                            <p className="text-sm text-muted-foreground">{refUser.email}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-4">
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground">Cadastrado em</p>
                          <p className="font-semibold">
                            {format(new Date(refUser.created_at), "dd/MM/yyyy", { locale: ptBR })}
                          </p>
                        </div>
                        <Separator orientation="vertical" className="hidden md:block h-12" />
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground">Total Gasto</p>
                          <p className="font-bold text-primary">R$ {refUser.totalSpent.toFixed(2)}</p>
                        </div>
                        <Separator orientation="vertical" className="hidden md:block h-12" />
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground">Você Ganhou</p>
                          <p className="font-bold text-green-500">
                            R$ {(refUser.totalSpent * 0.1).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Recent Earnings */}
        {earnings && earnings.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <h2 className="text-3xl font-bold mb-8">Ganhos Recentes</h2>
            
            <Card className="p-6">
              <div className="space-y-4">
                {earnings.slice(0, 10).map((earning, index) => (
                  <div key={earning.id}>
                    {index > 0 && <Separator />}
                    <div className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                          <DollarSign className="w-4 h-4 text-green-500" />
                        </div>
                        <div>
                          <p className="font-semibold">Bônus de Indicação</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(earning.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                          </p>
                        </div>
                      </div>
                      <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20">
                        + R$ {Number(earning.amount).toFixed(2)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
