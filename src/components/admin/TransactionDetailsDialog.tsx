import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface TransactionDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: any;
}

export function TransactionDetailsDialog({
  open,
  onOpenChange,
  transaction,
}: TransactionDetailsDialogProps) {
  if (!transaction) return null;

  const getTypeColor = (type: string) => {
    switch (type) {
      case "recharge":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "activation":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "refund":
        return "bg-purple-500/10 text-purple-500 border-purple-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case "recharge":
        return "Recarga";
      case "activation":
        return "Ativação";
      case "refund":
        return "Reembolso";
      default:
        return type;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "failed":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Concluído";
      case "pending":
        return "Pendente";
      case "failed":
        return "Falhado";
      default:
        return status;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Detalhes da Transação</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">ID</p>
              <p className="font-mono text-sm">{transaction.id}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge className={getStatusColor(transaction.status)} variant="outline">
                {getStatusText(transaction.status)}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Tipo</p>
              <Badge className={getTypeColor(transaction.type)} variant="outline">
                {getTypeText(transaction.type)}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Valor</p>
              <p className="font-mono text-primary font-medium text-lg">
                R$ {Number(transaction.amount).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Usuário</p>
              <p className="font-medium">
                {transaction.profiles?.full_name || transaction.profiles?.email || "-"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Método de Pagamento</p>
              <p className="text-sm">{transaction.payment_method || "-"}</p>
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Origem da Venda</p>
            {transaction.source_bot_id && transaction.bot_info ? (
              <div className="flex items-center gap-2">
                <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20" variant="outline">
                  Bot Revendedor
                </Badge>
                <span className="text-sm font-medium">
                  {transaction.bot_info.bot_name} (@{transaction.bot_info.bot_username})
                </span>
              </div>
            ) : (
              <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20" variant="outline">
                Site Principal
              </Badge>
            )}
          </div>

          {transaction.payment_id && (
            <div>
              <p className="text-sm text-muted-foreground">ID do Pagamento</p>
              <p className="font-mono text-sm">{transaction.payment_id}</p>
            </div>
          )}

          {transaction.description && (
            <div>
              <p className="text-sm text-muted-foreground">Descrição</p>
              <p className="text-sm">{transaction.description}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Criado em</p>
              <p className="text-sm">
                {format(new Date(transaction.created_at), "dd/MM/yyyy 'às' HH:mm", {
                  locale: ptBR,
                })}
              </p>
            </div>
            {transaction.completed_at && (
              <div>
                <p className="text-sm text-muted-foreground">Concluído em</p>
                <p className="text-sm">
                  {format(new Date(transaction.completed_at), "dd/MM/yyyy 'às' HH:mm", {
                    locale: ptBR,
                  })}
                </p>
              </div>
            )}
          </div>

          {transaction.type === 'activation' && transaction.metadata && (
            <div className="border-t pt-4">
              <p className="text-sm font-semibold mb-3 text-foreground">Detalhes Financeiros da Ativação</p>
              <div className="space-y-3 bg-muted/50 p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Custo na API (USD)</p>
                    <p className="font-mono text-sm font-medium">
                      $ {transaction.metadata.api_cost_usd ? Number(transaction.metadata.api_cost_usd).toFixed(2) : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Taxa de Câmbio</p>
                    <p className="font-mono text-sm font-medium">
                      {transaction.metadata.exchange_rate ? Number(transaction.metadata.exchange_rate).toFixed(4) : '-'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Custo Convertido (BRL)</p>
                    <p className="font-mono text-sm font-medium text-red-500">
                      R$ {transaction.metadata.api_cost_brl ? Number(transaction.metadata.api_cost_brl).toFixed(2) : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Vendido ao Cliente (BRL)</p>
                    <p className="font-mono text-sm font-medium text-green-500">
                      R$ {transaction.metadata.customer_price_brl ? Number(transaction.metadata.customer_price_brl).toFixed(2) : '-'}
                    </p>
                  </div>
                </div>

                <div className="border-t pt-3 mt-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Lucro/Prejuízo (BRL)</p>
                      <p className={`font-mono text-base font-bold ${
                        transaction.metadata.profit_loss_brl >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.metadata.profit_loss_brl >= 0 ? '+' : ''}
                        R$ {transaction.metadata.profit_loss_brl ? Number(transaction.metadata.profit_loss_brl).toFixed(2) : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Margem de Lucro</p>
                      <p className={`font-mono text-base font-bold ${
                        transaction.metadata.profit_margin_percent >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.metadata.profit_margin_percent >= 0 ? '+' : ''}
                        {transaction.metadata.profit_margin_percent ? Number(transaction.metadata.profit_margin_percent).toFixed(2) : '-'}%
                      </p>
                    </div>
                  </div>
                </div>

                {transaction.metadata.service_code && (
                  <div className="border-t pt-3 mt-3">
                    <p className="text-xs text-muted-foreground mb-2">Informações do Serviço</p>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-muted-foreground">Código:</span>
                        <span className="ml-1 font-mono">{transaction.metadata.service_code}</span>
                      </div>
                      {transaction.metadata.country && (
                        <div>
                          <span className="text-muted-foreground">País:</span>
                          <span className="ml-1">{transaction.metadata.country}</span>
                        </div>
                      )}
                      {transaction.metadata.operator && (
                        <div>
                          <span className="text-muted-foreground">Operadora:</span>
                          <span className="ml-1">{transaction.metadata.operator}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {transaction.metadata && transaction.type !== 'activation' && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">Metadata</p>
              <pre className="bg-muted p-3 rounded-md text-xs overflow-auto max-h-40">
                {JSON.stringify(transaction.metadata, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
