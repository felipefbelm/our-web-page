import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, Shield, Activity, TrendingUp, RefreshCw, Ban } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function AntiSpamDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    highRiskUsers: 0,
    rateLimitsHit: 0,
    suspiciousPatterns: 0,
    activeRestrictions: 0,
  });
  const [highRiskUsers, setHighRiskUsers] = useState<any[]>([]);
  const [recentActions, setRecentActions] = useState<any[]>([]);
  const [activeRestrictions, setActiveRestrictions] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Atualizar a cada 30s
    return () => clearInterval(interval);
  }, []);

  async function fetchData() {
    try {
      setLoading(true);

      // 1. Buscar usuários com risk score alto
      const { data: riskUsers, error: riskError } = await supabase
        .from('user_risk_scores')
        .select('*, profiles(email, full_name)')
        .gte('risk_score', 60)
        .order('risk_score', { ascending: false })
        .limit(10);

      if (riskError) throw riskError;

      // 2. Buscar ações recentes suspeitas (últimas 24h)
      const { data: actions, error: actionsError } = await supabase
        .from('action_logs')
        .select('*, profiles(email, full_name)')
        .gte('timestamp', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .in('action_type', [
          'activation_rate_limited',
          'activation_blocked_high_risk',
          'activation_suspicious_pattern',
          'recharge_rate_limited',
          'recharge_blocked_high_risk',
          'cancel_rate_limited'
        ])
        .order('timestamp', { ascending: false })
        .limit(20);

      if (actionsError) throw actionsError;

      // 3. Buscar restrições ativas
      const { data: restrictions, error: restrictionsError } = await supabase
        .from('user_restrictions')
        .select('*, profiles(email, full_name)')
        .gte('restricted_until', new Date().toISOString())
        .order('created_at', { ascending: false });

      if (restrictionsError) throw restrictionsError;

      // 4. Calcular estatísticas
      const { count: rateLimitsCount } = await supabase
        .from('action_logs')
        .select('*', { count: 'exact', head: true })
        .gte('timestamp', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .like('action_type', '%rate_limited%');

      const { count: suspiciousCount } = await supabase
        .from('action_logs')
        .select('*', { count: 'exact', head: true })
        .gte('timestamp', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .like('action_type', '%suspicious%');

      setHighRiskUsers(riskUsers || []);
      setRecentActions(actions || []);
      setActiveRestrictions(restrictions || []);
      setStats({
        highRiskUsers: riskUsers?.length || 0,
        rateLimitsHit: rateLimitsCount || 0,
        suspiciousPatterns: suspiciousCount || 0,
        activeRestrictions: restrictions?.length || 0,
      });
    } catch (error) {
      console.error('Error fetching anti-spam data:', error);
      toast.error('Erro ao carregar dados do anti-spam');
    } finally {
      setLoading(false);
    }
  }

  async function removeRestriction(restrictionId: string) {
    try {
      const { error } = await supabase
        .from('user_restrictions')
        .delete()
        .eq('id', restrictionId);

      if (error) throw error;

      toast.success('Restrição removida com sucesso');
      fetchData();
    } catch (error) {
      console.error('Error removing restriction:', error);
      toast.error('Erro ao remover restrição');
    }
  }

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'destructive';
    if (score >= 60) return 'default';
    return 'secondary';
  };

  const getActionTypeLabel = (actionType: string) => {
    const labels: Record<string, string> = {
      'activation_rate_limited': 'Rate Limit - Ativação',
      'activation_blocked_high_risk': 'Bloqueio - Risk Alto',
      'activation_suspicious_pattern': 'Padrão Suspeito',
      'recharge_rate_limited': 'Rate Limit - Recarga',
      'recharge_blocked_high_risk': 'Bloqueio - Recarga',
      'cancel_rate_limited': 'Rate Limit - Cancelamento',
    };
    return labels[actionType] || actionType;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Anti-Spam Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Monitoramento em tempo real de atividades suspeitas
            </p>
          </div>
          <Button onClick={fetchData} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Usuários Alto Risco</CardTitle>
              <AlertCircle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl font-bold">{stats.highRiskUsers}</div>
              )}
              <p className="text-xs text-muted-foreground">Risk score ≥ 60</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rate Limits (24h)</CardTitle>
              <Shield className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl font-bold">{stats.rateLimitsHit}</div>
              )}
              <p className="text-xs text-muted-foreground">Últimas 24 horas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Padrões Suspeitos</CardTitle>
              <Activity className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl font-bold">{stats.suspiciousPatterns}</div>
              )}
              <p className="text-xs text-muted-foreground">Últimas 24 horas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Restrições Ativas</CardTitle>
              <Ban className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl font-bold">{stats.activeRestrictions}</div>
              )}
              <p className="text-xs text-muted-foreground">Usuários restritos</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="risk-users" className="space-y-4">
          <TabsList>
            <TabsTrigger value="risk-users">Usuários de Risco</TabsTrigger>
            <TabsTrigger value="recent-actions">Ações Recentes</TabsTrigger>
            <TabsTrigger value="restrictions">Restrições Ativas</TabsTrigger>
          </TabsList>

          <TabsContent value="risk-users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Usuários com Risk Score Alto</CardTitle>
                <CardDescription>
                  Usuários com pontuação de risco ≥ 60 (máximo 100)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                  </div>
                ) : highRiskUsers.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhum usuário de alto risco no momento
                  </p>
                ) : (
                  <div className="space-y-3">
                    {highRiskUsers.map((user) => (
                      <div
                        key={user.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="font-medium">
                            {user.profiles?.full_name || user.profiles?.email}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {user.profiles?.email}
                          </p>
                          {user.factors && (
                            <div className="flex gap-2 mt-2 flex-wrap">
                              {Object.entries(user.factors).map(([key, value]) => (
                                <Badge key={key} variant="outline" className="text-xs">
                                  {key}: {JSON.stringify(value)}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                        <Badge variant={getRiskColor(user.risk_score)} className="ml-4">
                          Risk: {user.risk_score}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recent-actions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Ações Bloqueadas/Suspeitas (24h)</CardTitle>
                <CardDescription>
                  Histórico de ações bloqueadas pelo sistema anti-spam
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-2">
                    {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                  </div>
                ) : recentActions.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhuma ação suspeita nas últimas 24 horas
                  </p>
                ) : (
                  <div className="space-y-2">
                    {recentActions.map((action) => (
                      <div
                        key={action.id}
                        className="flex items-center justify-between p-3 border rounded-lg text-sm"
                      >
                        <div className="flex-1">
                          <p className="font-medium">
                            {action.profiles?.full_name || action.profiles?.email}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {getActionTypeLabel(action.action_type)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">
                            {new Date(action.timestamp).toLocaleString('pt-BR')}
                          </p>
                          <p className="text-xs">{action.ip_address}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="restrictions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Restrições Ativas</CardTitle>
                <CardDescription>
                  Usuários atualmente restritos pelo sistema
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                  </div>
                ) : activeRestrictions.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhuma restrição ativa no momento
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activeRestrictions.map((restriction) => (
                      <div
                        key={restriction.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="font-medium">
                            {restriction.profiles?.full_name || restriction.profiles?.email}
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {restriction.reason}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Expira em:{' '}
                            {new Date(restriction.restricted_until).toLocaleString('pt-BR')}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeRestriction(restriction.id)}
                        >
                          Remover
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
