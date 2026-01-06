import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ActivationDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activation: any;
}

export function ActivationDetailsDialog({
  open,
  onOpenChange,
  activation,
}: ActivationDetailsDialogProps) {
  if (!activation) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "cancelled":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      case "expired":
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
      default:
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Concluído";
      case "pending":
        return "Pendente";
      case "cancelled":
        return "Cancelado";
      case "expired":
        return "Expirado";
      default:
        return status;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Detalhes da Ativação</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">ID</p>
              <p className="font-mono text-sm">{activation.id}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge className={getStatusColor(activation.status)} variant="outline">
                {getStatusText(activation.status)}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Serviço</p>
              <p className="font-medium">{activation.service_name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Código do Serviço</p>
              <p className="font-mono text-sm">{activation.service_code}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Usuário</p>
              <p className="font-medium">
                {activation.profiles?.full_name || activation.profiles?.email || "-"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Preço</p>
              <p className="font-mono text-primary font-medium">
                R$ {Number(activation.price).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Número</p>
              <p className="font-mono">{activation.phone_number || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Código SMS</p>
              <p className="font-mono text-lg font-bold text-primary">
                {activation.sms_code || "-"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">ID de Ativação</p>
              <p className="font-mono text-sm">{activation.activation_id || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Criado em</p>
              <p className="text-sm">
                {format(new Date(activation.created_at), "dd/MM/yyyy 'às' HH:mm", {
                  locale: ptBR,
                })}
              </p>
            </div>
          </div>

          {activation.expires_at && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Expira em</p>
                <p className="text-sm">
                  {format(new Date(activation.expires_at), "dd/MM/yyyy 'às' HH:mm", {
                    locale: ptBR,
                  })}
                </p>
              </div>
              {activation.completed_at && (
                <div>
                  <p className="text-sm text-muted-foreground">Concluído em</p>
                  <p className="text-sm">
                    {format(new Date(activation.completed_at), "dd/MM/yyyy 'às' HH:mm", {
                      locale: ptBR,
                    })}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
