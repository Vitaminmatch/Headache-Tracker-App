import { useCallback, useEffect, useState } from 'react';
import { supabase, type HeadacheLog } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';

export function useHeadacheLogs() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<HeadacheLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('headache_logs')
      .select('*')
      .order('occurred_at', { ascending: false });

    if (error) {
      console.error('Failed to fetch logs:', error);
      setLoading(false);
      return;
    }
    setLogs(data as HeadacheLog[]);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return { logs, loading, refetch: fetchLogs };
}
