import { Todo, TodoGroup, TodoUpdateInput } from '../types';
import { TodoItem } from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  groups: TodoGroup[];
  onSaveTodo: (id: number, payload: TodoUpdateInput) => Promise<void>;
  onDeleteTodo: (id: number) => Promise<void>;
}

export function TodoList({ todos, groups, onSaveTodo, onDeleteTodo }: TodoListProps) {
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
          groups={groups}
          onSaveTodo={onSaveTodo}
          onDeleteTodo={onDeleteTodo}
        />
      ))}
    </ul>
  );
}
