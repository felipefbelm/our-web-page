import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  DollarSign, 
  Clock, 
  Users, 
  Wifi, 
  Bell, 
  Loader2,
  CheckCircle,
  XCircle,
  Store,
  Server
} from "lucide-react";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Schema for Financial Settings
const financialSchema = z.object({
  minRecharge: z.number().min(1),
  serviceFee: z.number().min(0),
  pwaDiscount: z.number().min(0).max(50),
});

// Schema for Activation Settings
const activationSchema = z.object({
  defaultExpiration: z.number().min(1).max(60),
  maxSmsAttempts: z.number().min(1).max(10),
  autoCancel: z.boolean(),
});

// Schema for Referral Settings
const referralSchema = z.object({
  bonusPercentage: z.number().min(0).max(100),
  minPayout: z.number().min(0),
  enabled: z.boolean(),
});

// Schema for Reseller Settings
const resellerSchema = z.object({
  resellerDiscount: z.number().min(0).max(50),
  minWithdrawal: z.number().min(1),
  enabled: z.boolean(),
});

// Schema for Notifications Settings
const notificationsSchema = z.object({
  emailEnabled: z.boolean(),
  smsEnabled: z.boolean(),
  webhookEnabled: z.boolean(),
});

// Schema for SMS Provider Settings
const smsProviderSchema = z.object({
  primary_provider: z.enum(['herosms', 'onlinesim']),
  backup_provider: z.enum(['herosms', 'onlinesim']),
  use_backup_on_failure: z.boolean(),
  backup_enabled: z.boolean(),
});

type FinancialSettings = z.infer<typeof financialSchema>;
type ActivationSettings = z.infer<typeof activationSchema>;
type ReferralSettings = z.infer<typeof referralSchema>;
type ResellerSettings = z.infer<typeof resellerSchema>;
type NotificationsSettings = z.infer<typeof notificationsSchema>;
type SmsProviderSettings = z.infer<typeof smsProviderSchema>;

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [testingApi, setTestingApi] = useState(false);
  const [testingOnlineSim, setTestingOnlineSim] = useState(false);
  const [apiStatus, setApiStatus] = useState<{ connected: boolean; message: string } | null>(null);
  const [onlineSimStatus, setOnlineSimStatus] = useState<{ connected: boolean; message: string } | null>(null);

  // Financial form
  const financialForm = useForm<FinancialSettings>({
    resolver: zodResolver(financialSchema),
    defaultValues: {
      minRecharge: 10,
      serviceFee: 0,
      pwaDiscount: 5,
    },
  });

  // Activation form
  const activationForm = useForm<ActivationSettings>({
    resolver: zodResolver(activationSchema),
    defaultValues: {
      defaultExpiration: 20,
      maxSmsAttempts: 3,
      autoCancel: true,
    },
  });

  // Referral form
  const referralForm = useForm<ReferralSettings>({
    resolver: zodResolver(referralSchema),
    defaultValues: {
      bonusPercentage: 10,
      minPayout: 50,
      enabled: true,
    },
  });

  // Reseller form
  const resellerForm = useForm<ResellerSettings>({
    resolver: zodResolver(resellerSchema),
    defaultValues: {
      resellerDiscount: 20,
      minWithdrawal: 10,
      enabled: true,
    },
  });

  // Notifications form
  const notificationsForm = useForm<NotificationsSettings>({
    resolver: zodResolver(notificationsSchema),
    defaultValues: {
      emailEnabled: true,
      smsEnabled: false,
      webhookEnabled: false,
    },
  });

  // SMS Provider form
  const smsProviderForm = useForm<SmsProviderSettings>({
    resolver: zodResolver(smsProviderSchema),
    defaultValues: {
      primary_provider: 'herosms',
      backup_provider: 'onlinesim',
      use_backup_on_failure: true,
      backup_enabled: false,
    },
  });

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const { data, error } = await supabase
        .from("system_settings")
        .select("key, value");

      if (error) throw error;

      data?.forEach((setting) => {
        const value = setting.value as any;
        switch (setting.key) {
          case "financial":
            financialForm.reset(value);
            break;
          case "activation":
            activationForm.reset(value);
            break;
          case "referral":
            referralForm.reset(value);
            break;
          case "reseller":
            resellerForm.reset(value);
            break;
          case "notifications":
            notificationsForm.reset(value);
            break;
          case "sms_provider":
            smsProviderForm.reset(value);
            break;
        }
      });
    } catch (error) {
      console.error("Error loading settings:", error);
      toast.error("Erro ao carregar configurações");
    } finally {
      setLoading(false);
    }
  }

  async function saveSettings(key: string, value: any) {
    setSaving(key);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from("system_settings")
        .update({ 
          value, 
          updated_by: user?.id,
          updated_at: new Date().toISOString()
        })
        .eq("key", key);

      if (error) throw error;

      toast.success("Configurações salvas com sucesso!");
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error("Erro ao salvar configurações");
    } finally {
      setSaving(null);
    }
  }

  async function testApiConnection() {
    setTestingApi(true);
    setApiStatus(null);
    
    try {
      const { data, error } = await supabase.functions.invoke("test-api-connection", {
        body: { provider: 'herosms' }
      });

      if (error) throw error;

      setApiStatus({
        connected: data.connected,
        message: data.message + (data.balance ? ` (Saldo: $${data.balance})` : ''),
      });

      if (data.connected) {
        toast.success("Conexão com HeroSMS bem-sucedida!");
      } else {
        toast.error("Falha na conexão com HeroSMS");
      }
    } catch (error) {
      console.error("Error testing API:", error);
      setApiStatus({
        connected: false,
        message: "Erro ao testar conexão",
      });
      toast.error("Erro ao testar conexão com HeroSMS");
    } finally {
      setTestingApi(false);
    }
  }

  async function testOnlineSimConnection() {
    setTestingOnlineSim(true);
    setOnlineSimStatus(null);
    
    try {
      const { data, error } = await supabase.functions.invoke("test-api-connection", {
        body: { provider: 'onlinesim' }
      });

      if (error) throw error;

      setOnlineSimStatus({
        connected: data.connected,
        message: data.message + (data.balance ? ` (Saldo: $${data.balance})` : ''),
      });

      if (data.connected) {
        toast.success("Conexão com OnlineSim bem-sucedida!");
      } else {
        toast.error("Falha na conexão com OnlineSim");
      }
    } catch (error) {
      console.error("Error testing OnlineSim:", error);
      setOnlineSimStatus({
        connected: false,
        message: "Erro ao testar conexão",
      });
      toast.error("Erro ao testar conexão com OnlineSim");
    } finally {
      setTestingOnlineSim(false);
    }
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Configurações do Sistema</h2>
          <p className="text-muted-foreground">
            Gerencie todas as configurações da plataforma
          </p>
        </div>

        {/* Financial Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Configurações Financeiras
            </CardTitle>
            <CardDescription>
              Configure margens de lucro e taxas de serviço
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={financialForm.handleSubmit((data) =>
                saveSettings("financial", data)
              )}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="minRecharge">Recarga Mínima (R$)</Label>
                  <Input
                    id="minRecharge"
                    type="number"
                    step="0.01"
                    {...financialForm.register("minRecharge", {
                      valueAsNumber: true,
                    })}
                  />
                  {financialForm.formState.errors.minRecharge && (
                    <p className="text-sm text-destructive">
                      {financialForm.formState.errors.minRecharge.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="serviceFee">Taxa de Serviço (R$)</Label>
                  <Input
                    id="serviceFee"
                    type="number"
                    step="0.01"
                    {...financialForm.register("serviceFee", {
                      valueAsNumber: true,
                    })}
                  />
                  {financialForm.formState.errors.serviceFee && (
                    <p className="text-sm text-destructive">
                      {financialForm.formState.errors.serviceFee.message}
                    </p>
                  )}
                </div>
              </div>

              <Separator className="my-6" />
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Desconto para App Instalado</h3>
                  <p className="text-sm text-muted-foreground">
                    Configure um desconto automático para usuários que comprarem através do app instalado (PWA)
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="pwaDiscount">Desconto App Instalado (%)</Label>
                  <Input
                    id="pwaDiscount"
                    type="number"
                    step="0.1"
                    min="0"
                    max="50"
                    {...financialForm.register("pwaDiscount", {
                      valueAsNumber: true,
                    })}
                  />
                  {financialForm.formState.errors.pwaDiscount && (
                    <p className="text-sm text-destructive">
                      {financialForm.formState.errors.pwaDiscount.message}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Este desconto será aplicado automaticamente sobre a margem de lucro para usuários que acessam via app instalado. 
                    Use 0 para desabilitar. Exemplo: com margem de 15% e desconto de 5%, o lucro final será 10%.
                  </p>
                </div>
              </div>

              <Button type="submit" disabled={saving === "financial"}>
                {saving === "financial" && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Salvar Configurações Financeiras
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Activation Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Configurações de Ativação
            </CardTitle>
            <CardDescription>
              Configure tempo de expiração e tentativas de SMS
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={activationForm.handleSubmit((data) =>
                saveSettings("activation", data)
              )}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="defaultExpiration">
                    Tempo de Expiração Padrão (minutos)
                  </Label>
                  <Input
                    id="defaultExpiration"
                    type="number"
                    {...activationForm.register("defaultExpiration", {
                      valueAsNumber: true,
                    })}
                  />
                  {activationForm.formState.errors.defaultExpiration && (
                    <p className="text-sm text-destructive">
                      {activationForm.formState.errors.defaultExpiration.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxSmsAttempts">
                    Máximo de Tentativas de SMS
                  </Label>
                  <Input
                    id="maxSmsAttempts"
                    type="number"
                    {...activationForm.register("maxSmsAttempts", {
                      valueAsNumber: true,
                    })}
                  />
                  {activationForm.formState.errors.maxSmsAttempts && (
                    <p className="text-sm text-destructive">
                      {activationForm.formState.errors.maxSmsAttempts.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="autoCancel"
                  checked={activationForm.watch("autoCancel")}
                  onCheckedChange={(checked) =>
                    activationForm.setValue("autoCancel", checked)
                  }
                />
                <Label htmlFor="autoCancel" className="cursor-pointer">
                  Cancelar automaticamente ativações expiradas
                </Label>
              </div>

              <Button type="submit" disabled={saving === "activation"}>
                {saving === "activation" && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Salvar Configurações de Ativação
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Referral Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Configurações de Indicação
            </CardTitle>
            <CardDescription>
              Configure o programa de indicações e bônus
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={referralForm.handleSubmit((data) =>
                saveSettings("referral", data)
              )}
              className="space-y-4"
            >
              <div className="flex items-center space-x-2 mb-4">
                <Switch
                  id="referralEnabled"
                  checked={referralForm.watch("enabled")}
                  onCheckedChange={(checked) =>
                    referralForm.setValue("enabled", checked)
                  }
                />
                <Label htmlFor="referralEnabled" className="cursor-pointer">
                  Ativar programa de indicações
                </Label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bonusPercentage">
                    Percentual de Bônus (%)
                  </Label>
                  <Input
                    id="bonusPercentage"
                    type="number"
                    step="0.1"
                    disabled={!referralForm.watch("enabled")}
                    {...referralForm.register("bonusPercentage", {
                      valueAsNumber: true,
                    })}
                  />
                  {referralForm.formState.errors.bonusPercentage && (
                    <p className="text-sm text-destructive">
                      {referralForm.formState.errors.bonusPercentage.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="minPayout">Saque Mínimo (R$)</Label>
                  <Input
                    id="minPayout"
                    type="number"
                    step="0.01"
                    disabled={!referralForm.watch("enabled")}
                    {...referralForm.register("minPayout", {
                      valueAsNumber: true,
                    })}
                  />
                  {referralForm.formState.errors.minPayout && (
                    <p className="text-sm text-destructive">
                      {referralForm.formState.errors.minPayout.message}
                    </p>
                  )}
                </div>
              </div>

              <Button type="submit" disabled={saving === "referral"}>
                {saving === "referral" && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Salvar Configurações de Indicação
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Reseller Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="h-5 w-5" />
              Configurações de Revendedores
            </CardTitle>
            <CardDescription>
              Configure desconto e regras para o programa de revendedores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={resellerForm.handleSubmit((data) =>
                saveSettings("reseller", data)
              )}
              className="space-y-4"
            >
              <div className="flex items-center space-x-2 mb-4">
                <Switch
                  id="resellerEnabled"
                  checked={resellerForm.watch("enabled")}
                  onCheckedChange={(checked) =>
                    resellerForm.setValue("enabled", checked)
                  }
                />
                <Label htmlFor="resellerEnabled" className="cursor-pointer">
                  Ativar programa de revendedores
                </Label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="resellerDiscount">
                    Desconto para Revendedores (%)
                  </Label>
                  <Input
                    id="resellerDiscount"
                    type="number"
                    step="0.1"
                    min="0"
                    max="50"
                    disabled={!resellerForm.watch("enabled")}
                    {...resellerForm.register("resellerDiscount", {
                      valueAsNumber: true,
                    })}
                  />
                  {resellerForm.formState.errors.resellerDiscount && (
                    <p className="text-sm text-destructive">
                      {resellerForm.formState.errors.resellerDiscount.message}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Este desconto será aplicado sobre o preço base para revendedores. 
                    Exemplo: com desconto de 20%, um serviço de R$10 custará R$8 para o revendedor.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="minWithdrawal">Saque Mínimo (R$)</Label>
                  <Input
                    id="minWithdrawal"
                    type="number"
                    step="0.01"
                    min="1"
                    disabled={!resellerForm.watch("enabled")}
                    {...resellerForm.register("minWithdrawal", {
                      valueAsNumber: true,
                    })}
                  />
                  {resellerForm.formState.errors.minWithdrawal && (
                    <p className="text-sm text-destructive">
                      {resellerForm.formState.errors.minWithdrawal.message}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Valor mínimo que os revendedores podem solicitar para saque.
                  </p>
                </div>
              </div>

              <Button type="submit" disabled={saving === "reseller"}>
                {saving === "reseller" && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Salvar Configurações de Revendedores
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* SMS Provider Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-5 w-5" />
              Configurações de Provedor SMS
            </CardTitle>
            <CardDescription>
              Configure qual provedor usar para ativações de SMS
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={smsProviderForm.handleSubmit((data) =>
                saveSettings("sms_provider", data)
              )}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="primary_provider">Provedor Principal</Label>
                  <Select
                    value={smsProviderForm.watch("primary_provider")}
                    onValueChange={(value: 'herosms' | 'onlinesim') =>
                      smsProviderForm.setValue("primary_provider", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o provedor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="herosms">HeroSMS</SelectItem>
                      <SelectItem value="onlinesim">OnlineSim</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Provedor usado como primeira opção para todas as ativações
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="backup_provider">Provedor de Backup</Label>
                  <Select
                    value={smsProviderForm.watch("backup_provider")}
                    onValueChange={(value: 'herosms' | 'onlinesim') =>
                      smsProviderForm.setValue("backup_provider", value)
                    }
                    disabled={!smsProviderForm.watch("backup_enabled")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o provedor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="herosms">HeroSMS</SelectItem>
                      <SelectItem value="onlinesim">OnlineSim</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Usado quando o provedor principal falha
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="backup_enabled"
                    checked={smsProviderForm.watch("backup_enabled")}
                    onCheckedChange={(checked) =>
                      smsProviderForm.setValue("backup_enabled", checked)
                    }
                  />
                  <Label htmlFor="backup_enabled" className="cursor-pointer">
                    Habilitar provedor de backup
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="use_backup_on_failure"
                    checked={smsProviderForm.watch("use_backup_on_failure")}
                    onCheckedChange={(checked) =>
                      smsProviderForm.setValue("use_backup_on_failure", checked)
                    }
                    disabled={!smsProviderForm.watch("backup_enabled")}
                  />
                  <Label htmlFor="use_backup_on_failure" className="cursor-pointer">
                    Usar backup automaticamente quando o principal falhar
                  </Label>
                </div>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                <p className="text-sm font-medium">Nota sobre OnlineSim:</p>
                <p className="text-xs text-muted-foreground">
                  Alguns serviços podem não estar disponíveis no OnlineSim. Quando um serviço não estiver
                  disponível, ele será marcado como "indisponível" automaticamente, e o sistema tentará
                  usar o provedor alternativo se configurado.
                </p>
              </div>

              <Button type="submit" disabled={saving === "sms_provider"}>
                {saving === "sms_provider" && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Salvar Configurações de Provedor
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* API Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wifi className="h-5 w-5" />
              Teste de Conexão com APIs
            </CardTitle>
            <CardDescription>
              Teste a conexão com os provedores de SMS
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* HeroSMS */}
            <div className="space-y-3">
              <h4 className="font-medium">HeroSMS</h4>
              <div className="flex items-center gap-4">
                <Button
                  onClick={testApiConnection}
                  disabled={testingApi}
                  variant="outline"
                  size="sm"
                >
                  {testingApi && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Testar HeroSMS
                </Button>

                {apiStatus && (
                  <div className="flex items-center gap-2">
                    {apiStatus.connected ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                    <span className={apiStatus.connected ? "text-green-600" : "text-red-600"}>
                      {apiStatus.message}
                    </span>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Endpoint: hero-sms.com
              </p>
            </div>

            <Separator />

            {/* OnlineSim */}
            <div className="space-y-3">
              <h4 className="font-medium">OnlineSim</h4>
              <div className="flex items-center gap-4">
                <Button
                  onClick={testOnlineSimConnection}
                  disabled={testingOnlineSim}
                  variant="outline"
                  size="sm"
                >
                  {testingOnlineSim && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Testar OnlineSim
                </Button>

                {onlineSimStatus && (
                  <div className="flex items-center gap-2">
                    {onlineSimStatus.connected ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                    <span className={onlineSimStatus.connected ? "text-green-600" : "text-red-600"}>
                      {onlineSimStatus.message}
                    </span>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Endpoint: onlinesim.io/api
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Notifications Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Configurações de Notificações
            </CardTitle>
            <CardDescription>
              Configure os canais de notificação do sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={notificationsForm.handleSubmit((data) =>
                saveSettings("notifications", data)
              )}
              className="space-y-4"
            >
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="emailEnabled"
                    checked={notificationsForm.watch("emailEnabled")}
                    onCheckedChange={(checked) =>
                      notificationsForm.setValue("emailEnabled", checked)
                    }
                  />
                  <Label htmlFor="emailEnabled" className="cursor-pointer">
                    Notificações por Email
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="smsEnabled"
                    checked={notificationsForm.watch("smsEnabled")}
                    onCheckedChange={(checked) =>
                      notificationsForm.setValue("smsEnabled", checked)
                    }
                  />
                  <Label htmlFor="smsEnabled" className="cursor-pointer">
                    Notificações por SMS
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="webhookEnabled"
                    checked={notificationsForm.watch("webhookEnabled")}
                    onCheckedChange={(checked) =>
                      notificationsForm.setValue("webhookEnabled", checked)
                    }
                  />
                  <Label htmlFor="webhookEnabled" className="cursor-pointer">
                    Notificações via Webhook
                  </Label>
                </div>
              </div>

              <Button type="submit" disabled={saving === "notifications"}>
                {saving === "notifications" && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Salvar Configurações de Notificações
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
