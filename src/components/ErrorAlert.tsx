import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { 
  AlertCircle, 
  ShieldAlert, 
  Clock, 
  Wifi, 
  CreditCard, 
  Database,
  XCircle,
  DollarSign,
  PhoneOff
} from "lucide-react";
import { useState, useEffect } from "react";

interface ErrorAlertProps {
  error: {
    error: string;
    message: string;
    code?: string;
    details?: any;
    resetIn?: number;
  };
  onRetry?: () => void;
  onContactSupport?: () => void;
  onRecharge?: () => void;
}

const ErrorAlert = ({ error, onRetry, onContactSupport, onRecharge }: ErrorAlertProps) => {
  const [countdown, setCountdown] = useState<number | null>(error.resetIn || null);

  useEffect(() => {
    if (!countdown || countdown <= 0) return;

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (!prev || prev <= 1) {
          clearInterval(interval);
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [countdown]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getIcon = () => {
    switch (error.code) {
      case 'RATE_LIMITED':
        return <Clock className="h-5 w-5" />;
      case 'HIGH_RISK':
      case 'SUSPICIOUS_PATTERN':
      case 'USER_RESTRICTED':
        return <ShieldAlert className="h-5 w-5" />;
      case 'INSUFFICIENT_BALANCE':
        return <CreditCard className="h-5 w-5" />;
      case 'DATABASE_ERROR':
        return <Database className="h-5 w-5" />;
      case 'PROVIDER_NO_BALANCE':
      case 'NO_NUMBERS_AVAILABLE':
        return <PhoneOff className="h-5 w-5" />;
      case 'PRICE_CHANGED':
        return <DollarSign className="h-5 w-5" />;
      case 'UNAUTHORIZED':
        return <XCircle className="h-5 w-5" />;
      default:
        return <AlertCircle className="h-5 w-5" />;
    }
  };

  const getActions = () => {
    const actions = [];

    if (error.code === 'INSUFFICIENT_BALANCE' && onRecharge) {
      actions.push(
        <Button key="recharge" onClick={onRecharge} size="sm" className="w-full sm:w-auto">
          Recarregar Saldo
        </Button>
      );
    }

    if (['PROVIDER_NO_BALANCE', 'MAX_PRICE_EXCEEDED'].includes(error.code || '') && onRetry) {
      actions.push(
        <Button key="retry" onClick={onRetry} variant="outline" size="sm" className="w-full sm:w-auto">
          Tentar Novamente
        </Button>
      );
    }

    if (['HIGH_RISK', 'USER_RESTRICTED', 'SUSPICIOUS_PATTERN', 'DATABASE_ERROR', 'UNKNOWN_ERROR'].includes(error.code || '') && onContactSupport) {
      actions.push(
        <Button key="support" onClick={onContactSupport} variant="outline" size="sm" className="w-full sm:w-auto">
          Contatar Suporte
        </Button>
      );
    }

    if (error.code === 'PRICE_CHANGED') {
      actions.push(
        <Button key="reload" onClick={() => window.location.reload()} size="sm" className="w-full sm:w-auto">
          Recarregar Página
        </Button>
      );
    }

    return actions;
  };

  const variant = ['HIGH_RISK', 'SUSPICIOUS_PATTERN', 'USER_RESTRICTED', 'UNAUTHORIZED'].includes(error.code || '')
    ? 'destructive'
    : 'default';

  return (
    <Alert variant={variant} className="mb-6">
      {getIcon()}
      <AlertTitle className="flex items-center gap-2">
        {error.error}
        {countdown !== null && countdown > 0 && (
          <span className="text-sm font-normal text-muted-foreground">
            ({formatTime(countdown)})
          </span>
        )}
      </AlertTitle>
      <AlertDescription className="space-y-3">
        <p>{error.message}</p>
        
        {error.details && (
          <div className="text-xs text-muted-foreground mt-2 p-2 bg-muted/50 rounded">
            <pre className="whitespace-pre-wrap">
              {JSON.stringify(error.details, null, 2)}
            </pre>
          </div>
        )}

        {getActions().length > 0 && (
          <div className="flex flex-col sm:flex-row gap-2 mt-3">
            {getActions()}
          </div>
        )}
      </AlertDescription>
    </Alert>
  );
};

export { ErrorAlert };
