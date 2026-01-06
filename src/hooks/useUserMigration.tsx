import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface MigrationUser {
  telegram_id: number;
  email?: string | null;
}

interface MigrationStats {
  total: number;
  with_email: number;
  without_email: number;
  skipped: number;
  errors: number;
  details: {
    skipped_users: Array<{ telegram_id: number; reason: string }>;
    error_users: Array<{ telegram_id: number; error: string }>;
  };
}

interface MigrationProgress {
  processed: number;
  total: number;
}

export function useUserMigration() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<MigrationProgress>({ processed: 0, total: 0 });
  const [stats, setStats] = useState<MigrationStats | null>(null);

  const chunk = <T,>(array: T[], size: number): T[][] => {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  };

  const migrateUsers = async (users: MigrationUser[]) => {
    setIsProcessing(true);
    setProgress({ processed: 0, total: users.length });
    setStats(null);

    try {
      // Process in batches of 20 to avoid timeouts
      const batchSize = 20;
      const batches = chunk(users, batchSize);

      let totalWithEmail = 0;
      let totalWithoutEmail = 0;
      let totalSkipped = 0;
      let totalErrors = 0;
      const allSkipped: Array<{ telegram_id: number; reason: string }> = [];
      const allErrors: Array<{ telegram_id: number; error: string }> = [];

      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];

        console.log(`Processing batch ${i + 1}/${batches.length} (${batch.length} users)`);

        const { data, error } = await supabase.functions.invoke('migrate-telegram-users', {
          body: { users: batch }
        });

        if (error) {
          console.error('Error in batch:', error);
          toast({
            title: "Erro no lote",
            description: `Erro ao processar lote ${i + 1}: ${error.message}`,
            variant: "destructive"
          });
          totalErrors += batch.length;
        } else if (data) {
          totalWithEmail += data.with_email;
          totalWithoutEmail += data.without_email;
          totalSkipped += data.skipped;
          totalErrors += data.errors;
          allSkipped.push(...data.details.skipped_users);
          allErrors.push(...data.details.error_users);
        }

        setProgress({
          processed: Math.min((i + 1) * batchSize, users.length),
          total: users.length
        });

        // Delay between batches to avoid rate limiting and timeouts
        if (i < batches.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1500));
        }
      }

      const finalStats: MigrationStats = {
        total: users.length,
        with_email: totalWithEmail,
        without_email: totalWithoutEmail,
        skipped: totalSkipped,
        errors: totalErrors,
        details: {
          skipped_users: allSkipped,
          error_users: allErrors
        }
      };

      setStats(finalStats);

      toast({
        title: "Migração concluída!",
        description: `${totalWithEmail + totalWithoutEmail} usuários migrados com sucesso.`,
      });

    } catch (error: any) {
      console.error('Error in migration:', error);
      toast({
        title: "Erro na migração",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    migrateUsers,
    isProcessing,
    progress,
    stats
  };
}