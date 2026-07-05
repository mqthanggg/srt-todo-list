import { useState, useEffect, useTransition } from 'react';

export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<'all' | 'completed' | 'incomplete'>('all');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;
    const fetchTodos = async () => {
      try {
        setError(null);
        const queryParam = filter !== 'all' ? `?status=${filter}` : '';
        const response = await fetch(`/api/todos${queryParam}`);
        if (!response.ok) {
          throw new Error('Failed to fetch todos');
        }
        const data = (await response.json()) as Todo[];
        if (active) {
          setTodos(data);
        }
      } catch (err: unknown) {
        if (active) {
          const message = err instanceof Error ? err.message : 'An error occurred while fetching tasks';
          setError(message);
        }
      }
    };

    fetchTodos();
    return () => {
      active = false;
    };
  }, [filter]);

  const addTodo = async (title: string) => {
    if (!title.trim()) return;
    try {
      setError(null);
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      });

      if (!response.ok) {
        const errData = (await response.json()) as { error?: string };
        throw new Error(errData.error || 'Failed to create todo');
      }

      const newTodo = (await response.json()) as Todo;
      setTodos((prev: Todo[]) => {
        if (filter === 'completed') {
          return prev;
        }
        return [newTodo, ...prev];
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to add todo';
      setError(message);
      throw err;
    }
  };

  const toggleTodo = async (id: number, completed: boolean) => {
    try {
      setError(null);
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed }),
      });

      if (!response.ok) {
        const errData = (await response.json()) as { error?: string };
        throw new Error(errData.error || 'Failed to update todo');
      }

      const updatedTodo = (await response.json()) as Todo;
      setTodos((prev: Todo[]) => {
        if (
          (filter === 'completed' && !updatedTodo.completed) ||
          (filter === 'incomplete' && updatedTodo.completed)
        ) {
          return prev.filter((t: Todo) => t.id !== id);
        }
        return prev.map((t: Todo) => (t.id === id ? updatedTodo : t));
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to toggle todo status';
      setError(message);
      throw err;
    }
  };

  const saveTodo = async (id: number, title: string) => {
    if (!title.trim()) return;
    try {
      setError(null);
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      });

      if (!response.ok) {
        const errData = (await response.json()) as { error?: string };
        throw new Error(errData.error || 'Failed to edit todo');
      }

      const updatedTodo = (await response.json()) as Todo;
      setTodos((prev: Todo[]) => prev.map((t: Todo) => (t.id === id ? updatedTodo : t)));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save todo';
      setError(message);
      throw err;
    }
  };

  const deleteTodo = async (id: number) => {
    try {
      setError(null);
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errData = (await response.json()) as { error?: string };
        throw new Error(errData.error || 'Failed to delete todo');
      }

      setTodos((prev: Todo[]) => prev.filter((t: Todo) => t.id !== id));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete todo';
      setError(message);
      throw err;
    }
  };

  const handleFilterChange = (newFilter: 'all' | 'completed' | 'incomplete') => {
    startTransition(() => {
      setFilter(newFilter);
    });
  };

  return {
    todos,
    filter,
    setFilter: handleFilterChange,
    addTodo,
    toggleTodo,
    saveTodo,
    deleteTodo,
    error,
    isPending,
  };
}
