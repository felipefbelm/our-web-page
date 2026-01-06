import { useState, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Signal, Wifi, WifiOff } from "lucide-react";
import { motion } from "framer-motion";

const STORAGE_KEY = "last4GWarningDate";

export const use4GWarningCheck = () => {
  const [shouldShowWarning, setShouldShowWarning] = useState(false);

  useEffect(() => {
    const lastShown = localStorage.getItem(STORAGE_KEY);
    const today = new Date().toDateString();
    
    if (lastShown !== today) {
      setShouldShowWarning(true);
    }
  }, []);

  const markWarningShown = () => {
    const today = new Date().toDateString();
    localStorage.setItem(STORAGE_KEY, today);
    setShouldShowWarning(false);
  };

  return { shouldShowWarning, markWarningShown };
};

interface Use4GWarningDialogProps {
  open: boolean;
  onConfirm: () => void;
}

export const Use4GWarningDialog = ({ open, onConfirm }: Use4GWarningDialogProps) => {
  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex justify-center mb-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative"
            >
              <motion.div 
                animate={{ 
                  scale: [1, 1.05, 1],
                  boxShadow: [
                    "0 0 0 0 rgba(16, 185, 129, 0.4)",
                    "0 0 0 15px rgba(16, 185, 129, 0)",
                    "0 0 0 0 rgba(16, 185, 129, 0)"
                  ]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30"
              >
                <Signal className="w-10 h-10 text-white" />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="absolute -left-3 -bottom-1 w-8 h-8 rounded-full bg-red-500 flex items-center justify-center shadow-md"
              >
                <WifiOff className="w-4 h-4 text-white" />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="absolute -right-3 -bottom-1 w-8 h-8 rounded-full bg-emerald-400 flex items-center justify-center shadow-md"
              >
                <Wifi className="w-4 h-4 text-white" />
              </motion.div>
            </motion.div>
          </div>
          <AlertDialogTitle className="text-center text-xl">
            ⚠️ Use 4G para ativar!
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center space-y-3">
            <p className="text-base">
              Para garantir o <strong className="text-foreground">sucesso da ativação</strong>, recomendamos:
            </p>
            <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-left">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center">
                  <WifiOff className="w-3 h-3 text-red-500" />
                </div>
                <span className="text-sm">
                  <strong className="text-red-500">Desligue</strong> o Wi-Fi do celular
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <Signal className="w-3 h-3 text-emerald-500" />
                </div>
                <span className="text-sm">
                  <strong className="text-emerald-500">Use 4G/5G</strong> para fazer a ativação
                </span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Isso evita problemas com o recebimento do SMS.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="sm:justify-center">
          <AlertDialogAction 
            onClick={onConfirm}
            className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
          >
            Entendi, continuar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
