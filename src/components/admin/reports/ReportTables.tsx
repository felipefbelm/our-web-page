import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface DailyBreakdownData {
  date: string;
  receita: number;
  reembolsos: number;
  ativacoes: number;
  novosUsuarios: number;
}

interface DailyBreakdownTableProps {
  data: DailyBreakdownData[];
}

export function DailyBreakdownTable({ data }: DailyBreakdownTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Detalhamento Diário</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead className="text-right">Receita</TableHead>
                <TableHead className="text-right">Reembolsos</TableHead>
                <TableHead className="text-right">Ativações</TableHead>
                <TableHead className="text-right">Novos Usuários</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    Nenhum dado disponível
                  </TableCell>
                </TableRow>
              ) : (
                data.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{row.date}</TableCell>
                    <TableCell className="text-right text-emerald-600">
                      R$ {row.receita.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right text-red-500">
                      R$ {row.reembolsos.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">{row.ativacoes}</TableCell>
                    <TableCell className="text-right">{row.novosUsuarios}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

interface TopUserData {
  name: string;
  email: string;
  totalGasto: number;
  ativacoes: number;
}

interface TopUsersTableProps {
  data: TopUserData[];
}

export function TopUsersTable({ data }: TopUsersTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Top 10 Usuários por Gasto</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Usuário</TableHead>
                <TableHead className="text-right">Total Gasto</TableHead>
                <TableHead className="text-right">Ativações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    Nenhum dado disponível
                  </TableCell>
                </TableRow>
              ) : (
                data.map((user, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Badge variant={index < 3 ? "default" : "secondary"}>
                        {index + 1}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{user.name || "—"}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      R$ {user.totalGasto.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">{user.ativacoes}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

interface ServiceMetricData {
  name: string;
  volume: number;
  receita: number;
  taxaSucesso: number;
}

interface ServiceMetricsTableProps {
  data: ServiceMetricData[];
}

export function ServiceMetricsTable({ data }: ServiceMetricsTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Métricas por Serviço</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Serviço</TableHead>
                <TableHead className="text-right">Volume</TableHead>
                <TableHead className="text-right">Receita</TableHead>
                <TableHead className="text-right">Taxa Sucesso</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    Nenhum dado disponível
                  </TableCell>
                </TableRow>
              ) : (
                data.map((service, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{service.name}</TableCell>
                    <TableCell className="text-right">{service.volume}</TableCell>
                    <TableCell className="text-right">R$ {service.receita.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant={service.taxaSucesso >= 50 ? "default" : "destructive"}
                        className={service.taxaSucesso >= 50 ? "bg-emerald-600" : ""}
                      >
                        {service.taxaSucesso.toFixed(1)}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

interface ResellerData {
  botName: string;
  botUsername: string;
  vendas: number;
  receita: number;
  comissao: number;
  pendente: number;
}

interface ResellersTableProps {
  data: ResellerData[];
}

export function ResellersTable({ data }: ResellersTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Performance dos Revendedores</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bot</TableHead>
                <TableHead className="text-right">Vendas</TableHead>
                <TableHead className="text-right">Receita</TableHead>
                <TableHead className="text-right">Comissão</TableHead>
                <TableHead className="text-right">Saldo Pendente</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    Nenhum revendedor encontrado
                  </TableCell>
                </TableRow>
              ) : (
                data.map((bot, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{bot.botName}</p>
                        <p className="text-xs text-muted-foreground">@{bot.botUsername}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{bot.vendas}</TableCell>
                    <TableCell className="text-right">R$ {bot.receita.toFixed(2)}</TableCell>
                    <TableCell className="text-right text-emerald-600">
                      R$ {bot.comissao.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">R$ {bot.pendente.toFixed(2)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
