import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { DataTable } from "@/components/admin/DataTable";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RefreshCw, Edit } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { EditServiceDialog } from "@/components/admin/EditServiceDialog";
import { GlobalMarginDialog } from "@/components/admin/GlobalMarginDialog";
import servicesMap from "@/data/services.json";

interface Service {
  id: number;
  service_code: string;
  service_name: string;
  category: string | null;
  price: number;
  available_count: number;
  is_active: boolean;
  last_updated: string | null;
  profit_margin: number | null;
}

export default function ServicesManagement() {
  const [services, setServices] = useState<Service[]>([]);
  const [filteredServices, setFilteredServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("active");
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    let filtered = services;

    if (categoryFilter !== "all") {
      filtered = filtered.filter((s) => s.category === categoryFilter);
    }

    if (statusFilter !== "all") {
      const isActive = statusFilter === "active";
      filtered = filtered.filter((s) => s.is_active === isActive);
    }

    setFilteredServices(filtered);
  }, [categoryFilter, statusFilter, services]);

  const fetchServices = async () => {
    try {
      // Get only service codes that are being sold on the site
      const availableServiceCodes = Object.keys(servicesMap);
      
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .in("service_code", availableServiceCodes)
        .order("service_name", { ascending: true });

      if (error) throw error;
      setServices(data || []);

      // Extract unique categories from services
      if (data) {
        const uniqueCategories = Array.from(
          new Set(data.map((s) => s.category).filter((c): c is string => c !== null))
        ).sort();
        setCategories(uniqueCategories);
      }
    } catch (error) {
      console.error("Error fetching services:", error);
      toast.error("Erro ao carregar serviços");
    } finally {
      setLoading(false);
    }
  };

  const handleSyncServices = async () => {
    setSyncing(true);
    try {
      const { error } = await supabase.functions.invoke("get-services");
      if (error) throw error;

      toast.success("Serviços sincronizados com sucesso");
      fetchServices();
    } catch (error: any) {
      console.error("Error syncing services:", error);
      toast.error(error.message || "Erro ao sincronizar serviços");
    } finally {
      setSyncing(false);
    }
  };

  const handleToggleActive = async (service: Service) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const { error } = await supabase.functions.invoke("admin-update-service", {
        body: {
          service_code: service.service_code,
          updates: {
            is_active: !service.is_active,
          },
        },
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
        },
      });

      if (error) throw error;

      toast.success(
        service.is_active ? "Serviço desativado" : "Serviço ativado"
      );
      fetchServices();
    } catch (error: any) {
      console.error("Error toggling service:", error);
      toast.error(error.message || "Erro ao atualizar serviço");
    }
  };

  const columns = [
    {
      key: "service_code",
      header: "Código",
      render: (service: Service) => (
        <span className="font-mono text-sm">{service.service_code}</span>
      ),
    },
    {
      key: "service_name",
      header: "Nome",
    },
    {
      key: "category",
      header: "Categoria",
      render: (service: Service) => service.category || "-",
    },
    {
      key: "price",
      header: "Preço",
      render: (service: Service) => (
        <div>
          <span className="font-mono text-primary font-medium">
            R$ {Number(service.price).toFixed(2)}
          </span>
          {service.profit_margin !== null && service.profit_margin > 0 && (
            <span className="text-xs text-muted-foreground ml-2">
              (+{service.profit_margin}%)
            </span>
          )}
        </div>
      ),
    },
    {
      key: "available_count",
      header: "Disponíveis",
      render: (service: Service) => (
        <Badge variant="outline" className="font-mono">
          {service.available_count}
        </Badge>
      ),
    },
    {
      key: "last_updated",
      header: "Última Atualização",
      render: (service: Service) =>
        service.last_updated
          ? format(new Date(service.last_updated), "dd/MM/yy HH:mm", { locale: ptBR })
          : "-",
    },
    {
      key: "is_active",
      header: "Status",
      render: (service: Service) => (
        <div className="flex items-center gap-2">
          <Switch
            checked={service.is_active}
            onCheckedChange={() => handleToggleActive(service)}
          />
          <Badge
            className={
              service.is_active
                ? "bg-green-500/10 text-green-500 border-green-500/20"
                : "bg-red-500/10 text-red-500 border-red-500/20"
            }
            variant="outline"
          >
            {service.is_active ? "Ativo" : "Inativo"}
          </Badge>
        </div>
      ),
    },
    {
      key: "actions",
      header: "Ações",
      render: (service: Service) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setSelectedService(service);
            setEditOpen(true);
          }}
        >
          <Edit className="h-4 w-4" />
        </Button>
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
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Gestão de Serviços</h2>
            <p className="text-muted-foreground">
              Gerencie todos os serviços disponíveis na plataforma
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Mostrando {filteredServices.length} de {services.length} serviços
            </p>
          </div>
          <div className="flex gap-2">
            <GlobalMarginDialog />
            <Button onClick={handleSyncServices} disabled={syncing}>
              <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? "animate-spin" : ""}`} />
              Sincronizar Serviços
            </Button>
          </div>
        </div>

        <div className="flex gap-4">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas Categorias</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="active">Ativos</SelectItem>
              <SelectItem value="inactive">Inativos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DataTable
          data={filteredServices}
          columns={columns}
          searchPlaceholder="Buscar por nome ou código..."
        />
      </div>

      <EditServiceDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        service={selectedService}
        onSuccess={fetchServices}
      />
    </AdminLayout>
  );
}
