import { useState } from 'react';
import { TodoGroup } from '../types';
import { CircularProgress, getPercentageTone } from './CircularProgress';

interface GroupDetailsPanelProps {
  groups: TodoGroup[];
}

const GROUP_TODOS_PAGE_SIZE = 5;

export function GroupDetailsPanel({ groups }: GroupDetailsPanelProps) {
  const [groupPages, setGroupPages] = useState<Record<number, number>>({});

  if (groups.length === 0) {
    return (
      <section className="group-details-panel" aria-label="Group details">
        <div className="section-header">
          <h2 className="section-title">Group Details</h2>
        </div>
        <div className="empty-state">
          <span className="empty-state-icon">◈</span>
          <p>No groups created yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="group-details-panel" aria-label="Group details">
      <div className="section-header">
        <h2 className="section-title">Group Details</h2>
      </div>

      <div className="group-detail-grid">
        {groups.map((group) => {
          const tone = getPercentageTone(group.completePercentage);
          const completed = group.todos?.filter((t) => t.displayStatus === 'completed').length ?? 0;
          const overdue = group.todos?.filter((t) => t.displayStatus === 'overdue').length ?? 0;
          const active = group.todos?.filter((t) => t.displayStatus === 'active').length ?? 0;
          const pending = group.todos?.filter((t) => t.displayStatus === 'pending').length ?? 0;
          const todos = group.todos ?? [];
          const totalPages = Math.max(1, Math.ceil(todos.length / GROUP_TODOS_PAGE_SIZE));
          const currentPage = Math.min(groupPages[group.id] ?? 1, totalPages);
          const startIndex = (currentPage - 1) * GROUP_TODOS_PAGE_SIZE;
          const visibleTodos = todos.slice(startIndex, startIndex + GROUP_TODOS_PAGE_SIZE);

          return (
            <article key={group.id} className="group-detail-card">
              <header className="group-detail-header">
                <CircularProgress percentage={group.completePercentage} tone={tone} />
                <div className="group-detail-heading">
                  <h3 className="group-detail-title">{group.name}</h3>
                  {group.description && <p className="group-detail-description">{group.description}</p>}
                </div>
              </header>

              <div className="group-detail-stats">
                <dl className="group-detail-metrics">
                  <div className="group-detail-metric stat-card stat-card-total">
                    <dt className="stat-label">Total Tasks</dt>
                    <dd className="stat-value">{group.totalTasks}</dd>
                  </div>
                  <div className="group-detail-metric stat-card stat-card-completed">
                    <dt className="stat-label">Completed</dt>
                    <dd className="stat-value">{completed}</dd>
                  </div>
                  <div className="group-detail-metric stat-card stat-card-pending">
                    <dt className="stat-label">Pending</dt>
                    <dd className="stat-value">{pending}</dd>
                  </div>
                  <div className="group-detail-metric stat-card stat-card-active">
                    <dt className="stat-label">Active</dt>
                    <dd className="stat-value">{active}</dd>
                  </div>
                  <div className="group-detail-metric stat-card stat-card-overdue">
                    <dt className="stat-label">Overdue</dt>
                    <dd className="stat-value">{overdue}</dd>
                  </div>
                </dl>
              </div>

              <ul className="group-detail-todo-list" role="list">
                {visibleTodos.map((todo) => (
                  <li key={todo.id} className={`group-detail-todo-item status-${todo.displayStatus}`}>
                    <span className="group-detail-todo-title">{todo.title}</span>
                    <span className="group-detail-todo-meta">
                      {todo.dueDate ? new Date(todo.dueDate).toLocaleDateString() : 'No due date'}
                      {todo.startTime ? ` · ${todo.startTime}${todo.endTime ? `-${todo.endTime}` : ''}` : ''}
                    </span>
                  </li>
                ))}
                {todos.length === 0 && (
                  <li className="group-detail-todo-empty">No tasks in this group yet.</li>
                )}
              </ul>

              {todos.length > GROUP_TODOS_PAGE_SIZE && (
                <div className="group-detail-pagination" aria-label={`Pagination for group ${group.name}`}>
                  <button
                    className="btn-secondary"
                    onClick={() => setGroupPages((prev) => ({ ...prev, [group.id]: Math.max(currentPage - 1, 1) }))}
                    disabled={currentPage <= 1}
                  >
                    Prev
                  </button>
                  <span className="group-detail-pagination-label">{currentPage} / {totalPages}</span>
                  <button
                    className="btn-secondary"
                    onClick={() => setGroupPages((prev) => ({ ...prev, [group.id]: Math.min(currentPage + 1, totalPages) }))}
                    disabled={currentPage >= totalPages}
                  >
                    Next
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
