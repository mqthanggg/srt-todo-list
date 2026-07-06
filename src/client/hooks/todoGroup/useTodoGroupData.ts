import { useState } from 'react';
import { TodoGroup } from '../../types';
import { etagCache } from '../../utils/etagCache';
import { buildCacheKey } from '../../utils/cacheKeys';

type SetError = (value: string | null) => void;

export function useTodoGroupData(setError: SetError) {
  const [groups, setGroups] = useState<TodoGroup[]>([]);

  const fetchGroups = async (): Promise<void> => {
    try {
      setError(null);
      const headers: Record<string, string> = {};
      const key = buildCacheKey('groups', 'all');
      const existing = etagCache.getEtag(key);
      if (existing) headers['If-None-Match'] = existing;

      const response = await fetch('/api/groups', { headers });
      if (response.status === 304) {
        const cached = etagCache.getPayload<TodoGroup[]>(key);
        if (cached) setGroups(cached);
        return;
      }

      if (!response.ok) throw new Error('Failed to fetch groups');
      const data = (await response.json()) as TodoGroup[];
      setGroups(data);

      const eTag = response.headers.get('etag');
      if (eTag) etagCache.setEtag(key, eTag);
      etagCache.setPayload(key, data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred while fetching groups');
    }
  };

  const createGroup = async (name: string, description: string | null = null): Promise<void> => {
    if (!name.trim()) return;
    try {
      setError(null);
      const response = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });
      if (!response.ok) {
        const errData = (await response.json()) as { error?: string };
        throw new Error(errData.error ?? 'Failed to create group');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create group');
      throw err;
    }
  };

  const deleteGroup = async (id: number): Promise<void> => {
    try {
      setError(null);
      const response = await fetch(`/api/groups/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        const errData = (await response.json()) as { error?: string };
        throw new Error(errData.error ?? 'Failed to delete group');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete group');
      throw err;
    }
  };

  return {
    groups,
    fetchGroups,
    createGroup,
    deleteGroup,
  };
}
