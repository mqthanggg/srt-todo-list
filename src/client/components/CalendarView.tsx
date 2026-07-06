import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarFocusRequest, Todo, TodoStatus } from '../types';

const HOURS = Array.from({ length: 24 }, (_, i) => i); // 0–23

function formatHour(hour: number): string {
  const h = hour.toString().padStart(2, '0');
  return `${h}:00`;
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTopPercent(minutes: number): string {
  // Each hour block is 60px tall
  return `${(minutes / 60) * 60}px`;
}

function minutesToHeight(startMinutes: number, endMinutes: number): string {
  const duration = Math.max(endMinutes - startMinutes, 30); // minimum 30min block
  return `${(duration / 60) * 60}px`;
}

const STATUS_COLORS: Record<TodoStatus, string> = {
  pending: 'var(--color-pending)',
  active: 'var(--color-active)',
  overdue: 'var(--color-overdue)',
  completed: 'var(--color-success)',
};

interface CalendarViewProps {
  todos: Todo[];
  onToggleTodo: (id: number, completed: boolean) => Promise<void>;
  focusRequest?: CalendarFocusRequest | null;
  onFocusHandled?: () => void;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function generateWeek(anchor: Date): Date[] {
  const start = new Date(anchor);
  const day = start.getDay(); // 0=Sunday
  start.setDate(start.getDate() - day);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    return d;
  });
}

function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function formatWeekRange(week: Date[]): string {
  if (week.length === 0) return '';
  const first = week[0];
  const last = week[week.length - 1];
  return `${first.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${last.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

export function CalendarView({ todos, onToggleTodo, focusRequest, onFocusHandled }: CalendarViewProps) {
  const [weekAnchor, setWeekAnchor] = useState<Date>(() => new Date());
  const [focusedTodoId, setFocusedTodoId] = useState<number | null>(null);
  const gridWrapperRef = useRef<HTMLDivElement | null>(null);

  const week = useMemo(() => generateWeek(weekAnchor), [weekAnchor]);

  const weekTodos = useMemo(() => {
    const map = new Map<string, { allDay: Todo[]; timed: Todo[] }>();
    week.forEach((day) => map.set(toDateKey(day), { allDay: [], timed: [] }));

    todos.forEach((todo) => {
      if (!todo.dueDate) return;
      const dueDate = new Date(todo.dueDate);
      const key = toDateKey(dueDate);
      const slot = map.get(key);
      if (!slot) return;
      if (todo.startTime) slot.timed.push(todo);
      else slot.allDay.push(todo);
    });

    map.forEach((slot) => {
      slot.timed.sort((a, b) => {
        if (!a.startTime && !b.startTime) return 0;
        if (!a.startTime) return 1;
        if (!b.startTime) return -1;
        return a.startTime.localeCompare(b.startTime);
      });
      slot.allDay.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    });

    return map;
  }, [todos, week]);

  function prevWeek() {
    const d = new Date(weekAnchor);
    d.setDate(d.getDate() - 7);
    setWeekAnchor(d);
  }

  function nextWeek() {
    const d = new Date(weekAnchor);
    d.setDate(d.getDate() + 7);
    setWeekAnchor(d);
  }

  function goToToday() {
    const today = new Date();
    setWeekAnchor(today);
  }

  useEffect(() => {
    if (!focusRequest) return;

    const targetDate = new Date(focusRequest.dateIso);
    if (Number.isNaN(targetDate.getTime())) {
      onFocusHandled?.();
      return;
    }

    setWeekAnchor(targetDate);
    setFocusedTodoId(focusRequest.todoId);

    requestAnimationFrame(() => {
      const wrapper = gridWrapperRef.current;
      if (!wrapper) return;

      const scrollTarget = focusRequest.time ? Math.max((timeToMinutes(focusRequest.time) / 60) * 60 - 120, 0) : 0;
      wrapper.scrollTo({ top: scrollTarget, behavior: 'smooth' });
    });

    const timer = window.setTimeout(() => setFocusedTodoId(null), 2400);
    onFocusHandled?.();

    return () => {
      window.clearTimeout(timer);
    };
  }, [focusRequest, onFocusHandled]);

  const today = new Date();
  const weekRangeLabel = formatWeekRange(week);
  const hasWeekTasks = useMemo(() => {
    return week.some((day) => {
      const bucket = weekTodos.get(toDateKey(day));
      return (bucket?.timed.length ?? 0) > 0 || (bucket?.allDay.length ?? 0) > 0;
    });
  }, [week, weekTodos]);

  return (
    <main className="calendar-view" aria-label="Calendar view">
      {/* Header */}
      <header className="calendar-header">
        <div className="calendar-header-left">
          <h1 className="calendar-title">Week of {weekRangeLabel}</h1>
        </div>
        <div className="calendar-header-right">
          <button id="cal-today-btn" className="btn-secondary" onClick={goToToday}>
            Today
          </button>
          <button id="cal-prev-btn" className="btn-icon" onClick={prevWeek} aria-label="Previous week">
            ‹
          </button>
          <button id="cal-next-btn" className="btn-icon" onClick={nextWeek} aria-label="Next week">
            ›
          </button>
        </div>
      </header>

      {/* Timeline grid */}
      <div className="calendar-grid-wrapper" ref={gridWrapperRef}>
        <div className="calendar-grid weekly" aria-label="Week timeline">
          {/* Time gutter */}
          <div className="calendar-time-gutter" aria-hidden="true">
            {HOURS.map((hour) => (
              <div key={hour} className="calendar-time-cell">
                <span className="calendar-time-label">{formatHour(hour)}</span>
              </div>
            ))}
          </div>

          <div className="calendar-week-columns" aria-live="polite">
            {week.map((day) => {
              const dayKey = toDateKey(day);
              const bucket = weekTodos.get(dayKey) ?? { allDay: [], timed: [] };
              const isToday = isSameDay(day, today);

              return (
                <section
                  key={dayKey}
                  id={`cal-day-${dayKey}`}
                  className={`calendar-day-column ${isToday ? 'today' : ''}`}
                  aria-label={`${day.toLocaleDateString('en-US', { weekday: 'long' })} tasks`}
                >
                  <div className="calendar-day-static-header">
                    <span className="calendar-day-name">{day.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                    <span className="calendar-day-number">{day.getDate()}</span>
                  </div>

                  <div className="calendar-day-all-day-list" aria-label="All-day tasks">
                    {bucket.allDay.length > 0 ? (
                      bucket.allDay.map((todo) => (
                        <button
                          key={todo.id}
                          id={`cal-allday-todo-${todo.id}`}
                          className={`calendar-allday-card status-${todo.displayStatus} ${todo.completed ? 'completed' : ''} ${focusedTodoId === todo.id ? 'focus-target' : ''}`}
                          onClick={() => onToggleTodo(todo.id, todo.completed)}
                          title={todo.title}
                        >
                          <span className="event-title">{todo.completed ? '✓ ' : ''}{todo.title}</span>
                          {todo.groupName && <span className="event-group">{todo.groupName}</span>}
                          {todo.description && <span className="event-description">{todo.description}</span>}
                          <span className="event-time">All day</span>
                        </button>
                      ))
                    ) : (
                      <div className="calendar-day-empty">No all-day tasks</div>
                    )}
                  </div>

                  <div className="calendar-events-column">
                    {HOURS.map((hour) => (
                      <div
                        key={`${dayKey}-${hour}`}
                        className="calendar-hour-row"
                        aria-label={formatHour(hour)}
                      />
                    ))}

                    {bucket.timed.map((todo) => {
                      if (!todo.startTime) return null;
                      const startMins = timeToMinutes(todo.startTime);
                      const endMins = todo.endTime ? timeToMinutes(todo.endTime) : startMins + 60;
                      const durationMinutes = Math.max(endMins - startMins, 30);
                      // Keep content predictable: only render text that can fit by block height.
                      const isMinimal = durationMinutes < 46;
                      const isCompact = durationMinutes >= 46 && durationMinutes < 92;

                      return (
                        <button
                          key={todo.id}
                          id={`cal-todo-${todo.id}`}
                          className={`calendar-event status-${todo.displayStatus} ${todo.completed ? 'completed' : ''} ${focusedTodoId === todo.id ? 'focus-target' : ''} ${isCompact ? 'calendar-event-compact' : ''} ${isMinimal ? 'calendar-event-minimal' : ''}`}
                          style={{
                            top: minutesToTopPercent(startMins),
                            height: minutesToHeight(startMins, endMins),
                            borderLeftColor: STATUS_COLORS[todo.displayStatus],
                          }}
                          onClick={() => onToggleTodo(todo.id, todo.completed)}
                          aria-label={`${todo.title} ${todo.startTime}–${todo.endTime ?? ''}`}
                        >
                          <span className="event-title">{todo.title}</span>
                          {isCompact && (
                            <span className="event-time">
                              {todo.startTime}{todo.endTime ? ` – ${todo.endTime}` : ''}
                            </span>
                          )}
                          {!isCompact && !isMinimal && todo.groupName && (
                            <span className="event-group">{todo.groupName}</span>
                          )}
                          {!isCompact && !isMinimal && todo.description && (
                            <span className="event-description">{todo.description}</span>
                          )}
                          {!isCompact && !isMinimal && (
                            <span className="event-time">
                              {todo.startTime}{todo.endTime ? ` – ${todo.endTime}` : ''}
                            </span>
                          )}
                        </button>
                      );
                    })}

                    {isToday && (() => {
                      const now = new Date();
                      const nowMins = now.getHours() * 60 + now.getMinutes();
                      return (
                        <div
                          className="calendar-now-indicator"
                          style={{ top: minutesToTopPercent(nowMins) }}
                          aria-hidden="true"
                        />
                      );
                    })()}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty state */}
      {!hasWeekTasks && (
        <div className="calendar-empty">
          <span className="calendar-empty-icon">⊞</span>
          <p>No tasks scheduled this week.</p>
          <p className="calendar-empty-hint">Set due dates to distribute tasks across the weekly board.</p>
        </div>
      )}
    </main>
  );
}
