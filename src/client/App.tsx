import { useTodos } from './hooks/useTodos';
import { TodoForm } from './components/TodoForm';
import { FilterTabs } from './components/FilterTabs';
import { TodoList } from './components/TodoList';

export default function App() {
  const {
    todos,
    filter,
    setFilter,
    addTodo,
    toggleTodo,
    saveTodo,
    deleteTodo,
    error,
    isPending,
  } = useTodos();

  return (
    <div className="todo-app">
      <h1>SRT Todo List</h1>

      <TodoForm onAddTodo={addTodo} />

      {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}

      <FilterTabs filter={filter} onFilterChange={setFilter} />

      {isPending ? (
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '1rem 0' }}>Loading...</div>
      ) : (
        <TodoList
          todos={todos}
          onToggleTodo={toggleTodo}
          onSaveTodo={saveTodo}
          onDeleteTodo={deleteTodo}
        />
      )}

      <div className="todo-stats">
        <span>
          {todos.filter((t) => !t.completed).length} active {todos.filter((t) => !t.completed).length === 1 ? 'todo' : 'todos'} remaining
        </span>
      </div>
    </div>
  );
}
