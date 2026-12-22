import { useEffect, useState } from 'react';
import type { Statistics } from '@shared/types';
import { loadStatistics, recordVisit } from '../services/api';

export function useStatistics() {
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    recordVisit()
      .then((next) => {
        if (!cancelled) setStatistics(next);
      })
      .catch(() => {
        loadStatistics()
          .then((next) => {
            if (!cancelled) setStatistics(next);
          })
          .catch(() => {
            if (!cancelled) setError(true);
          });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = () => {
    loadStatistics()
      .then(setStatistics)
      .catch(() => setError(true));
  };

  return { statistics, error, refresh };
}
