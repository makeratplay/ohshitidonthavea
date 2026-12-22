import { useCallback, useEffect, useState } from 'react';
import type { BoardSort, Contribution } from '@shared/types';
import { ApiRequestError, listContributions } from '../services/api';

export function useBoard(sort: BoardSort) {
  const [items, setItems] = useState<Contribution[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setStatus('loading');
    setError('');
    try {
      const page = await listContributions(sort);
      setItems(page.items);
      setStatus('ready');
    } catch (err) {
      setStatus('error');
      setError(err instanceof ApiRequestError ? err.message : 'The board did not load.');
    }
  }, [sort]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const replace = (contribution: Contribution) => {
    setItems((current) => current.map((item) => (item.id === contribution.id ? { ...item, ...contribution } : item)));
  };

  const prepend = (contribution: Contribution) => {
    setItems((current) => [contribution, ...current.filter((item) => item.id !== contribution.id)]);
  };

  return { items, status, error, reload, replace, prepend };
}
