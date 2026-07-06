import { useState } from 'react';
import { Todo, TodoStatus, TodoUpdateInput } from '../../types';
import { etagCache } from '../../utils/etagCache';
import { buildCacheKey } from '../../utils/cacheKeys';

type FilterValue = 'all' | 'completed' | 'incomplete';

type SetError = (value: string | null) => void;

export function useTodoData(setError: SetError) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [pagedTodos, setPagedTodos] = useState<Todo[]>([]);
  const [pagedTotal, setPagedTotal] = useState(0);
  const [pagedOffset, setPagedOffset] = useState(0);
  const [pagedLimit, setPagedLimit] = useState(8);
  // centralized client-side etag + payload cache

  const buildKey = (scope: string, filter: FilterValue, offset?: number, limit?: number) =>
    buildCacheKey(scope, filter, offset, limit);

  const fetchTodos = async (filter: FilterValue): Promise<void> => {
    try {
      setError(null);
      const queryParam = filter !== 'all' ? `?status=${filter}` : '';
      const key = buildKey('all', filter);
      const headers: Record<string, string> = {};
      const existingEtag = etagCache.getEtag(key);
      if (existingEtag) headers['If-None-Match'] = existingEtag;

      const response = await fetch(`/api/todos${queryParam}`, { headers });
      if (response.status === 304) {
        const cached = etagCache.getPayload<Todo[]>(key);
        if (cached) setTodos(cached);
        return;
      }

      if (!response.ok) throw new Error('Failed to fetch todos');
      const data = (await response.json()) as Todo[];
      setTodos(data);

      const eTag = response.headers.get('etag');
      if (eTag) etagCache.setEtag(key, eTag);
      etagCache.setPayload(key, data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred while fetching tasks');
    }
  };

  const fetchTodosPage = async (filter: FilterValue, offset: number, limit: number): Promise<void> => {
    try {
      setError(null);
      const params = new URLSearchParams();
      if (filter !== 'all') params.set('status', filter);
      params.set('offset', String(offset));
      params.set('limit', String(limit));

      const key = buildKey('page', filter, offset, limit);
      const headers: Record<string, string> = {};
      const existingEtag = etagCache.getEtag(key);
      if (existingEtag) headers['If-None-Match'] = existingEtag;

      const response = await fetch(`/api/todos?${params.toString()}`, { headers });
      if (response.status === 304) {
        const cached = etagCache.getPayload<{ items: Todo[]; total: number; offset: number; limit: number }>(key);
        if (cached) {
          setPagedTodos(cached.items);
          setPagedTotal(cached.total);
          setPagedOffset(cached.offset);
          setPagedLimit(cached.limit);
        }
        return;
      }

      if (!response.ok) throw new Error('Failed to fetch paged todos');
      const data = (await response.json()) as { items: Todo[]; total: number; offset: number; limit: number };
      setPagedTodos(data.items);
      setPagedTotal(data.total);
      setPagedOffset(data.offset);
      setPagedLimit(data.limit);

      const eTag = response.headers.get('etag');
      if (eTag) etagCache.setEtag(key, eTag);
      etagCache.setPayload(key, data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred while fetching paged tasks');
    }
  };

  const addTodo = async (
    title: string,
    description: string | null,
    dueDate: string | null,
    startTime: string | null,
    endTime: string | null,
    groupId: number | null,
    status: TodoStatus | null
  ): Promise<void> => {
    try {
      setError(null);
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, dueDate, startTime, endTime, groupId, status }),
      });
      if (!response.ok) {
        const errData = (await response.json()) as { error?: string };
        throw new Error(errData.error ?? 'Failed to create todo');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to add todo';
      setError(message);
      throw err;
    }
  };

  const toggleTodo = async (id: number, completed: boolean): Promise<void> => {
    try {
      setError(null);
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed }),
      });
      if (!response.ok) {
        const errData = (await response.json()) as { error?: string };
        throw new Error(errData.error ?? 'Failed to update todo');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to toggle todo status');
      throw err;
    }
  };

  const saveTodo = async (id: number, payload: TodoUpdateInput): Promise<void> => {
    if (!payload.title.trim()) return;
    try {
      setError(null);
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errData = (await response.json()) as { error?: string };
        throw new Error(errData.error ?? 'Failed to edit todo');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save todo');
      throw err;
    }
  };

  const deleteTodo = async (id: number): Promise<void> => {
    try {
      setError(null);
      const response = await fetch(`/api/todos/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        const errData = (await response.json()) as { error?: string };
        throw new Error(errData.error ?? 'Failed to delete todo');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete todo');
      throw err;
    }
  };

  return {
    todos,
    pagedTodos,
    pagedTotal,
    pagedOffset,
    pagedLimit,
    fetchTodos,
    fetchTodosPage,
    addTodo,
    toggleTodo,
    saveTodo,
    deleteTodo,
  };
}
