import { useEffect, useState, useCallback, useRef } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { DataTable } from "@/components/admin/DataTable";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { UserDetailsDialog } from "@/components/admin/UserDetailsDialog";

interface User {
  id: string;
  email: string;
  full_name: string | null;
  balance: number;
  created_at: string;
  unique_id: number | null;
  telegram_id: number | null;
}

export default function UsersManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const fetchUsers = useCallback(async (search?: string, isInitial = false) => {
    try {
      if (isInitial) {
        setInitialLoading(true);
      } else {
        setSearching(true);
      }
      
      let query = supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (search && search.trim()) {
        const searchTerm = search.trim();
        const isNumeric = !isNaN(Number(searchTerm));
        query = query.or(
          `email.ilike.%${searchTerm}%,full_name.ilike.%${searchTerm}%${isNumeric ? `,telegram_id.eq.${searchTerm},unique_id.eq.${searchTerm}` : ''}`
        );
      }

      const { data, error } = await query;

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Erro ao carregar usuários");
    } finally {
      setInitialLoading(false);
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers(undefined, true);
  }, [fetchUsers]);

  const handleSearch = useCallback((query: string) => {
    // Cancel previous debounce
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    // Debounce search by 400ms
    debounceRef.current = setTimeout(() => {
      fetchUsers(query);
    }, 400);
  }, [fetchUsers]);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const columns = [
    {
      key: "unique_id",
      header: "ID",
      render: (user: User) => (
        <Badge variant="outline" className="font-mono">
          #{user.unique_id || "-"}
        </Badge>
      ),
    },
    {
      key: "full_name",
      header: "Nome",
      render: (user: User) => user.full_name || "-",
    },
    {
      key: "email",
      header: "Email",
    },
    {
      key: "telegram_id",
      header: "Telegram ID",
      render: (user: User) => 
        user.telegram_id ? (
          <Badge variant="secondary" className="font-mono">
            {user.telegram_id}
          </Badge>
        ) : (
          <span className="text-muted-foreground">-</span>
        ),
    },
    {
      key: "balance",
      header: "Saldo",
      render: (user: User) => (
        <Badge variant="outline" className="font-mono">
          R$ {Number(user.balance).toFixed(2)}
        </Badge>
      ),
    },
    {
      key: "created_at",
      header: "Cadastro",
      render: (user: User) =>
        format(new Date(user.created_at), "dd/MM/yyyy", { locale: ptBR }),
    },
    {
      key: "actions",
      header: "Ações",
      render: (user: User) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setSelectedUser(user);
            setSheetOpen(true);
          }}
        >
          <Eye className="h-4 w-4 mr-2" />
          Gerenciar
        </Button>
      ),
    },
  ];

  if (initialLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <DataTable
        columns={columns}
        data={users}
        itemsPerPage={50}
        onSearch={handleSearch}
        searchPlaceholder="Buscar por email, nome, ID ou Telegram ID..."
        loading={searching}
      />
      <UserDetailsDialog
        user={selectedUser}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onBalanceUpdated={() => fetchUsers()}
      />
    </AdminLayout>
  );
}
