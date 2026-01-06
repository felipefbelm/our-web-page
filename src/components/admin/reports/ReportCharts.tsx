import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface ChartData {
  [key: string]: string | number;
}

// Cores consistentes para o tema
const CHART_COLORS = {
  primary: "hsl(142, 76%, 36%)", // emerald-600
  secondary: "hsl(217, 91%, 60%)", // blue-500
  success: "hsl(142, 76%, 36%)", // emerald-600
  warning: "hsl(38, 92%, 50%)", // amber-500
  danger: "hsl(0, 84%, 60%)", // red-500
  purple: "hsl(263, 70%, 50%)", // purple-500
  cyan: "hsl(186, 72%, 48%)", // cyan-500
};

const STATUS_COLORS = [CHART_COLORS.success, CHART_COLORS.warning, CHART_COLORS.danger, CHART_COLORS.purple];

interface RevenueChartProps {
  data: ChartData[];
  showRefunds?: boolean;
}

export function RevenueAreaChart({ data, showRefunds = false }: RevenueChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Receita ao Longo do Tempo</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.4} />
                <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
              </linearGradient>
              {showRefunds && (
                <linearGradient id="refundGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.danger} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={CHART_COLORS.danger} stopOpacity={0} />
                </linearGradient>
              )}
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
              formatter={(value: number) => [`R$ ${value.toFixed(2)}`, ""]}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="receita"
              name="Receita"
              stroke={CHART_COLORS.primary}
              strokeWidth={2}
              fill="url(#revenueGradient)"
            />
            {showRefunds && (
              <Area
                type="monotone"
                dataKey="reembolsos"
                name="Reembolsos"
                stroke={CHART_COLORS.danger}
                strokeWidth={2}
                fill="url(#refundGradient)"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface UsersChartProps {
  data: ChartData[];
}

export function NewUsersBarChart({ data }: UsersChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Novos Usuários</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
            />
            <Bar dataKey="usuarios" name="Novos Usuários" fill={CHART_COLORS.secondary} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface ActivationsChartProps {
  data: ChartData[];
}

export function ActivationsAreaChart({ data }: ActivationsChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Ativações ao Longo do Tempo</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="total"
              name="Total"
              stroke={CHART_COLORS.secondary}
              strokeWidth={2}
              fillOpacity={0.1}
              fill={CHART_COLORS.secondary}
            />
            <Area
              type="monotone"
              dataKey="completadas"
              name="Completadas"
              stroke={CHART_COLORS.success}
              strokeWidth={2}
              fillOpacity={0.1}
              fill={CHART_COLORS.success}
            />
            <Area
              type="monotone"
              dataKey="canceladas"
              name="Canceladas"
              stroke={CHART_COLORS.danger}
              strokeWidth={2}
              fillOpacity={0.1}
              fill={CHART_COLORS.danger}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface ServicesChartProps {
  data: ChartData[];
  dataKey?: string;
  title?: string;
}

export function TopServicesBarChart({ data, dataKey = "ativacoes", title = "Serviços Mais Populares" }: ServicesChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis type="number" className="text-xs" />
            <YAxis type="category" dataKey="name" width={120} className="text-xs" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
            />
            <Bar dataKey={dataKey} fill={CHART_COLORS.purple} radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface StatusChartProps {
  data: { name: string; value: number }[];
}

export function StatusDonutChart({ data }: StatusChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Distribuição por Status</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
              formatter={(value: number, name: string) => [
                `${value} (${((value / total) * 100).toFixed(1)}%)`,
                name,
              ]}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface OriginChartProps {
  data: { name: string; value: number }[];
}

export function OriginDonutChart({ data }: OriginChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const ORIGIN_COLORS = [CHART_COLORS.primary, CHART_COLORS.cyan];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Origem das Vendas</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={ORIGIN_COLORS[index % ORIGIN_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
              formatter={(value: number, name: string) => [
                `R$ ${value.toFixed(2)} (${total > 0 ? ((value / total) * 100).toFixed(1) : 0}%)`,
                name,
              ]}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
