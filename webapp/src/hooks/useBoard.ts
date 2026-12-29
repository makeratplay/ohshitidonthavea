import { useCallback, useEffect, useRef, useState } from 'react';
import type { BoardSort, Contribution } from '@shared/types';
import { ApiRequestError, listContributions } from '../services/api';

export function useBoard(sort: BoardSort) {
  const [items, setItems] = useState<Contribution[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loadingMore, setLoadingMore] = useState(false);
  const loadingMoreRef = useRef(false);
  const nextCursorRef = useRef<string | undefined>();
  nextCursorRef.current = nextCursor;

  const reload = useCallback(async () => {
    setStatus('loading');
    setError('');
    setNextCursor(undefined);
    try {
      const page = await listContributions(sort);
      setItems(page.items);
      setNextCursor(page.nextCursor);
      setStatus('ready');
    } catch (err) {
      setStatus('error');
      setError(err instanceof ApiRequestError ? err.message : 'The board did not load.');
    }
  }, [sort]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const loadMore = useCallback(async () => {
    const cursor = nextCursorRef.current;
    if (!cursor || loadingMoreRef.current) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      const page = await listContributions(sort, cursor);
      setItems((current) => {
        const seen = new Set(current.map((item) => item.id));
        return [...current, ...page.items.filter((item) => !seen.has(item.id))];
      });
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'More notes did not load.');
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [sort]);

  const replace = (contribution: Contribution) => {
    setItems((current) => current.map((item) => (item.id === contribution.id ? { ...item, ...contribution } : item)));
  };

  const prepend = (contribution: Contribution) => {
    setItems((current) => [contribution, ...current.filter((item) => item.id !== contribution.id)]);
  };

  const replaceId = (currentId: string, contribution: Contribution) => {
    setItems((current) => current.map((item) => (item.id === currentId ? contribution : item)));
  };

  const remove = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  return { items, status, error, nextCursor, loadingMore, reload, loadMore, replace, replaceId, prepend, remove };
}
