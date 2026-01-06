import { useState, useCallback } from "react";
import { toast } from "sonner";

interface RetryOptions {
  maxAttempts?: number;
  delay?: number;
  exponentialBackoff?: boolean;
  onError?: (error: Error, attempt: number) => void;
}

export function useRetry<T>(
  asyncFunction: () => Promise<T>,
  options: RetryOptions = {}
) {
  const {
    maxAttempts = 3,
    delay = 1000,
    exponentialBackoff = true,
    onError
  } = options;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [attempt, setAttempt] = useState(0);

  const execute = useCallback(async (): Promise<T | null> => {
    setLoading(true);
    setError(null);
    setAttempt(0);

    for (let currentAttempt = 1; currentAttempt <= maxAttempts; currentAttempt++) {
      try {
        setAttempt(currentAttempt);
        const result = await asyncFunction();
        setLoading(false);
        return result;
      } catch (err) {
        const error = err as Error;
        
        if (onError) {
          onError(error, currentAttempt);
        }

        if (currentAttempt === maxAttempts) {
          setError(error);
          setLoading(false);
          toast.error(
            `Falha após ${maxAttempts} tentativas: ${error.message}`,
            {
              description: "Por favor, tente novamente mais tarde."
            }
          );
          return null;
        }

        // Calculate delay with exponential backoff if enabled
        const waitTime = exponentialBackoff 
          ? delay * Math.pow(2, currentAttempt - 1)
          : delay;

        toast.info(
          `Tentativa ${currentAttempt} falhou. Tentando novamente...`,
          {
            description: `Aguardando ${waitTime / 1000}s`
          }
        );

        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }

    setLoading(false);
    return null;
  }, [asyncFunction, maxAttempts, delay, exponentialBackoff, onError]);

  return { execute, loading, error, attempt };
}
