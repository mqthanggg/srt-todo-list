import { useEffect, useState, useTransition } from 'react';
import { TodoStatus, TodoUpdateInput } from '../types';
import { useTodoData } from './todo/useTodoData';
import { useTodoGroupData } from './todoGroup/useTodoGroupData';

export function useTodos() {
  const PAGE_SIZE = 8;
  const [filter, setFilter] = useState<'all' | 'completed' | 'incomplete'>('all');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calendar' | 'todos' | 'quick-create'>('dashboard');
  const [todosPage, setTodosPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const todoData = useTodoData(setError);
  const todoGroupData = useTodoGroupData(setError);

  const refreshTodosAndGroups = async (): Promise<void> => {
    const currentOffset = Math.max(todosPage - 1, 0) * PAGE_SIZE;
    await Promise.all([
      todoData.fetchTodos(filter),
      todoData.fetchTodosPage(filter, currentOffset, PAGE_SIZE),
      todoGroupData.fetchGroups(),
    ]);
  };

  useEffect(() => {
    void refreshTodosAndGroups();
  }, [filter]);

  useEffect(() => {
    const currentOffset = Math.max(todosPage - 1, 0) * PAGE_SIZE;
    void todoData.fetchTodosPage(filter, currentOffset, PAGE_SIZE);
  }, [todosPage]);

  const addTodo = async (
    title: string,
    description: string | null = null,
    dueDate: string | null = null,
    startTime: string | null = null,
    endTime: string | null = null,
    groupId: number | null = null,
    status: TodoStatus | null = null
  ) => {
    if (!title.trim()) return;
    await todoData.addTodo(title, description, dueDate, startTime, endTime, groupId, status);
    await refreshTodosAndGroups();
  };

  const toggleTodo = async (id: number, completed: boolean) => {
    await todoData.toggleTodo(id, completed);
    await refreshTodosAndGroups();
  };

  const saveTodo = async (id: number, payload: TodoUpdateInput) => {
    if (!payload.title.trim()) return;
    await todoData.saveTodo(id, payload);
    await refreshTodosAndGroups();
  };

  const deleteTodo = async (id: number) => {
    await todoData.deleteTodo(id);
    await refreshTodosAndGroups();
  };

  const createGroup = async (name: string, description: string | null = null) => {
    await todoGroupData.createGroup(name, description);
    await todoGroupData.fetchGroups();
  };

  const deleteGroup = async (id: number) => {
    await todoGroupData.deleteGroup(id);
    await refreshTodosAndGroups();
  };

  const handleFilterChange = (newFilter: 'all' | 'completed' | 'incomplete') => {
    startTransition(() => {
      setFilter(newFilter);
      setTodosPage(1);
    });
  };

  const totalTodoPages = Math.max(1, Math.ceil(todoData.pagedTotal / PAGE_SIZE));

  const goToTodosPage = (page: number) => {
    const clamped = Math.min(Math.max(page, 1), totalTodoPages);
    setTodosPage(clamped);
  };

  return {
    todos: todoData.todos,
    pagedTodos: todoData.pagedTodos,
    pagedTotal: todoData.pagedTotal,
    pagedLimit: todoData.pagedLimit,
    pagedOffset: todoData.pagedOffset,
    todosPage,
    totalTodoPages,
    setTodosPage: goToTodosPage,
    groups: todoGroupData.groups,
    filter,
    setFilter: handleFilterChange,
    activeTab,
    setActiveTab,
    addTodo,
    toggleTodo,
    saveTodo,
    deleteTodo,
    createGroup,
    deleteGroup,
    error,
    isPending,
  };
}
