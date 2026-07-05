import React, { useState } from 'react';

interface TodoFormProps {
  onAddTodo: (title: string) => Promise<void>;
}

export function TodoForm({ onAddTodo }: TodoFormProps) {
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoTitle.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onAddTodo(newTodoTitle);
      setNewTodoTitle('');
    } catch (error) {
      // Error is handled by parent useTodos hook state
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="todo-form">
      <input
        type="text"
        value={newTodoTitle}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTodoTitle(e.target.value)}
        placeholder="What needs to be done?"
        className="todo-input"
        maxLength={100}
        disabled={isSubmitting}
      />
      <button type="submit" className="todo-button" disabled={isSubmitting}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 3.33331V12.6666" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M3.33337 8H12.6667" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        {isSubmitting ? 'Adding...' : 'Add'}
      </button>
    </form>
  );
}
