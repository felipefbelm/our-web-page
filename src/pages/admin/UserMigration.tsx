import { useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { useUserMigration } from "@/hooks/useUserMigration";
import { Download, Upload, Loader2, CheckCircle2, AlertCircle, Info, Users } from "lucide-react";
import Papa from "papaparse";

interface ParsedUser {
  telegram_id: number;
  email: string | null;
  status: 'valid' | 'invalid';
  reason?: string;
}

export default function UserMigration() {
  const [parsedUsers, setParsedUsers] = useState<ParsedUser[]>([]);
  const [validUsers, setValidUsers] = useState<ParsedUser[]>([]);
  const [invalidUsers, setInvalidUsers] = useState<ParsedUser[]>([]);
  const { migrateUsers, isProcessing, progress, stats } = useUserMigration();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed: ParsedUser[] = results.data.map((row: any) => {
          // Support multiple column names: user_id, telegram_id, or id
          const telegram_id = parseInt(row.user_id || row.telegram_id || row.id);
          const email = row.email && row.email.trim() !== '' ? row.email.trim() : null;

          // Validate
          if (isNaN(telegram_id) || telegram_id <= 0) {
            return {
              telegram_id: telegram_id || 0,
              email,
              status: 'invalid' as const,
              reason: 'ID inválido ou ausente'
            };
          }

          if (email && !isValidEmail(email)) {
            return {
              telegram_id,
              email,
              status: 'invalid' as const,
              reason: 'Email inválido'
            };
          }

          return {
            telegram_id,
            email,
            status: 'valid' as const
          };
        });

        const valid = parsed.filter(u => u.status === 'valid');
        const invalid = parsed.filter(u => u.status === 'invalid');

        setParsedUsers(parsed);
        setValidUsers(valid);
        setInvalidUsers(invalid);
      }
    });
  };

  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleMigration = async () => {
    await migrateUsers(validUsers.map(u => ({
      telegram_id: u.telegram_id,
      email: u.email
    })));
  };

  const downloadReport = () => {
    if (!stats) return;

    const report = [
      'RELATÓRIO DE MIGRAÇÃO',
      '======================',
      '',
      `Total de usuários: ${stats.total}`,
      `✅ Migrados com email: ${stats.with_email}`,
      `⏳ Migrados sem email (pendentes): ${stats.without_email}`,
      `⚠️ Duplicatas/Ignorados: ${stats.skipped}`,
      `❌ Erros: ${stats.errors}`,
      '',
      '--- USUÁRIOS IGNORADOS ---',
      ...stats.details.skipped_users.map(u => `Telegram ID ${u.telegram_id}: ${u.reason}`),
      '',
      '--- ERROS ---',
      ...stats.details.error_users.map(u => `Telegram ID ${u.telegram_id}: ${u.error}`)
    ].join('\n');

    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-migracao-${new Date().toISOString()}.txt`;
    a.click();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Migração de Usuários</h1>
          <p className="text-muted-foreground">
            Importe usuários do bot antigo para o novo sistema
          </p>
        </div>

        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload do CSV
            </CardTitle>
            <CardDescription>
              Faça upload do arquivo CSV com colunas: user_id (ou telegram_id), email (opcional)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              disabled={isProcessing}
            />
          </CardContent>
        </Card>

        {/* Preview Section */}
        {parsedUsers.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Preview dos Dados
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Badge variant="default" className="bg-green-500">
                  {validUsers.length} válidos
                </Badge>
                <Badge variant="destructive">
                  {invalidUsers.length} inválidos
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium mb-2">✅ Com email:</p>
                  <Badge variant="outline">
                    {validUsers.filter(u => u.email).length}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">⏳ Sem email (email será solicitado):</p>
                  <Badge variant="outline">
                    {validUsers.filter(u => !u.email).length}
                  </Badge>
                </div>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Usuários sem email serão solicitados a fornecer um email ao abrirem o mini app pela primeira vez.
                </AlertDescription>
              </Alert>

              {invalidUsers.length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Atenção!</AlertTitle>
                  <AlertDescription>
                    {invalidUsers.length} usuários têm dados inválidos e serão ignorados.
                  </AlertDescription>
                </Alert>
              )}

              <Button
                onClick={handleMigration}
                disabled={validUsers.length === 0 || isProcessing}
                className="w-full"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Migrando {progress.processed}/{progress.total}...
                  </>
                ) : (
                  <>Migrar {validUsers.length} Usuários</>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Progress Section */}
        {isProcessing && (
          <Card>
            <CardHeader>
              <CardTitle>Progresso da Migração</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Progress value={(progress.processed / progress.total) * 100} />
              <p className="text-sm text-muted-foreground text-center">
                {progress.processed} de {progress.total} processados
              </p>
            </CardContent>
          </Card>
        )}

        {/* Results Section */}
        {stats && !isProcessing && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                Migração Concluída!
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">✅ Contas completas (com email):</span>
                    <Badge variant="default" className="bg-green-500">
                      {stats.with_email}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">⏳ Pendentes (sem email):</span>
                    <Badge variant="secondary">
                      {stats.without_email}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">⚠️ Duplicatas ignoradas:</span>
                    <Badge variant="outline">
                      {stats.skipped}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">❌ Erros:</span>
                    <Badge variant="destructive">
                      {stats.errors}
                    </Badge>
                  </div>
                </div>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Os {stats.without_email} usuários sem email serão solicitados a fornecer
                  um email ao abrirem o mini app pela primeira vez.
                </AlertDescription>
              </Alert>

              <Button onClick={downloadReport} variant="outline" className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Baixar Relatório Completo
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}