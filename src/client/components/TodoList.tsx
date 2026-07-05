import { Todo } from '../hooks/useTodos';
import { TodoItem } from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  onToggleTodo: (id: number, completed: boolean) => Promise<void>;
  onSaveTodo: (id: number, title: string) => Promise<void>;
  onDeleteTodo: (id: number) => Promise<void>;
}

export function TodoList({ todos, onToggleTodo, onSaveTodo, onDeleteTodo }: TodoListProps) {
  if (todos.length === 0) {
    return (
      <div className="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
        <p>No todos found matching the filter.</p>
      </div>
    );
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggleTodo={onToggleTodo}
          onSaveTodo={onSaveTodo}
          onDeleteTodo={onDeleteTodo}
        />
      ))}
    </ul>
  );
}
