import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Bot, CheckCircle, ExternalLink, Loader2, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface TelegramBot {
  id: string;
  bot_username: string;
  bot_name: string;
  status: string;
  created_at: string;
  owner_id: string;
  profit_margin: number;
  pending_balance: number;
  total_sales: number;
}

export default function Reseller() {
  const queryClient = useQueryClient();
  const [newBotForm, setNewBotForm] = useState({
    bot_token: "",
    bot_username: "",
    bot_name: "",
    admin_email: "",
  });
  const [createdBot, setCreatedBot] = useState<{ id: string; username: string } | null>(null);

  // Fetch all bots (admin can see all)
  const { data: bots, isLoading: botsLoading } = useQuery({
    queryKey: ["admin-bots"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("telegram_bots")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as TelegramBot[];
    },
  });

  // Create bot mutation
  const createBotMutation = useMutation({
    mutationFn: async (data: { bot_token: string; bot_username: string; bot_name: string; admin_email: string }) => {
      const { data: result, error } = await supabase.functions.invoke("request-reseller-bot", {
        body: data,
      });
      
      // Handle edge function invocation errors
      if (error) {
        console.error("Edge function error:", error);
        throw new Error(error.message || "Erro ao conectar com o servidor");
      }
      
      // Handle errors returned in the response body
      if (result?.error) {
        throw new Error(result.error);
      }
      
      if (!result?.success) {
        throw new Error("Erro desconhecido ao criar bot");
      }
      
      return result;
    },
    onSuccess: (data) => {
      toast.success("Bot criado e configurado com sucesso!");
      setCreatedBot({ id: data.bot.id, username: data.bot.bot_username });
      setNewBotForm({ bot_token: "", bot_username: "", bot_name: "", admin_email: "" });
      queryClient.invalidateQueries({ queryKey: ["admin-bots"] });
    },
    onError: (error: Error) => {
      console.error("Create bot error:", error);
      toast.error(error.message || "Erro ao criar bot");
    },
  });

  // Delete bot mutation
  const deleteBotMutation = useMutation({
    mutationFn: async (botId: string) => {
      const { data, error } = await supabase.functions.invoke("admin-manage-reseller", {
        body: { action: "delete", bot_id: botId },
      });
      
      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      
      return data;
    },
    onSuccess: () => {
      toast.success("Bot excluído com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["admin-bots"] });
    },
    onError: (error: Error) => {
      console.error("Delete bot error:", error);
      toast.error("Erro ao excluir bot: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBotForm.bot_token || !newBotForm.bot_username || !newBotForm.bot_name || !newBotForm.admin_email) {
      toast.error("Preencha todos os campos");
      return;
    }
    createBotMutation.mutate(newBotForm);
  };

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <Bot className="h-7 w-7" />
        Criar Bot de Revenda
      </h1>

      {createdBot && (
        <Card className="border-emerald-500/50 bg-emerald-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-6 w-6 text-emerald-500" />
              <div className="flex-1">
                <p className="font-medium">Bot @{createdBot.username} criado com sucesso!</p>
                <p className="text-sm text-muted-foreground">
                  O administrador designado agora pode acessar o painel de gerenciamento.
                </p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to={`/bot/${createdBot.id}/admin`}>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Ver Painel
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Novo Bot</CardTitle>
          <CardDescription>
            Crie um novo bot de revenda e defina quem será o administrador
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Token do Bot (do @BotFather)</Label>
                <Input
                  placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                  value={newBotForm.bot_token}
                  onChange={(e) => setNewBotForm({ ...newBotForm, bot_token: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Username do Bot (sem @)</Label>
                <Input
                  placeholder="meu_bot"
                  value={newBotForm.bot_username}
                  onChange={(e) => setNewBotForm({ ...newBotForm, bot_username: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Nome do Bot</Label>
                <Input
                  placeholder="Meu Bot de Números"
                  value={newBotForm.bot_name}
                  onChange={(e) => setNewBotForm({ ...newBotForm, bot_name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Email do Administrador do Bot</Label>
                <Input
                  type="email"
                  placeholder="admin@exemplo.com"
                  value={newBotForm.admin_email}
                  onChange={(e) => setNewBotForm({ ...newBotForm, admin_email: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  O usuário com este email terá acesso ao painel de gerenciamento
                </p>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={createBotMutation.isPending}
            >
              {createBotMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Criando Bot...
                </>
              ) : (
                "Criar Bot"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Lista de Bots Criados */}
      <Card>
        <CardHeader>
          <CardTitle>Bots Criados</CardTitle>
          <CardDescription>
            Todos os bots de revenda cadastrados na plataforma
          </CardDescription>
        </CardHeader>
        <CardContent>
          {botsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : !bots?.length ? (
            <p className="text-center text-muted-foreground py-8">
              Nenhum bot cadastrado ainda.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bot</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Margem</TableHead>
                  <TableHead>Vendas</TableHead>
                  <TableHead>Saldo</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bots.map((bot) => (
                  <TableRow key={bot.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">@{bot.bot_username}</p>
                        <p className="text-xs text-muted-foreground">{bot.bot_name}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={bot.status === "approved" ? "default" : "secondary"}>
                        {bot.status === "approved" ? "Ativo" : bot.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{bot.profit_margin}%</TableCell>
                    <TableCell>{bot.total_sales}</TableCell>
                    <TableCell>R$ {(bot.pending_balance || 0).toFixed(2)}</TableCell>
                    <TableCell>
                      {format(new Date(bot.created_at), "dd/MM/yyyy", { locale: ptBR })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/bot/${bot.id}/admin`}>
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-destructive hover:text-destructive"
                              disabled={deleteBotMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Excluir Bot</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tem certeza que deseja excluir o bot @{bot.bot_username}? 
                                Esta ação não pode ser desfeita e todos os dados do bot serão perdidos.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteBotMutation.mutate(bot.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
