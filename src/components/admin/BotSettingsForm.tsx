import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Save, Ban, RefreshCw, Trash2, Palette, MessageSquare, Percent } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface BotSettingsFormProps {
  bot: any;
  onUpdate: () => void;
}

export function BotSettingsForm({ bot, onUpdate }: BotSettingsFormProps) {
  const queryClient = useQueryClient();
  const themeConfig = bot.theme_config || {};
  
  const [profitMargin, setProfitMargin] = useState(bot.profit_margin.toString());
  const [primaryColor, setPrimaryColor] = useState(themeConfig.primary_color || "#10B981");
  const [welcomeMessage, setWelcomeMessage] = useState(themeConfig.welcome_message || "🚀 Números Virtuais Premium 🚀");
  const [botDescription, setBotDescription] = useState(themeConfig.bot_description || "");
  const [logoUrl, setLogoUrl] = useState(themeConfig.logo_url || "");
  const [supportUsername, setSupportUsername] = useState(themeConfig.support_username || "");

  const updateBotMutation = useMutation({
    mutationFn: async (updates: any) => {
      const { error } = await supabase
        .from("telegram_bots")
        .update(updates)
        .eq("id", bot.id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Configurações salvas com sucesso");
      queryClient.invalidateQueries({ queryKey: ["admin-bot-details", bot.id] });
      onUpdate();
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const manageBotMutation = useMutation({
    mutationFn: async ({ action }: { action: string }) => {
      const { data: result, error } = await supabase.functions.invoke("admin-manage-reseller", {
        body: { action, bot_id: bot.id },
      });
      if (error) throw error;
      if (result.error) throw new Error(result.error);
      return result;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["admin-bot-details", bot.id] });
      queryClient.invalidateQueries({ queryKey: ["admin-reseller-bots"] });
      onUpdate();
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleSaveSettings = () => {
    const margin = parseFloat(profitMargin);
    if (isNaN(margin) || margin < 0) {
      toast.error("Margem de lucro inválida");
      return;
    }

    updateBotMutation.mutate({
      profit_margin: margin,
      theme_config: {
        ...themeConfig,
        primary_color: primaryColor,
        welcome_message: welcomeMessage,
        bot_description: botDescription,
        logo_url: logoUrl,
        support_username: supportUsername,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Profit Margin */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Percent className="h-5 w-5" />
            Margem de Lucro
          </CardTitle>
          <CardDescription>
            Percentual adicionado ao preço base para o revendedor
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Input
                type="number"
                value={profitMargin}
                onChange={(e) => setProfitMargin(e.target.value)}
                min="0"
                step="1"
              />
            </div>
            <span className="text-muted-foreground">%</span>
          </div>
        </CardContent>
      </Card>

      {/* Theme Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Tema e Aparência
          </CardTitle>
          <CardDescription>
            Personalize a aparência do bot para os clientes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Cor Principal</Label>
            <div className="flex gap-2">
              <Input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-20 h-10 p-1 cursor-pointer"
              />
              <Input
                type="text"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                placeholder="#10B981"
                className="flex-1"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>URL do Logo</Label>
            <Input
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://exemplo.com/logo.png"
            />
          </div>
        </CardContent>
      </Card>

      {/* Messages */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Mensagens do Bot
          </CardTitle>
          <CardDescription>
            Configure as mensagens exibidas no Telegram e MiniApp
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Mensagem de Boas-vindas (Título)</Label>
            <Input
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
              placeholder="🚀 Números Virtuais Premium 🚀"
            />
          </div>

          <div className="space-y-2">
            <Label>Descrição do Bot</Label>
            <Textarea
              value={botDescription}
              onChange={(e) => setBotDescription(e.target.value)}
              placeholder="Descrição exibida na mensagem de boas-vindas..."
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label>Username de Suporte (Telegram)</Label>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">@</span>
              <Input
                value={supportUsername}
                onChange={(e) => setSupportUsername(e.target.value.replace("@", ""))}
                placeholder="seusuporte"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <Button onClick={handleSaveSettings} disabled={updateBotMutation.isPending} className="w-full">
        <Save className="h-4 w-4 mr-2" />
        Salvar Configurações
      </Button>

      <Separator />

      {/* Danger Zone */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">Zona de Perigo</CardTitle>
          <CardDescription>
            Ações que afetam o funcionamento do bot
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {bot.status === "approved" && bot.is_active && (
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Suspender Bot</p>
                <p className="text-sm text-muted-foreground">
                  O bot será desativado temporariamente
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => manageBotMutation.mutate({ action: "suspend" })}
                disabled={manageBotMutation.isPending}
              >
                <Ban className="h-4 w-4 mr-2" />
                Suspender
              </Button>
            </div>
          )}

          {bot.status === "suspended" && (
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Reativar Bot</p>
                <p className="text-sm text-muted-foreground">
                  O bot voltará a funcionar normalmente
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => manageBotMutation.mutate({ action: "reactivate" })}
                disabled={manageBotMutation.isPending}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Reativar
              </Button>
            </div>
          )}

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-destructive">Excluir Bot</p>
              <p className="text-sm text-muted-foreground">
                Esta ação não pode ser desfeita
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Excluir
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Excluir Bot?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação irá remover permanentemente o bot @{bot.bot_username} e todos os seus dados.
                    Os clientes não perderão seus saldos, mas não poderão mais usar este bot.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => manageBotMutation.mutate({ action: "delete" })}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Excluir
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
