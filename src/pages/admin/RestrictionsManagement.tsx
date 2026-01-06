import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Ban, Trash2, UserX } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Restriction {
  id: string;
  user_id: string;
  reason: string;
  restricted_until: string;
  created_at: string;
}

export default function RestrictionsManagement() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [restrictions, setRestrictions] = useState<Restriction[]>([]);
  const [userEmail, setUserEmail] = useState("");
  const [formData, setFormData] = useState({
    userId: "",
    durationType: "minutes",
    duration: "",
    reason: "",
  });

  useEffect(() => {
    fetchRestrictions();
  }, []);

  const fetchRestrictions = async () => {
    const { data, error } = await supabase
      .from("user_restrictions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching restrictions:", error);
      return;
    }

    setRestrictions(data || []);
  };

  const searchUserByEmail = async () => {
    if (!userEmail) {
      toast({
        title: "Erro",
        description: "Digite um email para buscar",
        variant: "destructive",
      });
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("id, email")
      .eq("email", userEmail)
      .single();

    if (error || !data) {
      toast({
        title: "Erro",
        description: "Usuário não encontrado",
        variant: "destructive",
      });
      return;
    }

    setFormData({ ...formData, userId: data.id });
    toast({
      title: "✅ Usuário Encontrado",
      description: `ID: ${data.id}`,
    });
  };

  const handleRestrict = async () => {
    if (!formData.userId || !formData.duration) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive",
      });
      return;
    }

    // Calculate restriction end time
    const now = new Date();
    let restrictedUntil = new Date(now);
    const durationNum = parseInt(formData.duration);

    switch (formData.durationType) {
      case "minutes":
        restrictedUntil.setMinutes(now.getMinutes() + durationNum);
        break;
      case "hours":
        restrictedUntil.setHours(now.getHours() + durationNum);
        break;
      case "days":
        restrictedUntil.setDate(now.getDate() + durationNum);
        break;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from("user_restrictions").insert({
        user_id: formData.userId,
        restriction_type: "service_purchase",
        reason: formData.reason || "Restrição administrativa",
        restricted_until: restrictedUntil.toISOString(),
        restricted_by: (await supabase.auth.getUser()).data.user?.id,
      });

      if (error) throw error;

      toast({
        title: "✅ Restrição Aplicada",
        description: `Usuário restrito até ${format(restrictedUntil, "dd/MM/yyyy HH:mm", { locale: ptBR })}`,
      });

      // Reset form
      setFormData({
        userId: "",
        durationType: "minutes",
        duration: "",
        reason: "",
      });
      setUserEmail("");
      fetchRestrictions();
    } catch (error: any) {
      console.error("Error creating restriction:", error);
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveRestriction = async (id: string) => {
    const { error } = await supabase
      .from("user_restrictions")
      .delete()
      .eq("id", id);

    if (error) {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "✅ Restrição Removida",
    });
    fetchRestrictions();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <UserX className="h-8 w-8 text-destructive" />
          <div>
            <h1 className="text-3xl font-bold">Restrições de Usuários</h1>
            <p className="text-muted-foreground">
              Bloqueie temporariamente usuários de comprar serviços
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Aplicar Nova Restrição</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <Label htmlFor="userEmail">Email do Usuário</Label>
                <div className="flex gap-2">
                  <Input
                    id="userEmail"
                    placeholder="usuario@exemplo.com"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                  />
                  <Button onClick={searchUserByEmail} variant="outline">
                    Buscar
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duração</Label>
                <Input
                  id="duration"
                  type="number"
                  placeholder="Ex: 30"
                  value={formData.duration}
                  onChange={(e) =>
                    setFormData({ ...formData, duration: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="durationType">Unidade</Label>
                <Select
                  value={formData.durationType}
                  onValueChange={(value) =>
                    setFormData({ ...formData, durationType: value })
                  }
                >
                  <SelectTrigger id="durationType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="minutes">Minutos</SelectItem>
                    <SelectItem value="hours">Horas</SelectItem>
                    <SelectItem value="days">Dias</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 col-span-2">
                <Label htmlFor="reason">Motivo (opcional)</Label>
                <Textarea
                  id="reason"
                  placeholder="Descreva o motivo da restrição..."
                  value={formData.reason}
                  onChange={(e) =>
                    setFormData({ ...formData, reason: e.target.value })
                  }
                />
              </div>
            </div>

            <Button
              onClick={handleRestrict}
              disabled={loading || !formData.userId}
              className="w-full"
              size="lg"
            >
              <Ban className="h-4 w-4 mr-2" />
              {loading ? "Aplicando..." : "Aplicar Restrição"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Restrições Ativas</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User ID</TableHead>
                  <TableHead>Motivo</TableHead>
                  <TableHead>Restrito Até</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {restrictions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      Nenhuma restrição ativa
                    </TableCell>
                  </TableRow>
                ) : (
                  restrictions.map((restriction) => {
                    const isActive = new Date(restriction.restricted_until) > new Date();
                    return (
                      <TableRow key={restriction.id}>
                        <TableCell className="font-mono text-xs">
                          {restriction.user_id.substring(0, 8)}...
                        </TableCell>
                        <TableCell>{restriction.reason}</TableCell>
                        <TableCell>
                          {format(new Date(restriction.restricted_until), "dd/MM/yyyy HH:mm", {
                            locale: ptBR,
                          })}
                        </TableCell>
                        <TableCell>
                          {isActive ? (
                            <Badge variant="destructive">Ativa</Badge>
                          ) : (
                            <Badge variant="secondary">Expirada</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveRestriction(restriction.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
