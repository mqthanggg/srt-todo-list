import React, { useState } from 'react';
import { Todo, TodoGroup, TodoStatus, TodoUpdateInput } from '../types';

const STATUS_LABELS: Record<TodoStatus, string> = {
  pending: 'Pending',
  active: 'Active',
  overdue: 'Overdue',
  completed: 'Done',
};

const STATUS_OPTIONS: Array<{ value: TodoStatus | ''; label: string; className: string }> = [
  { value: '', label: 'Auto', className: 'status-auto' },
  { value: 'pending', label: 'Pending', className: 'status-pending' },
  { value: 'active', label: 'Active', className: 'status-active' },
  { value: 'overdue', label: 'Overdue', className: 'status-overdue' },
  { value: 'completed', label: 'Completed', className: 'status-completed' },
];

const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2).toString().padStart(2, '0');
  const minute = i % 2 === 0 ? '00' : '30';
  return `${hour}:${minute}`;
});

function formatMonthLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateInput(value: string): Date | null {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getCalendarDays(monthDate: Date): Array<Date | null> {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days: Array<Date | null> = [];
  for (let i = 0; i < startOffset; i += 1) days.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) days.push(new Date(year, month, day));
  while (days.length < 42) days.push(null);
  return days;
}

interface TodoItemProps {
  todo: Todo;
  groups: TodoGroup[];
  onSaveTodo: (id: number, payload: TodoUpdateInput) => Promise<void>;
  onDeleteTodo: (id: number) => Promise<void>;
}

export function TodoItem({ todo, groups, onSaveTodo, onDeleteTodo }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editingTitle, setEditingTitle] = useState(todo.title);
  const [editingDescription, setEditingDescription] = useState(todo.description ?? '');
  const [editingDueDate, setEditingDueDate] = useState(todo.dueDate ? new Date(todo.dueDate).toISOString().slice(0, 10) : '');
  const [editingStartTime, setEditingStartTime] = useState(todo.startTime ?? '');
  const [editingEndTime, setEditingEndTime] = useState(todo.endTime ?? '');
  const [editingGroupId, setEditingGroupId] = useState(todo.groupId ? String(todo.groupId) : '');
  const [editingStatus, setEditingStatus] = useState<TodoStatus | ''>(todo.manualStatus ?? '');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [calendarCursor, setCalendarCursor] = useState<Date>(() => parseDateInput(editingDueDate) ?? new Date());
  const [isSaving, setIsSaving] = useState(false);

  const handleStartEdit = () => {
    setIsEditing(true);
    setEditingTitle(todo.title);
    setEditingDescription(todo.description ?? '');
    setEditingDueDate(todo.dueDate ? new Date(todo.dueDate).toISOString().slice(0, 10) : '');
    setEditingStartTime(todo.startTime ?? '');
    setEditingEndTime(todo.endTime ?? '');
    setEditingGroupId(todo.groupId ? String(todo.groupId) : '');
    setEditingStatus(todo.manualStatus ?? '');
    setShowDatePicker(false);
    setCalendarCursor(parseDateInput(todo.dueDate ? new Date(todo.dueDate).toISOString().slice(0, 10) : '') ?? new Date());
  };

  const handleSave = async () => {
    if (!editingTitle.trim() || isSaving) return;
    try {
      setIsSaving(true);
      await onSaveTodo(todo.id, {
        title: editingTitle.trim(),
        description: editingDescription.trim() || null,
        dueDate: editingDueDate ? new Date(editingDueDate).toISOString() : null,
        startTime: editingStartTime || null,
        endTime: editingEndTime || null,
        groupId: editingGroupId ? parseInt(editingGroupId, 10) : null,
        status: editingStatus || null,
      });
      setIsEditing(false);
    } catch {
      // Error handled by useTodos state
    } finally {
      setIsSaving(false);
    }
  };

  const calendarDays = getCalendarDays(calendarCursor);
  const selectedDate = parseDateInput(editingDueDate);

  const handlePickDate = (date: Date) => {
    setEditingDueDate(toDateInputValue(date));
    setShowDatePicker(false);
  };

  const handleClearDate = () => {
    setEditingDueDate('');
    setShowDatePicker(false);
  };

  const shiftCalendarMonth = (delta: number) => {
    setCalendarCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  return (
    <li
      id={`todo-item-${todo.id}`}
      className={`todo-item ${todo.completed ? 'completed' : ''} status-${todo.displayStatus}`}
    >
      <div className="todo-item-content">
        <div className="todo-item-body">
          {isEditing ? (
            <div className="todo-edit-vertical">
              <label className="todo-vertical-field">
                <span>Title</span>
                <input
                  type="text"
                  value={editingTitle}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditingTitle(e.target.value)}
                  onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                    if (e.key === 'Enter') handleSave();
                    if (e.key === 'Escape') setIsEditing(false);
                  }}
                  className="todo-edit-input"
                  autoFocus
                  disabled={isSaving}
                />
              </label>

              <label className="todo-vertical-field">
                <span>Description</span>
                <textarea
                  className="todo-edit-textarea"
                  value={editingDescription}
                  onChange={(e) => setEditingDescription(e.target.value)}
                  rows={2}
                  maxLength={300}
                  placeholder="Optional details"
                  disabled={isSaving}
                />
              </label>

              <div className="todo-vertical-field">
                <span>Due Date</span>
                <div className="todo-date-picker-wrap">
                  <button
                    type="button"
                    className="todo-date-trigger"
                    onClick={() => setShowDatePicker((prev) => !prev)}
                    disabled={isSaving}
                  >
                    {editingDueDate || 'Pick a date'}
                  </button>
                  {editingDueDate && (
                    <button
                      type="button"
                      className="todo-date-clear"
                      onClick={handleClearDate}
                      disabled={isSaving}
                    >
                      Clear
                    </button>
                  )}
                </div>

                {showDatePicker && (
                  <div className="mini-calendar" role="dialog" aria-label="Select due date">
                    <div className="mini-calendar-header">
                      <button type="button" className="mini-calendar-nav" onClick={() => shiftCalendarMonth(-1)}>‹</button>
                      <span className="mini-calendar-month">{formatMonthLabel(calendarCursor)}</span>
                      <button type="button" className="mini-calendar-nav" onClick={() => shiftCalendarMonth(1)}>›</button>
                    </div>
                    <div className="mini-calendar-weekdays">
                      {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                        <span key={day}>{day}</span>
                      ))}
                    </div>
                    <div className="mini-calendar-grid">
                      {calendarDays.map((day, index) => {
                        if (!day) {
                          return <span key={`empty-${index}`} className="mini-calendar-empty" />;
                        }

                        const value = toDateInputValue(day);
                        const isSelected = !!selectedDate && value === toDateInputValue(selectedDate);

                        return (
                          <button
                            key={value}
                            type="button"
                            className={`mini-calendar-day ${isSelected ? 'selected' : ''}`}
                            onClick={() => handlePickDate(day)}
                          >
                            {day.getDate()}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="todo-time-selectors">
                <label className="todo-vertical-field">
                  <span>Start Time</span>
                  <select
                    className="todo-edit-control"
                    value={editingStartTime}
                    onChange={(e) => setEditingStartTime(e.target.value)}
                    disabled={isSaving}
                  >
                    <option value="">None</option>
                    {TIME_OPTIONS.map((time) => (
                      <option key={`start-${time}`} value={time}>{time}</option>
                    ))}
                  </select>
                </label>

                <label className="todo-vertical-field">
                  <span>End Time</span>
                  <select
                    className="todo-edit-control"
                    value={editingEndTime}
                    onChange={(e) => setEditingEndTime(e.target.value)}
                    disabled={isSaving}
                  >
                    <option value="">None</option>
                    {TIME_OPTIONS.map((time) => (
                      <option key={`end-${time}`} value={time}>{time}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="todo-choice-sections">
                <div className="todo-vertical-field">
                  <span>Group</span>
                  <div className="todo-choice-grid" role="radiogroup" aria-label="Todo group">
                    <button
                      type="button"
                      className={`todo-choice-btn ${editingGroupId === '' ? 'selected neutral' : 'neutral'}`}
                      onClick={() => setEditingGroupId('')}
                      disabled={isSaving}
                    >
                      No group
                    </button>
                    {groups.map((group, index) => (
                      <button
                        type="button"
                        key={group.id}
                        className={`todo-choice-btn group-choice ${editingGroupId === String(group.id) ? 'selected' : ''}`}
                        onClick={() => setEditingGroupId(String(group.id))}
                        style={{ ['--group-color' as string]: `hsl(${(index * 47) % 360}deg 72% 58%)` }}
                        disabled={isSaving}
                      >
                        <span className="group-dot" />
                        <span>{group.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="todo-vertical-field">
                  <span>Status</span>
                  <div className="todo-choice-grid" role="radiogroup" aria-label="Todo status">
                    {STATUS_OPTIONS.map((option) => (
                      <button
                        type="button"
                        key={option.label}
                        className={`todo-choice-btn status-choice ${option.className} ${editingStatus === option.value ? 'selected' : ''}`}
                        onClick={() => setEditingStatus(option.value as TodoStatus | '')}
                        disabled={isSaving}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <span className="todo-text">{todo.title}</span>
              {todo.description && <p className="todo-description">{todo.description}</p>}
            </>
          )}

          <div className="todo-item-meta">
            <span className={`status-badge badge-${todo.displayStatus}`}>
              {STATUS_LABELS[todo.displayStatus]}
            </span>
            {todo.groupName && (
              <span className="todo-group-chip">{todo.groupName}</span>
            )}
            {todo.startTime && (
              <span className="todo-time-chip">
                {todo.startTime}{todo.endTime ? ` – ${todo.endTime}` : ''}
              </span>
            )}
            {todo.dueDate && (
              <span className="todo-due-chip">
                Due {new Date(todo.dueDate).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="todo-actions">
        {isEditing ? (
          <>
            <button
              id={`save-todo-${todo.id}`}
              onClick={handleSave}
              className="action-btn save-btn"
              title="Save"
              disabled={isSaving}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </button>
            <button
              id={`cancel-edit-todo-${todo.id}`}
              onClick={() => setIsEditing(false)}
              className="action-btn cancel-btn"
              title="Cancel"
              disabled={isSaving}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </>
        ) : (
          <>
            <button
              id={`edit-todo-${todo.id}`}
              onClick={handleStartEdit}
              className="action-btn edit-btn"
              title="Edit"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
            <button
              id={`delete-todo-${todo.id}`}
              onClick={() => onDeleteTodo(todo.id)}
              className="action-btn delete-btn"
              title="Delete"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </button>
          </>
        )}
      </div>
    </li>
  );
}
