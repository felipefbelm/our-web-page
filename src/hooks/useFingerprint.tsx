import { useState, useEffect } from 'react';
import { generateFingerprint } from '@/lib/fingerprint';

export function useFingerprint() {
  const [fingerprint, setFingerprint] = useState<string>('unknown');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generateFingerprint()
      .then(fp => {
        setFingerprint(fp);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error generating fingerprint:', err);
        setFingerprint('unknown');
        setLoading(false);
      });
  }, []);

  return { fingerprint, loading };
}
