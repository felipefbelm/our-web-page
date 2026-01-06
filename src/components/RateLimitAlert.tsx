import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Clock } from "lucide-react";
import { useEffect, useState } from "react";

interface RateLimitAlertProps {
  error: string;
  message: string;
  resetIn?: number;
}

export function RateLimitAlert({ error, message, resetIn }: RateLimitAlertProps) {
  const [timeLeft, setTimeLeft] = useState(resetIn || 0);

  useEffect(() => {
    if (!resetIn) return;

    setTimeLeft(resetIn);
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [resetIn]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  return (
    <Alert variant="destructive" className="my-4">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>{error}</AlertTitle>
      <AlertDescription className="mt-2">
        <p>{message}</p>
        {timeLeft > 0 && (
          <div className="flex items-center gap-2 mt-3 text-sm font-medium">
            <Clock className="h-4 w-4" />
            <span>Tempo restante: {formatTime(timeLeft)}</span>
          </div>
        )}
      </AlertDescription>
    </Alert>
  );
}
