import { useDeferredValue, useMemo, useState } from 'react';
import { useTodos } from './hooks/useTodos';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { CalendarView } from './components/CalendarView';
import { TodoForm } from './components/TodoForm';
import { FilterTabs } from './components/FilterTabs';
import { TodoList } from './components/TodoList';
import { GroupDetailsPanel } from './components/GroupDetailsPanel';
import { CalendarFocusRequest, Todo } from './types';

export default function App() {
  const {
    todos,
    pagedTodos,
    pagedTotal,
    pagedLimit,
    todosPage,
    totalTodoPages,
    setTodosPage,
    groups,
    filter,
    setFilter,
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
  } = useTodos();

  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickCreateModal, setQuickCreateModal] = useState<'todo' | 'group' | null>(null);
  const [calendarFocusRequest, setCalendarFocusRequest] = useState<CalendarFocusRequest | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'dark';
    const storedTheme = window.localStorage.getItem('app-theme');
    return storedTheme === 'light' ? 'light' : 'dark';
  });

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      window.localStorage.setItem('app-theme', next);
      return next;
    });
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) return;
    await createGroup(groupName.trim(), groupDesc.trim() || null);
    setGroupName('');
    setGroupDesc('');
    setQuickCreateModal(null);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setTodosPage(1);
  };

  const deferredSearchQuery = useDeferredValue(searchQuery);
  const normalizedSearchQuery = deferredSearchQuery.trim().toLowerCase();
  const searchedTodos = useMemo(() => {
    if (!normalizedSearchQuery) return todos;
    return todos.filter((todo) => todo.title.toLowerCase().includes(normalizedSearchQuery));
  }, [normalizedSearchQuery, todos]);
  const activeTodoCount = useMemo(() => todos.filter((todo) => !todo.completed).length, [todos]);
  const visiblePageSize = pagedLimit || 8;
  const visibleTotal = normalizedSearchQuery ? searchedTodos.length : pagedTotal;
  const visibleTotalPages = normalizedSearchQuery
    ? Math.max(1, Math.ceil(visibleTotal / visiblePageSize))
    : totalTodoPages;
  const visiblePage = Math.min(todosPage, visibleTotalPages);
  const visibleTodos = normalizedSearchQuery
    ? searchedTodos.slice((visiblePage - 1) * visiblePageSize, visiblePage * visiblePageSize)
    : pagedTodos;

  const handleAddTodoFromQuickCreate = async (
    title: string,
    description?: string | null,
    dueDate?: string | null,
    startTime?: string | null,
    endTime?: string | null,
    groupId?: number | null,
    status?: 'pending' | 'active' | 'overdue' | 'completed' | null,
  ) => {
    await addTodo(
      title,
      description ?? null,
      dueDate ?? null,
      startTime ?? null,
      endTime ?? null,
      groupId ?? null,
      status ?? null,
    );
    setQuickCreateModal(null);
  };

  const handleOpenTodoInCalendar = (todo: Todo) => {
    if (!todo.dueDate) {
      setActiveTab('calendar');
      return;
    }

    setCalendarFocusRequest({
      todoId: todo.id,
      dateIso: todo.dueDate,
      time: todo.startTime,
    });
    setActiveTab('calendar');
  };

  return (
    <div className="app-shell" data-theme={theme}>
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <div className="app-content">
        {/* Error banner */}
        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}

        {/* Dashboard view */}
        {activeTab === 'dashboard' && (
          <Dashboard
            groups={groups}
            todos={todos}
            onDeleteGroup={deleteGroup}
            onOpenTodoInCalendar={handleOpenTodoInCalendar}
          />
        )}

        {/* Calendar view */}
        {activeTab === 'calendar' && (
          <CalendarView
            todos={todos}
            onToggleTodo={toggleTodo}
            focusRequest={calendarFocusRequest}
            onFocusHandled={() => setCalendarFocusRequest(null)}
          />
        )}

        {/* All Todos view */}
        {activeTab === 'todos' && (
          <main className="todos-view" aria-label="All tasks">
            <div className="todos-view-header">
              <h1 className="page-title">All Tasks</h1>
            </div>

            <FilterTabs
              filter={filter}
              onFilterChange={setFilter}
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
            />

            <div className="todos-layout-grid">
              <section className="todos-layout-main" aria-label="Todo list">
                {isPending ? (
                  <div className="loading-state" aria-busy="true">Loading…</div>
                ) : (
                  <TodoList
                    todos={visibleTodos}
                    groups={groups}
                    onSaveTodo={saveTodo}
                    onDeleteTodo={deleteTodo}
                  />
                )}

                <div className="todos-pagination" aria-label="Todo pagination">
                  <button
                    id="todos-prev-page"
                    className="btn-secondary"
                    onClick={() => setTodosPage(visiblePage - 1)}
                    disabled={visiblePage <= 1}
                  >
                    Prev
                  </button>
                  <span className="todos-pagination-label">
                    Page {visiblePage} / {visibleTotalPages} · Showing {visibleTodos.length} of {visibleTotal}
                  </span>
                  <button
                    id="todos-next-page"
                    className="btn-secondary"
                    onClick={() => setTodosPage(visiblePage + 1)}
                    disabled={visiblePage >= visibleTotalPages}
                  >
                    Next
                  </button>
                </div>

                <div className="todos-stats">
                  {activeTodoCount} active task{activeTodoCount !== 1 ? 's' : ''} remaining
                </div>
              </section>

              <aside className="todos-layout-side" aria-label="Group details">
                <GroupDetailsPanel groups={groups} />
              </aside>
            </div>
          </main>
        )}

        {/* Quick Create view */}
        {activeTab === 'quick-create' && (
          <main className="quick-create-view" aria-label="Quick create">
            <section className="quick-create-surface">
              <div className="section-header">
                <h1 className="page-title">Quick Create</h1>
              </div>

              <p className="quick-create-intro">Choose what you want to create.</p>

              <div className="quick-create-choice-grid" role="group" aria-label="Choose what to create">
                <button
                  id="quick-create-todo-choice"
                  className="quick-create-choice-card"
                  onClick={() => setQuickCreateModal('todo')}
                >
                  <span className="quick-create-choice-icon" aria-hidden="true">⊞</span>
                  <span className="quick-create-choice-title">New Todo</span>
                  <span className="quick-create-choice-hint">Create a task with schedule, status, and group.</span>
                </button>

                <button
                  id="quick-create-group-choice"
                  className="quick-create-choice-card"
                  onClick={() => setQuickCreateModal('group')}
                >
                  <span className="quick-create-choice-icon" aria-hidden="true">◈</span>
                  <span className="quick-create-choice-title">New Group</span>
                  <span className="quick-create-choice-hint">Create a container for related todos.</span>
                </button>
              </div>
            </section>
          </main>
        )}
      </div>

      {quickCreateModal && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={quickCreateModal === 'todo' ? 'Create new todo' : 'Create new group'}
          onClick={(e) => { if (e.target === e.currentTarget) setQuickCreateModal(null); }}
        >
          <div className={`modal quick-create-modal ${quickCreateModal === 'group' ? 'group-create-modal' : 'todo-create-modal'}`}>
            <div className="quick-create-header">
              <h2 className="modal-title">{quickCreateModal === 'todo' ? 'Create New Todo' : 'Create New Group'}</h2>
              <button
                id="quick-create-close-btn"
                className="action-btn"
                onClick={() => setQuickCreateModal(null)}
                title="Close"
              >
                ✕
              </button>
            </div>

            {quickCreateModal === 'todo' ? (
              <TodoForm onAddTodo={handleAddTodoFromQuickCreate} groups={groups} />
            ) : (
              <section className="group-create-form" aria-label="Create group form">
                <div className="group-create-field">
                  <label className="modal-label" htmlFor="group-name-input">Group Name *</label>
                  <input
                    id="group-name-input"
                    className="modal-input"
                    type="text"
                    placeholder="e.g. Work Project"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleCreateGroup(); }}
                    autoFocus
                  />
                </div>

                <div className="group-create-field">
                  <label className="modal-label" htmlFor="group-desc-input">Description</label>
                  <textarea
                    id="group-desc-input"
                    className="modal-input group-create-textarea"
                    placeholder="Optional short description"
                    value={groupDesc}
                    onChange={(e) => setGroupDesc(e.target.value)}
                  />
                </div>

                <div className="modal-actions">
                  <button
                    id="group-clear-btn"
                    className="btn-secondary"
                    onClick={() => {
                      setGroupName('');
                      setGroupDesc('');
                    }}
                  >
                    Clear
                  </button>
                  <button
                    id="modal-create-btn"
                    className="btn-primary"
                    onClick={handleCreateGroup}
                    disabled={!groupName.trim()}
                  >
                    Create Group
                  </button>
                </div>
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
