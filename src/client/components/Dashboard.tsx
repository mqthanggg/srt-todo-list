import { useMemo } from 'react';
import { TodoGroup, Todo, TodoStatus } from '../types';
import { CircularProgress, getPercentageTone } from './CircularProgress';

interface DashboardProps {
  groups: TodoGroup[];
  todos: Todo[];
  onDeleteGroup: (id: number) => Promise<void>;
  onOpenTodoInCalendar: (todo: Todo) => void;
}

function StatusBadge({ status }: { status: TodoStatus }) {
  const statusConfig: Record<TodoStatus, { label: string; className: string }> = {
    pending: { label: 'Pending', className: 'badge-pending' },
    active: { label: 'Active', className: 'badge-active' },
    overdue: { label: 'Overdue', className: 'badge-overdue' },
    completed: { label: 'Done', className: 'badge-completed' },
  };
  const config = statusConfig[status];
  return <span className={`status-badge ${config.className}`}>{config.label}</span>;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function getTodoDate(todo: Todo): Date {
  return new Date(todo.dueDate ?? todo.createdAt);
}

type CompletionPoint = {
  key: string;
  label: string;
  total: number;
  completed: number;
  percentage: number;
};

function buildCompletionSeries(todos: Todo[], days = 7): CompletionPoint[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: days }, (_, i) => {
    const day = new Date(today);
    day.setDate(today.getDate() - (days - 1 - i));

    const dayTodos = todos.filter((todo) => isSameDay(getTodoDate(todo), day));
    const completed = dayTodos.filter((todo) => todo.displayStatus === 'completed').length;
    const total = dayTodos.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      key: day.toISOString().slice(0, 10),
      label: day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      total,
      completed,
      percentage,
    };
  });
}

export function Dashboard({ groups, todos, onDeleteGroup, onOpenTodoInCalendar }: DashboardProps) {
  const unfinishedGroups = useMemo(() => {
    return groups
      .map((group) => {
        const unfinishedCount = (group.todos ?? []).filter((todo) => todo.displayStatus !== 'completed').length;
        return { group, unfinishedCount };
      })
      .filter(({ unfinishedCount }) => unfinishedCount > 0)
      .sort((a, b) => b.unfinishedCount - a.unfinishedCount)
      .slice(0, 5);
  }, [groups]);
  const overdueTodos = useMemo(() => todos.filter((t) => t.displayStatus === 'overdue'), [todos]);
  const activeTodos = useMemo(() => todos.filter((t) => t.displayStatus === 'active'), [todos]);
  const completedTodos = useMemo(() => todos.filter((t) => t.displayStatus === 'completed'), [todos]);
  const todayTasks = useMemo(() => {
    const today = new Date();
    return todos
      .filter((todo) => todo.dueDate && isSameDay(new Date(todo.dueDate), today))
      .sort((a, b) => {
        if (!a.startTime && !b.startTime) return 0;
        if (!a.startTime) return 1;
        if (!b.startTime) return -1;
        return a.startTime.localeCompare(b.startTime);
      });
  }, [todos]);
  const completionSeries = useMemo(() => buildCompletionSeries(todos), [todos]);

  const chartWidth = 720;
  const chartHeight = 240;
  const chartPaddingX = 46;
  const chartPaddingY = 24;
  const plotWidth = chartWidth - chartPaddingX * 2;
  const plotHeight = chartHeight - chartPaddingY * 2;

  const points = completionSeries.map((point, index) => {
    const x = chartPaddingX + (index / Math.max(completionSeries.length - 1, 1)) * plotWidth;
    const y = chartPaddingY + (1 - point.percentage / 100) * plotHeight;
    return { ...point, x, y };
  });
  const polylinePoints = points.map((point) => `${point.x},${point.y}`).join(' ');
  const yTicks = [0, 25, 50, 75, 100];

  return (
    <main className="dashboard" aria-label="Dashboard">
      <div className="dashboard-main">
        <section className="dashboard-overview" aria-label="Completion overview">
          <div className="dashboard-chart-card">
            <div className="section-header">
              <h2 className="section-title">Completion Rate</h2>
            </div>
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="completion-chart" aria-label="Completion rate chart">
              {yTicks.map((tick) => {
                const y = chartPaddingY + (1 - tick / 100) * plotHeight;
                return (
                  <g key={tick}>
                    <line
                      x1={chartPaddingX}
                      y1={y}
                      x2={chartWidth - chartPaddingX}
                      y2={y}
                      className="completion-gridline"
                    />
                    <text x={8} y={y + 4} className="completion-axis-label">{tick}%</text>
                  </g>
                );
              })}

              {polylinePoints && (
                <polyline
                  points={polylinePoints}
                  fill="none"
                  className="completion-line"
                />
              )}

              {points.map((point) => (
                <g key={point.key}>
                  <circle cx={point.x} cy={point.y} r={5} className="completion-point" />
                  <text x={point.x} y={chartHeight - 8} className="completion-x-label" textAnchor="middle">
                    {point.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <section className="dashboard-stats" aria-label="Quick stats">
            <div className="stat-card stat-card-total">
              <span className="stat-value">{todos.length}</span>
              <span className="stat-label">Total Tasks</span>
            </div>
            <div className="stat-card stat-card-active">
              <span className="stat-value">{activeTodos.length}</span>
              <span className="stat-label">Active</span>
            </div>
            <div className="stat-card stat-card-completed">
              <span className="stat-value">{completedTodos.length}</span>
              <span className="stat-label">Completed</span>
            </div>
            <div className="stat-card stat-card-overdue">
              <span className="stat-value">{overdueTodos.length}</span>
              <span className="stat-label">Overdue</span>
            </div>
            <div className="stat-card stat-card-groups-wide">
              <span className="stat-value">{groups.length}</span>
              <span className="stat-label">Task Groups</span>
            </div>
          </section>

          <section className="dashboard-groups" aria-label="Unfinished groups">
            <div className="section-header">
              <h2 className="section-title">Unfinished Groups</h2>
            </div>

            {unfinishedGroups.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state-icon">◈</span>
                <p>All groups are complete.</p>
              </div>
            ) : (
              <ul className="group-list" role="list">
                {unfinishedGroups.map(({ group, unfinishedCount }) => (
                  <li key={group.id} className="group-card">
                    <div className="group-card-left">
                      <CircularProgress
                        percentage={group.completePercentage}
                        tone={getPercentageTone(group.completePercentage)}
                      />
                    </div>
                    <div className="group-card-body">
                      <h3 className="group-card-name">{group.name}</h3>
                      {group.description && (
                        <p className="group-card-description">{group.description}</p>
                      )}
                      <span className="group-card-count">
                        {unfinishedCount} unfinished · {group.totalTasks} total
                      </span>
                    </div>
                    <button
                      id={`delete-group-${group.id}`}
                      className="group-card-delete"
                      onClick={() => onDeleteGroup(group.id)}
                      aria-label={`Delete group ${group.name}`}
                      title="Delete group"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </section>

        <section className="dashboard-today" aria-label="Today's tasks">
          <div className="section-header today-header">
            <h2 className="section-title">Today</h2>
            <p className="today-subtitle">{todayTasks.length} task{todayTasks.length !== 1 ? 's' : ''}</p>
          </div>

          {todayTasks.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">≡</span>
              <p>No tasks scheduled for today.</p>
            </div>
          ) : (
            <ul className="today-task-list" role="list">
              {todayTasks.map((todo) => (
                <li key={todo.id} className="today-task-item-wrapper">
                  <button
                    id={`today-task-${todo.id}`}
                    className={`today-task-item ${todo.completed ? 'completed' : ''}`}
                    onClick={() => onOpenTodoInCalendar(todo)}
                  >
                    <div className="today-task-main">
                      <StatusBadge status={todo.displayStatus} />
                      <span className="today-task-title">{todo.title}</span>
                    </div>
                    <div className="today-task-meta">
                      {todo.groupName && <span className="today-task-group">{todo.groupName}</span>}
                      <span className="today-task-time">{todo.startTime && todo.endTime ? `${todo.startTime} - ${todo.endTime}` : 'All day'}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
