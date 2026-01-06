import { useEffect, useState, useMemo } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { RefreshCw, DollarSign, Users, ShoppingCart, Target, TrendingUp, Percent, Store } from "lucide-react";
import { format, subDays, differenceInDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { DateRange } from "react-day-picker";

import { ReportKPICard } from "@/components/admin/reports/ReportKPICard";
import { ReportDateFilter, PeriodType, getDateRangeFromPeriod } from "@/components/admin/reports/ReportDateFilter";
import { ReportExportButton } from "@/components/admin/reports/ReportExportButton";
import {
  RevenueAreaChart,
  NewUsersBarChart,
  ActivationsAreaChart,
  TopServicesBarChart,
  StatusDonutChart,
  OriginDonutChart,
} from "@/components/admin/reports/ReportCharts";
import {
  DailyBreakdownTable,
  TopUsersTable,
  ServiceMetricsTable,
  ResellersTable,
} from "@/components/admin/reports/ReportTables";

interface ReportData {
  // KPIs
  revenue: number;
  revenueChange: number;
  refunds: number;
  refundsChange: number;
  netProfit: number;
  netProfitChange: number;
  avgTicket: number;
  avgTicketChange: number;
  totalUsers: number;
  usersChange: number;
  newUsers: number;
  newUsersChange: number;
  activeUsers: number;
  activeUsersChange: number;
  conversionRate: number;
  conversionChange: number;
  totalActivations: number;
  activationsChange: number;
  completedActivations: number;
  cancelledActivations: number;
  successRate: number;
  successRateChange: number;
  // Resellers
  totalBots: number;
  resellerRevenue: number;
  resellerCustomers: number;
  // Chart data
  revenueData: any[];
  usersData: any[];
  activationsData: any[];
  servicesData: any[];
  servicesRevenueData: any[];
  statusData: any[];
  originData: any[];
  dailyBreakdown: any[];
  topUsers: any[];
  serviceMetrics: any[];
  resellersData: any[];
  // Sparklines
  revenueSparkline: any[];
  usersSparkline: any[];
  activationsSparkline: any[];
}

const initialData: ReportData = {
  revenue: 0,
  revenueChange: 0,
  refunds: 0,
  refundsChange: 0,
  netProfit: 0,
  netProfitChange: 0,
  avgTicket: 0,
  avgTicketChange: 0,
  totalUsers: 0,
  usersChange: 0,
  newUsers: 0,
  newUsersChange: 0,
  activeUsers: 0,
  activeUsersChange: 0,
  conversionRate: 0,
  conversionChange: 0,
  totalActivations: 0,
  activationsChange: 0,
  completedActivations: 0,
  cancelledActivations: 0,
  successRate: 0,
  successRateChange: 0,
  totalBots: 0,
  resellerRevenue: 0,
  resellerCustomers: 0,
  revenueData: [],
  usersData: [],
  activationsData: [],
  servicesData: [],
  servicesRevenueData: [],
  statusData: [],
  originData: [],
  dailyBreakdown: [],
  topUsers: [],
  serviceMetrics: [],
  resellersData: [],
  revenueSparkline: [],
  usersSparkline: [],
  activationsSparkline: [],
};

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<PeriodType>("30");
  const [customRange, setCustomRange] = useState<DateRange | undefined>();
  const [data, setData] = useState<ReportData>(initialData);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    fetchData();
  }, [period, customRange]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { startDate, endDate } = getDateRangeFromPeriod(period, customRange);
      const daysDiff = differenceInDays(endDate, startDate);
      
      // Previous period for comparison
      const prevEndDate = subDays(startDate, 1);
      const prevStartDate = subDays(prevEndDate, daysDiff);

      // Fetch all data in parallel
      const [
        transactionsResult,
        prevTransactionsResult,
        activationsResult,
        prevActivationsResult,
        profilesResult,
        prevProfilesResult,
        botsResult,
        botSalesResult,
      ] = await Promise.all([
        supabase
          .from("transactions")
          .select("*")
          .gte("created_at", startDate.toISOString())
          .lte("created_at", endDate.toISOString()),
        supabase
          .from("transactions")
          .select("amount, type, status")
          .gte("created_at", prevStartDate.toISOString())
          .lte("created_at", prevEndDate.toISOString()),
        supabase
          .from("activations")
          .select("*, profiles!activations_user_id_fkey(full_name, email)")
          .gte("created_at", startDate.toISOString())
          .lte("created_at", endDate.toISOString()),
        supabase
          .from("activations")
          .select("id, status")
          .gte("created_at", prevStartDate.toISOString())
          .lte("created_at", prevEndDate.toISOString()),
        supabase
          .from("profiles")
          .select("id, full_name, email, created_at, balance, source_bot_id"),
        supabase
          .from("profiles")
          .select("id, created_at")
          .gte("created_at", prevStartDate.toISOString())
          .lte("created_at", prevEndDate.toISOString()),
        supabase
          .from("telegram_bots")
          .select("*")
          .eq("status", "approved"),
        supabase
          .from("bot_sales")
          .select("*, telegram_bots!bot_sales_bot_id_fkey(bot_name, bot_username)")
          .gte("created_at", startDate.toISOString())
          .lte("created_at", endDate.toISOString()),
      ]);

      const transactions = transactionsResult.data || [];
      const prevTransactions = prevTransactionsResult.data || [];
      const activations = activationsResult.data || [];
      const prevActivations = prevActivationsResult.data || [];
      const profiles = profilesResult.data || [];
      const prevProfiles = prevProfilesResult.data || [];
      const bots = botsResult.data || [];
      const botSales = botSalesResult.data || [];

      // Calculate financial metrics
      const recharges = transactions.filter((t) => t.type === "recharge" && t.status === "completed");
      const refunds = transactions.filter((t) => t.type === "refund" && t.status === "completed");
      const prevRecharges = prevTransactions.filter((t: any) => t.type === "recharge" && t.status === "completed");
      const prevRefunds = prevTransactions.filter((t: any) => t.type === "refund" && t.status === "completed");

      const totalRevenue = recharges.reduce((sum, t) => sum + Number(t.amount), 0);
      const totalRefunds = refunds.reduce((sum, t) => sum + Number(t.amount), 0);
      const netProfit = totalRevenue - totalRefunds;
      const prevRevenue = prevRecharges.reduce((sum: number, t: any) => sum + Number(t.amount), 0);
      const prevRefundsTotal = prevRefunds.reduce((sum: number, t: any) => sum + Number(t.amount), 0);
      const prevNetProfit = prevRevenue - prevRefundsTotal;

      // User metrics
      const newUsersInPeriod = profiles.filter(
        (p) => new Date(p.created_at!) >= startDate && new Date(p.created_at!) <= endDate
      );
      const prevNewUsers = prevProfiles.length;
      const activeUserIds = new Set(activations.map((a) => a.user_id));
      const prevActiveUserIds = new Set(prevActivations.map((a: any) => a.user_id));

      // Activation metrics
      const totalActivations = activations.length;
      const completedActivations = activations.filter((a) => a.status === "completed").length;
      const cancelledActivations = activations.filter((a) => a.status === "cancelled").length;
      const prevTotalActivations = prevActivations.length;
      const prevCompletedActivations = prevActivations.filter((a: any) => a.status === "completed").length;

      const successRate = totalActivations > 0 ? (completedActivations / totalActivations) * 100 : 0;
      const prevSuccessRate = prevTotalActivations > 0 ? (prevCompletedActivations / prevTotalActivations) * 100 : 0;
      const avgTicket = totalActivations > 0 ? totalRevenue / totalActivations : 0;
      const prevAvgTicket = prevTotalActivations > 0 ? prevRevenue / prevTotalActivations : 0;
      const conversionRate = profiles.length > 0 ? (activeUserIds.size / profiles.length) * 100 : 0;
      const prevConversionRate = prevProfiles.length > 0 ? (prevActiveUserIds.size / prevProfiles.length) * 100 : 0;

      // Calculate changes
      const calcChange = (current: number, previous: number) =>
        previous > 0 ? ((current - previous) / previous) * 100 : current > 0 ? 100 : 0;

      // Revenue over time
      const revenueByDay: Record<string, { receita: number; reembolsos: number }> = {};
      recharges.forEach((t) => {
        const date = format(new Date(t.created_at!), "dd/MM", { locale: ptBR });
        if (!revenueByDay[date]) revenueByDay[date] = { receita: 0, reembolsos: 0 };
        revenueByDay[date].receita += Number(t.amount);
      });
      refunds.forEach((t) => {
        const date = format(new Date(t.created_at!), "dd/MM", { locale: ptBR });
        if (!revenueByDay[date]) revenueByDay[date] = { receita: 0, reembolsos: 0 };
        revenueByDay[date].reembolsos += Number(t.amount);
      });

      // Users over time
      const usersByDay: Record<string, number> = {};
      newUsersInPeriod.forEach((p) => {
        const date = format(new Date(p.created_at!), "dd/MM", { locale: ptBR });
        usersByDay[date] = (usersByDay[date] || 0) + 1;
      });

      // Activations over time
      const activationsByDay: Record<string, { total: number; completadas: number; canceladas: number }> = {};
      activations.forEach((a) => {
        const date = format(new Date(a.created_at!), "dd/MM", { locale: ptBR });
        if (!activationsByDay[date]) activationsByDay[date] = { total: 0, completadas: 0, canceladas: 0 };
        activationsByDay[date].total++;
        if (a.status === "completed") activationsByDay[date].completadas++;
        if (a.status === "cancelled") activationsByDay[date].canceladas++;
      });

      // Top services
      const serviceStats: Record<string, { volume: number; receita: number; completed: number }> = {};
      activations.forEach((a) => {
        if (!serviceStats[a.service_name]) {
          serviceStats[a.service_name] = { volume: 0, receita: 0, completed: 0 };
        }
        serviceStats[a.service_name].volume++;
        serviceStats[a.service_name].receita += Number(a.price);
        if (a.status === "completed") serviceStats[a.service_name].completed++;
      });

      const servicesData = Object.entries(serviceStats)
        .map(([name, stats]) => ({ name, ativacoes: stats.volume }))
        .sort((a, b) => b.ativacoes - a.ativacoes)
        .slice(0, 10);

      const servicesRevenueData = Object.entries(serviceStats)
        .map(([name, stats]) => ({ name, receita: stats.receita }))
        .sort((a, b) => b.receita - a.receita)
        .slice(0, 10);

      const serviceMetrics = Object.entries(serviceStats)
        .map(([name, stats]) => ({
          name,
          volume: stats.volume,
          receita: stats.receita,
          taxaSucesso: stats.volume > 0 ? (stats.completed / stats.volume) * 100 : 0,
        }))
        .sort((a, b) => b.volume - a.volume)
        .slice(0, 20);

      // Status distribution
      const statusCount: Record<string, number> = {};
      activations.forEach((a) => {
        statusCount[a.status!] = (statusCount[a.status!] || 0) + 1;
      });
      const statusLabels: Record<string, string> = {
        completed: "Concluídas",
        cancelled: "Canceladas",
        expired: "Expiradas",
        pending: "Pendentes",
        waiting_sms: "Aguardando",
      };
      const statusData = Object.entries(statusCount).map(([status, value]) => ({
        name: statusLabels[status] || status,
        value,
      }));

      // Origin distribution (Site vs Resellers)
      const siteRevenue = recharges
        .filter((t) => !t.source_bot_id)
        .reduce((sum, t) => sum + Number(t.amount), 0);
      const resellerRevenue = recharges
        .filter((t) => t.source_bot_id)
        .reduce((sum, t) => sum + Number(t.amount), 0);

      // Daily breakdown
      const allDates = new Set([
        ...Object.keys(revenueByDay),
        ...Object.keys(usersByDay),
        ...Object.keys(activationsByDay),
      ]);
      const dailyBreakdown = Array.from(allDates)
        .map((date) => ({
          date,
          receita: revenueByDay[date]?.receita || 0,
          reembolsos: revenueByDay[date]?.reembolsos || 0,
          ativacoes: activationsByDay[date]?.total || 0,
          novosUsuarios: usersByDay[date] || 0,
        }))
        .sort((a, b) => {
          const [dayA, monthA] = a.date.split("/").map(Number);
          const [dayB, monthB] = b.date.split("/").map(Number);
          return monthA !== monthB ? monthA - monthB : dayA - dayB;
        });

      // Top users by spending
      const userSpending: Record<string, { name: string; email: string; total: number; ativacoes: number }> = {};
      activations.forEach((a: any) => {
        const profile = a.profiles;
        if (!userSpending[a.user_id]) {
          userSpending[a.user_id] = {
            name: profile?.full_name || "",
            email: profile?.email || "",
            total: 0,
            ativacoes: 0,
          };
        }
        userSpending[a.user_id].total += Number(a.price);
        userSpending[a.user_id].ativacoes++;
      });
      const topUsers = Object.values(userSpending)
        .map((u) => ({
          name: u.name,
          email: u.email,
          totalGasto: u.total,
          ativacoes: u.ativacoes,
        }))
        .sort((a, b) => b.totalGasto - a.totalGasto)
        .slice(0, 10);

      // Resellers data
      const botStats: Record<string, { vendas: number; receita: number; comissao: number }> = {};
      botSales.forEach((sale: any) => {
        const botId = sale.bot_id;
        if (!botStats[botId]) botStats[botId] = { vendas: 0, receita: 0, comissao: 0 };
        botStats[botId].vendas++;
        botStats[botId].receita += Number(sale.price_charged);
        botStats[botId].comissao += Number(sale.bot_profit);
      });

      const resellersData = bots.map((bot) => ({
        botName: bot.bot_name,
        botUsername: bot.bot_username,
        vendas: botStats[bot.id]?.vendas || 0,
        receita: botStats[bot.id]?.receita || 0,
        comissao: botStats[bot.id]?.comissao || 0,
        pendente: Number(bot.pending_balance) || 0,
      })).sort((a, b) => b.receita - a.receita);

      const resellerCustomers = profiles.filter((p) => p.source_bot_id).length;

      // Sparklines
      const revenueSparkline = Object.entries(revenueByDay)
        .slice(-7)
        .map(([_, v]) => ({ value: v.receita }));
      const usersSparkline = Object.entries(usersByDay)
        .slice(-7)
        .map(([_, v]) => ({ value: v }));
      const activationsSparkline = Object.entries(activationsByDay)
        .slice(-7)
        .map(([_, v]) => ({ value: v.total }));

      setData({
        revenue: totalRevenue,
        revenueChange: calcChange(totalRevenue, prevRevenue),
        refunds: totalRefunds,
        refundsChange: calcChange(totalRefunds, prevRefundsTotal),
        netProfit,
        netProfitChange: calcChange(netProfit, prevNetProfit),
        avgTicket,
        avgTicketChange: calcChange(avgTicket, prevAvgTicket),
        totalUsers: profiles.length,
        usersChange: calcChange(newUsersInPeriod.length, prevNewUsers),
        newUsers: newUsersInPeriod.length,
        newUsersChange: calcChange(newUsersInPeriod.length, prevNewUsers),
        activeUsers: activeUserIds.size,
        activeUsersChange: calcChange(activeUserIds.size, prevActiveUserIds.size),
        conversionRate,
        conversionChange: calcChange(conversionRate, prevConversionRate),
        totalActivations,
        activationsChange: calcChange(totalActivations, prevTotalActivations),
        completedActivations,
        cancelledActivations,
        successRate,
        successRateChange: successRate - prevSuccessRate,
        totalBots: bots.length,
        resellerRevenue,
        resellerCustomers,
        revenueData: Object.entries(revenueByDay).map(([date, v]) => ({ date, receita: v.receita, reembolsos: v.reembolsos })),
        usersData: Object.entries(usersByDay).map(([date, v]) => ({ date, usuarios: v })),
        activationsData: Object.entries(activationsByDay).map(([date, v]) => ({ date, ...v })),
        servicesData,
        servicesRevenueData,
        statusData,
        originData: [
          { name: "Site", value: siteRevenue },
          { name: "Revendedores", value: resellerRevenue },
        ],
        dailyBreakdown,
        topUsers,
        serviceMetrics,
        resellersData,
        revenueSparkline,
        usersSparkline,
        activationsSparkline,
      });
    } catch (error) {
      console.error("Error fetching reports data:", error);
      toast.error("Erro ao carregar relatórios");
    } finally {
      setLoading(false);
    }
  };

  const getExportData = () => {
    return {
      headers: ["Data", "Receita", "Reembolsos", "Ativações", "Novos Usuários"],
      rows: data.dailyBreakdown.map((row) => [
        row.date,
        row.receita.toFixed(2),
        row.reembolsos.toFixed(2),
        row.ativacoes,
        row.novosUsuarios,
      ]),
      filename: `relatorio-${format(new Date(), "yyyy-MM-dd")}`,
    };
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Relatórios</h2>
            <p className="text-muted-foreground">
              Visualize métricas e analytics completos da plataforma
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ReportDateFilter
              period={period}
              onPeriodChange={setPeriod}
              customRange={customRange}
              onCustomRangeChange={setCustomRange}
            />
            <Button variant="outline" onClick={fetchData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Atualizar
            </Button>
            <ReportExportButton getData={getExportData} />
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto">
            <TabsTrigger value="overview" className="text-xs sm:text-sm">Visão Geral</TabsTrigger>
            <TabsTrigger value="financial" className="text-xs sm:text-sm">Financeiro</TabsTrigger>
            <TabsTrigger value="users" className="text-xs sm:text-sm">Usuários</TabsTrigger>
            <TabsTrigger value="activations" className="text-xs sm:text-sm">Ativações</TabsTrigger>
            <TabsTrigger value="services" className="text-xs sm:text-sm">Serviços</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <ReportKPICard
                title="Receita Total"
                value={`R$ ${data.revenue.toFixed(2)}`}
                change={data.revenueChange}
                icon={<DollarSign className="h-5 w-5" />}
                sparklineData={data.revenueSparkline}
              />
              <ReportKPICard
                title="Novos Usuários"
                value={data.newUsers}
                change={data.newUsersChange}
                icon={<Users className="h-5 w-5" />}
                sparklineData={data.usersSparkline}
              />
              <ReportKPICard
                title="Total Ativações"
                value={data.totalActivations}
                change={data.activationsChange}
                icon={<ShoppingCart className="h-5 w-5" />}
                sparklineData={data.activationsSparkline}
              />
              <ReportKPICard
                title="Taxa de Sucesso"
                value={`${data.successRate.toFixed(1)}%`}
                change={data.successRateChange}
                icon={<Target className="h-5 w-5" />}
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <RevenueAreaChart data={data.revenueData} showRefunds />
              <NewUsersBarChart data={data.usersData} />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <TopServicesBarChart data={data.servicesData} />
              <OriginDonutChart data={data.originData} />
            </div>

            <DailyBreakdownTable data={data.dailyBreakdown} />
          </TabsContent>

          {/* Financial Tab */}
          <TabsContent value="financial" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <ReportKPICard
                title="Total Recargas"
                value={`R$ ${data.revenue.toFixed(2)}`}
                change={data.revenueChange}
                icon={<DollarSign className="h-5 w-5" />}
                sparklineData={data.revenueSparkline}
              />
              <ReportKPICard
                title="Bots Ativos"
                value={data.totalBots}
                icon={<Store className="h-5 w-5" />}
              />
              <ReportKPICard
                title="Receita Revendedores"
                value={`R$ ${data.resellerRevenue.toFixed(2)}`}
                icon={<DollarSign className="h-5 w-5" />}
              />
              <ReportKPICard
                title="Clientes via Resellers"
                value={data.resellerCustomers}
                icon={<Users className="h-5 w-5" />}
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <RevenueAreaChart data={data.revenueData} />
              <OriginDonutChart data={data.originData} />
            </div>

            <ResellersTable data={data.resellersData} />
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <ReportKPICard
                title="Bots Ativos"
                value={data.totalBots}
                icon={<Store className="h-5 w-5" />}
              />
              <ReportKPICard
                title="Receita Revendedores"
                value={`R$ ${data.resellerRevenue.toFixed(2)}`}
                icon={<DollarSign className="h-5 w-5" />}
              />
              <ReportKPICard
                title="Clientes via Resellers"
                value={data.resellerCustomers}
                icon={<Users className="h-5 w-5" />}
              />
            </div>

            <ResellersTable data={data.resellersData} />
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <ReportKPICard
                title="Total de Usuários"
                value={data.totalUsers}
                icon={<Users className="h-5 w-5" />}
              />
              <ReportKPICard
                title="Novos Usuários"
                value={data.newUsers}
                change={data.newUsersChange}
                icon={<Users className="h-5 w-5" />}
                sparklineData={data.usersSparkline}
              />
              <ReportKPICard
                title="Usuários Ativos"
                value={data.activeUsers}
                change={data.activeUsersChange}
                icon={<Target className="h-5 w-5" />}
              />
              <ReportKPICard
                title="Taxa de Conversão"
                value={`${data.conversionRate.toFixed(1)}%`}
                change={data.conversionChange}
                icon={<Percent className="h-5 w-5" />}
              />
            </div>

            <NewUsersBarChart data={data.usersData} />

            <TopUsersTable data={data.topUsers} />
          </TabsContent>

          {/* Activations Tab */}
          <TabsContent value="activations" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <ReportKPICard
                title="Total Ativações"
                value={data.totalActivations}
                change={data.activationsChange}
                icon={<ShoppingCart className="h-5 w-5" />}
                sparklineData={data.activationsSparkline}
              />
              <ReportKPICard
                title="Concluídas"
                value={data.completedActivations}
                icon={<Target className="h-5 w-5" />}
              />
              <ReportKPICard
                title="Canceladas"
                value={data.cancelledActivations}
                icon={<Target className="h-5 w-5" />}
              />
              <ReportKPICard
                title="Taxa de Sucesso"
                value={`${data.successRate.toFixed(1)}%`}
                change={data.successRateChange}
                icon={<Percent className="h-5 w-5" />}
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <ActivationsAreaChart data={data.activationsData} />
              <StatusDonutChart data={data.statusData} />
            </div>
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services" className="space-y-6">
            <div className="grid gap-4 lg:grid-cols-2">
              <TopServicesBarChart data={data.servicesData} title="Top 10 por Volume" />
              <TopServicesBarChart data={data.servicesRevenueData} dataKey="receita" title="Top 10 por Receita" />
            </div>

            <ServiceMetricsTable data={data.serviceMetrics} />
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
