import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Palette, Check } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

interface Theme {
  id: string;
  theme_name: string;
  theme_data: {
    bg_color: string;
    text_color: string;
    button_color: string;
    button_text_color: string;
    secondary_bg_color: string;
    colorScheme: 'light' | 'dark';
  };
  is_active: boolean;
  created_at: string;
}

export default function ThemeManagement() {
  const queryClient = useQueryClient();

  const { data: themes, isLoading } = useQuery({
    queryKey: ['admin-themes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('app_theme')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as unknown as Theme[];
    },
  });

  const activateThemeMutation = useMutation({
    mutationFn: async (themeId: string) => {
      // First deactivate all themes
      const { error: deactivateError } = await supabase
        .from('app_theme')
        .update({ is_active: false })
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (deactivateError) throw deactivateError;

      // Then activate the selected theme
      const { error: activateError } = await supabase
        .from('app_theme')
        .update({ is_active: true })
        .eq('id', themeId);

      if (activateError) throw activateError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-themes'] });
      toast.success('Tema ativado com sucesso! Alterações aplicadas para todos os usuários.');
    },
    onError: (error) => {
      toast.error('Erro ao ativar tema: ' + error.message);
    },
  });

  if (isLoading) {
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
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="h-6 w-6 text-primary" />
              <div>
                <CardTitle>Gerenciamento de Temas</CardTitle>
                <CardDescription>
                  Alterne entre temas disponíveis. As alterações são aplicadas instantaneamente para todos os usuários.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {themes?.map((theme, index) => (
            <motion.div
              key={theme.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={theme.is_active ? 'border-primary border-2' : ''}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      {theme.theme_name}
                      {theme.is_active && (
                        <Badge variant="default" className="ml-2">
                          <Check className="h-3 w-3 mr-1" />
                          Ativo
                        </Badge>
                      )}
                    </CardTitle>
                  </div>
                  <CardDescription>
                    {theme.theme_data.colorScheme === 'dark' ? 'Modo Escuro' : 'Modo Claro'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Color Preview */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <div className="text-xs text-muted-foreground">Fundo</div>
                      <div
                        className="h-12 rounded-md border"
                        style={{ backgroundColor: theme.theme_data.bg_color }}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="text-xs text-muted-foreground">Fundo Secundário</div>
                      <div
                        className="h-12 rounded-md border"
                        style={{ backgroundColor: theme.theme_data.secondary_bg_color }}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="text-xs text-muted-foreground">Texto</div>
                      <div
                        className="h-12 rounded-md border flex items-center justify-center"
                        style={{
                          backgroundColor: theme.theme_data.bg_color,
                          color: theme.theme_data.text_color,
                        }}
                      >
                        <span className="font-semibold">Aa</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="text-xs text-muted-foreground">Botão</div>
                      <div
                        className="h-12 rounded-md border flex items-center justify-center font-medium"
                        style={{
                          backgroundColor: theme.theme_data.button_color,
                          color: theme.theme_data.button_text_color,
                        }}
                      >
                        Botão
                      </div>
                    </div>
                  </div>

                  {!theme.is_active && (
                    <Button
                      className="w-full"
                      onClick={() => activateThemeMutation.mutate(theme.id)}
                      disabled={activateThemeMutation.isPending}
                    >
                      {activateThemeMutation.isPending ? 'Ativando...' : 'Ativar Tema'}
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
