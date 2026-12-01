import { useCallback, useEffect, useState } from 'react';
import { onDbChange } from '../services/db';

/** Run an IndexedDB query and re-run it whenever the database changes. */
export function useDbQuery<T>(query: () => Promise<T>, deps: unknown[] = []): { data: T | undefined; loading: boolean; error: Error | null; reload: () => void } {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(query, deps);

  const reload = useCallback(() => {
    run()
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch((e: Error) => setError(e))
      .finally(() => setLoading(false));
  }, [run]);

  useEffect(() => {
    reload();
    return onDbChange(reload);
  }, [reload]);

  return { data, loading, error, reload };
}
