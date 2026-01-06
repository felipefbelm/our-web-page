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
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Megaphone, Send, CheckCircle2, XCircle, Loader2, Users } from "lucide-react";

interface ResolvedUser {
  id: string;
  unique_id: number;
  full_name: string;
  email: string;
}

export default function BroadcastManagement() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [resolvedUser, setResolvedUser] = useState<ResolvedUser | null>(null);
  const [validationError, setValidationError] = useState<string>("");
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    priority: "normal",
    targetUserId: "",
  });

  // Real-time user ID resolution
  useEffect(() => {
    const resolveUserId = async () => {
      const input = formData.targetUserId.trim();
      
      // Clear state if empty
      if (!input) {
        setResolvedUser(null);
        setValidationError("");
        return;
      }

      setValidating(true);
      setValidationError("");

      try {
        // Check if input is a number (unique_id) or UUID
        const isNumeric = /^\d+$/.test(input);
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const isUuid = uuidRegex.test(input);

        let query = supabase
          .from("profiles")
          .select("id, unique_id, full_name, email");

        if (isNumeric) {
          // Search by unique_id
          query = query.eq("unique_id", parseInt(input));
        } else if (isUuid) {
          // Search by UUID
          query = query.eq("id", input);
        } else {
          setValidationError("Digite um ID numérico ou UUID válido");
          setResolvedUser(null);
          return;
        }

        const { data, error } = await query.maybeSingle();

        if (error) throw error;

        if (data) {
          setResolvedUser(data);
          setValidationError("");
        } else {
          setResolvedUser(null);
          setValidationError("Usuário não encontrado");
        }
      } catch (error: any) {
        console.error("Error resolving user:", error);
        setValidationError("Erro ao buscar usuário");
        setResolvedUser(null);
      } finally {
        setValidating(false);
      }
    };

    // Debounce to avoid too many queries
    const timeoutId = setTimeout(resolveUserId, 500);
    return () => clearTimeout(timeoutId);
  }, [formData.targetUserId]);

  const handleSendBroadcast = async () => {
    if (!formData.title || !formData.message) {
      toast({
        title: "Erro",
        description: "Título e mensagem são obrigatórios",
        variant: "destructive",
      });
      return;
    }

    // Validate user if targetUserId is provided
    if (formData.targetUserId && !resolvedUser) {
      toast({
        title: "Erro",
        description: validationError || "Usuário inválido",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from("admin_broadcasts").insert({
        title: formData.title,
        message: formData.message,
        priority: formData.priority,
        target_user_id: resolvedUser?.id || null,
        admin_id: (await supabase.auth.getUser()).data.user?.id,
      });

      if (error) throw error;

      toast({
        title: "✅ Mensagem Enviada",
        description: resolvedUser
          ? `Mensagem enviada para ${resolvedUser.full_name} (#${resolvedUser.unique_id})`
          : "Mensagem transmitida para todos os usuários",
      });

      // Reset form
      setFormData({
        title: "",
        message: "",
        priority: "normal",
        targetUserId: "",
      });
      setResolvedUser(null);
    } catch (error: any) {
      console.error("Error sending broadcast:", error);
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Megaphone className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Transmissão de Mensagens</h1>
            <p className="text-muted-foreground">
              Envie mensagens em tempo real para usuários
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Nova Transmissão</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título</Label>
              <Input
                id="title"
                placeholder="Ex: Manutenção Programada"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Mensagem</Label>
              <Textarea
                id="message"
                placeholder="Digite sua mensagem aqui..."
                rows={5}
                value={formData.message}
                onChange={(e) =>
                  setFormData({ ...formData, message: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="priority">Prioridade</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value) =>
                    setFormData({ ...formData, priority: value })
                  }
                >
                  <SelectTrigger id="priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">Alta</SelectItem>
                    <SelectItem value="urgent">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="targetUser">
                  ID do Usuário (opcional)
                </Label>
                <div className="relative">
                  <Input
                    id="targetUser"
                    placeholder="ID numérico ou UUID (vazio = todos)"
                    value={formData.targetUserId}
                    onChange={(e) =>
                      setFormData({ ...formData, targetUserId: e.target.value })
                    }
                    className={
                      formData.targetUserId
                        ? resolvedUser
                          ? "border-green-500 pr-10"
                          : validationError
                          ? "border-destructive pr-10"
                          : ""
                        : ""
                    }
                  />
                  {validating && (
                    <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                  {!validating && resolvedUser && (
                    <CheckCircle2 className="absolute right-3 top-3 h-4 w-4 text-green-500" />
                  )}
                  {!validating && validationError && formData.targetUserId && (
                    <XCircle className="absolute right-3 top-3 h-4 w-4 text-destructive" />
                  )}
                </div>
                {validationError && formData.targetUserId && (
                  <p className="text-sm text-destructive">{validationError}</p>
                )}
                {resolvedUser && (
                  <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-md">
                    <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-green-900 dark:text-green-100">
                        {resolvedUser.full_name}
                      </p>
                      <p className="text-xs text-green-700 dark:text-green-300 truncate">
                        {resolvedUser.email} • ID: #{resolvedUser.unique_id}
                      </p>
                    </div>
                    <Badge variant="outline" className="border-green-300 dark:border-green-700 text-green-700 dark:text-green-300">
                      1 usuário
                    </Badge>
                  </div>
                )}
                {!formData.targetUserId && (
                  <div className="flex items-center gap-2 p-3 bg-primary/10 border border-primary/20 rounded-md">
                    <Users className="h-4 w-4 text-primary flex-shrink-0" />
                    <p className="text-sm text-primary font-medium">
                      Transmissão para todos os usuários
                    </p>
                  </div>
                )}
              </div>
            </div>

            <Button
              onClick={handleSendBroadcast}
              disabled={loading}
              className="w-full"
              size="lg"
            >
              <Send className="h-4 w-4 mr-2" />
              {loading ? "Enviando..." : "Enviar Transmissão"}
            </Button>

            <div className="bg-muted p-4 rounded-lg text-sm space-y-2">
              <p className="font-semibold">ℹ️ Como funciona:</p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>A mensagem aparecerá instantaneamente na tela dos usuários</li>
                <li>
                  Deixe o ID do usuário vazio para transmitir para todos
                </li>
                <li>Prioridade urgente exibe ícone de alerta vermelho</li>
                <li>Mensagens são armazenadas no histórico</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
