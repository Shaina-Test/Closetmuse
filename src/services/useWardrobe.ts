import { useCallback, useEffect, useState } from 'react';
import { fetchWardrobe } from '@/services/wardrobeService';
import type { WardrobeItem } from '@/types';
import { useAuth } from './authContext';

export function useWardrobe() {
  const { user } = useAuth();
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWardrobe();
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load wardrobe');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { items, loading, error, refresh, setItems };
}
