import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { DataTable } from "@/components/admin/DataTable";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Eye, Clock, XCircle, Camera } from "lucide-react";
import { ActivationDetailsDialog } from "@/components/admin/ActivationDetailsDialog";
import { ExtendActivationDialog } from "@/components/admin/ExtendActivationDialog";
import { CancelActivationDialog } from "@/components/admin/CancelActivationDialog";
import { MarketingCardDialog } from "@/components/admin/MarketingCardDialog";

interface Activation {
  id: string;
  service_name: string;
  service_code: string;
  phone_number: string | null;
  status: string;
  price: number;
  created_at: string;
  expires_at: string | null;
  completed_at: string | null;
  sms_code: string | null;
  activation_id: string | null;
  profiles: { full_name: string | null; email: string } | null;
}

export default function ActivationsManagement() {
  const [activations, setActivations] = useState<Activation[]>([]);
  const [filteredActivations, setFilteredActivations] = useState<Activation[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedActivation, setSelectedActivation] = useState<Activation | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [extendOpen, setExtendOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [marketingOpen, setMarketingOpen] = useState(false);

  useEffect(() => {
    fetchActivations();

    // Realtime updates
    const channel = supabase
      .channel("activations-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "activations",
        },
        () => {
          fetchActivations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (statusFilter === "all") {
      setFilteredActivations(activations);
    } else {
      setFilteredActivations(activations.filter((a) => a.status === statusFilter));
    }
  }, [statusFilter, activations]);

  const fetchActivations = async () => {
    try {
      const { data, error } = await supabase
        .from("activations")
        .select(`
          id,
          service_name,
          service_code,
          phone_number,
          status,
          price,
          created_at,
          expires_at,
          completed_at,
          sms_code,
          activation_id,
          user_id
        `)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;

      if (!data || data.length === 0) {
        setActivations([]);
        return;
      }

      // Batch fetch profiles
      const userIds = [...new Set(data.map(a => a.user_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", userIds);

      const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

      const activationsWithProfiles = data.map(a => ({
        ...a,
        profiles: profileMap.get(a.user_id) || null,
      }));

      setActivations(activationsWithProfiles);
    } catch (error) {
      console.error("Error fetching activations:", error);
      toast.error("Erro ao carregar ativações");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "pending":
      case "waiting":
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
      case "waiting":
        return "Aguardando";
      case "cancelled":
        return "Cancelado";
      case "expired":
        return "Expirado";
      default:
        return status;
    }
  };

  const canExtendOrCancel = (status: string) => {
    return ["pending", "waiting"].includes(status);
  };

  const columns = [
    {
      key: "service_name",
      header: "Serviço",
    },
    {
      key: "user",
      header: "Usuário",
      render: (activation: Activation) =>
        activation.profiles?.full_name || activation.profiles?.email || "-",
    },
    {
      key: "phone_number",
      header: "Número",
      render: (activation: Activation) => activation.phone_number || "-",
    },
    {
      key: "status",
      header: "Status",
      render: (activation: Activation) => (
        <Badge className={getStatusColor(activation.status)} variant="outline">
          {getStatusText(activation.status)}
        </Badge>
      ),
    },
    {
      key: "sms_code",
      header: "Código SMS",
      render: (activation: Activation) => activation.sms_code || "-",
    },
    {
      key: "price",
      header: "Preço",
      render: (activation: Activation) => (
        <span className="font-mono text-primary">
          R$ {Number(activation.price).toFixed(2)}
        </span>
      ),
    },
    {
      key: "created_at",
      header: "Data",
      render: (activation: Activation) =>
        format(new Date(activation.created_at), "dd/MM/yy HH:mm", { locale: ptBR }),
    },
    {
      key: "actions",
      header: "Ações",
      render: (activation: Activation) => (
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setSelectedActivation(activation);
              setDetailsOpen(true);
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setSelectedActivation(activation);
              setMarketingOpen(true);
            }}
            title="Card de Marketing"
          >
            <Camera className="h-4 w-4 text-emerald-500" />
          </Button>
          {canExtendOrCancel(activation.status) && (
            <>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setSelectedActivation(activation);
                  setExtendOpen(true);
                }}
              >
                <Clock className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setSelectedActivation(activation);
                  setCancelOpen(true);
                }}
              >
                <XCircle className="h-4 w-4 text-destructive" />
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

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
        <div>
          <h2 className="text-2xl font-bold">Gestão de Ativações</h2>
          <p className="text-muted-foreground">
            Visualize e gerencie todas as ativações da plataforma
          </p>
        </div>

        <Tabs value={statusFilter} onValueChange={setStatusFilter}>
          <TabsList>
            <TabsTrigger value="all">Todas</TabsTrigger>
            <TabsTrigger value="pending">Pendentes</TabsTrigger>
            <TabsTrigger value="waiting">Aguardando</TabsTrigger>
            <TabsTrigger value="completed">Concluídas</TabsTrigger>
            <TabsTrigger value="cancelled">Canceladas</TabsTrigger>
            <TabsTrigger value="expired">Expiradas</TabsTrigger>
          </TabsList>
        </Tabs>

        <DataTable
          data={filteredActivations}
          columns={columns}
          searchPlaceholder="Buscar por serviço, usuário ou número..."
        />
      </div>

      <ActivationDetailsDialog
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        activation={selectedActivation}
      />

      <ExtendActivationDialog
        open={extendOpen}
        onOpenChange={setExtendOpen}
        activation={selectedActivation}
        onSuccess={fetchActivations}
      />

      <CancelActivationDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        activation={selectedActivation}
        onSuccess={fetchActivations}
      />

      <MarketingCardDialog
        open={marketingOpen}
        onOpenChange={setMarketingOpen}
        activation={selectedActivation}
      />
    </AdminLayout>
  );
}
