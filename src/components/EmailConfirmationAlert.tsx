import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Mail, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

interface EmailConfirmationAlertProps {
  email: string;
  onDismiss?: () => void;
}

export const EmailConfirmationAlert = ({ email, onDismiss }: EmailConfirmationAlertProps) => {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(true);
  const [countdown, setCountdown] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    setOpen(true);
  }, []);

  const handleResend = async () => {
    if (countdown > 0) return;

    setLoading(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
      });

      if (error) throw error;

      toast({
        title: "Email enviado!",
        description: "Verifique sua caixa de entrada e spam.",
      });

      // Start 60 second countdown
      setCountdown(60);
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error: any) {
      console.error("Error resending email:", error);
      toast({
        title: "Erro ao enviar email",
        description: error.message || "Tente novamente em alguns instantes.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    onDismiss?.();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ 
              type: "spring",
              stiffness: 260,
              damping: 20 
            }}
            className="mx-auto mb-4 w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center"
          >
            <Mail className="h-8 w-8 text-yellow-500" />
          </motion.div>
          <DialogTitle className="text-center text-xl">
            📧 Confirme seu email!
          </DialogTitle>
          <DialogDescription className="text-center space-y-4">
            <p className="text-base">
              Enviamos um link de confirmação para:
            </p>
            <p className="font-semibold text-foreground text-base">
              {email}
            </p>
            <p className="text-sm text-muted-foreground">
              Verifique sua caixa de entrada e spam. Clique no link para ativar sua conta.
            </p>
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col gap-3 mt-4">
          <Button
            onClick={handleResend}
            disabled={loading || countdown > 0}
            variant="outline"
            className="w-full"
          >
            {loading ? "Enviando..." : countdown > 0 ? `Aguarde ${countdown}s` : "Reenviar Email"}
          </Button>
          
          <Button
            onClick={handleClose}
            variant="ghost"
            className="w-full"
          >
            Fechar
          </Button>
        </div>

        <div className="mt-4 p-3 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground text-center">
            💡 Dica: Se o email não chegou, verifique a pasta de spam ou lixo eletrônico.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
