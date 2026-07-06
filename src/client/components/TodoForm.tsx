import React, { useState } from 'react';
import { TodoGroup, TodoStatus } from '../types';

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

interface TodoFormProps {
  onAddTodo: (
    title: string,
    description?: string | null,
    dueDate?: string | null,
    startTime?: string | null,
    endTime?: string | null,
    groupId?: number | null,
    status?: TodoStatus | null
  ) => Promise<void>;
  groups?: TodoGroup[];
}

export function TodoForm({ onAddTodo, groups = [] }: TodoFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [groupId, setGroupId] = useState<string>('');
  const [status, setStatus] = useState<TodoStatus | ''>('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [calendarCursor, setCalendarCursor] = useState<Date>(() => parseDateInput(dueDate) ?? new Date());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const calendarDays = getCalendarDays(calendarCursor);
  const selectedDate = parseDateInput(dueDate);

  const handlePickDate = (date: Date) => {
    setDueDate(toDateInputValue(date));
    setShowDatePicker(false);
  };

  const handleClearDate = () => {
    setDueDate('');
    setShowDatePicker(false);
  };

  const shiftCalendarMonth = (delta: number) => {
    setCalendarCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onAddTodo(
        title,
        description.trim() || null,
        dueDate ? new Date(dueDate).toISOString() : null,
        startTime || null,
        endTime || null,
        groupId ? parseInt(groupId, 10) : null,
        status || null
      );
      setTitle('');
      setDescription('');
      setDueDate('');
      setStartTime('');
      setEndTime('');
      setGroupId('');
      setStatus('');
      setShowDatePicker(false);
      setCalendarCursor(new Date());
      setShowAdvanced(false);
    } catch {
      // Error is handled by parent useTodos hook state
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="todo-form">
      <div className="todo-form-row">
        <input
          id="new-todo-input"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          className="todo-input"
          maxLength={100}
          disabled={isSubmitting}
          aria-label="New task title"
        />
        <button
          type="button"
          id="toggle-advanced-btn"
          className={`btn-icon-sm ${showAdvanced ? 'active' : ''}`}
          onClick={() => setShowAdvanced((p) => !p)}
          title="More options"
          aria-expanded={showAdvanced}
        >
          ⊕
        </button>
        <button
          id="add-todo-btn"
          type="submit"
          className="btn-primary"
          disabled={isSubmitting || !title.trim()}
        >
          {isSubmitting ? '…' : '+ Add'}
        </button>
      </div>

      {showAdvanced && (
        <div className="todo-form-advanced">
          <div className="todo-form-field">
            <label htmlFor="todo-description" className="form-label">Description</label>
            <input
              id="todo-description"
              type="text"
              className="todo-edit-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={300}
              placeholder="Optional context"
              disabled={isSubmitting}
            />
          </div>

          <div className="todo-form-field">
            <label className="form-label">Due date</label>
            <div className="todo-date-picker-wrap">
              <button
                type="button"
                className="todo-date-trigger"
                onClick={() => setShowDatePicker((prev) => !prev)}
                disabled={isSubmitting}
              >
                {dueDate || 'Pick a date'}
              </button>
              {dueDate && (
                <button
                  type="button"
                  className="todo-date-clear"
                  onClick={handleClearDate}
                  disabled={isSubmitting}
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

          <div className="todo-form-time-grid">
            <div className="todo-form-field">
              <label htmlFor="todo-start-time" className="form-label">Start time</label>
              <select
                id="todo-start-time"
                className="todo-edit-control"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                disabled={isSubmitting}
              >
                <option value="">None</option>
                {TIME_OPTIONS.map((time) => (
                  <option key={`create-start-${time}`} value={time}>{time}</option>
                ))}
              </select>
            </div>

            <div className="todo-form-field">
              <label htmlFor="todo-end-time" className="form-label">End time</label>
              <select
                id="todo-end-time"
                className="todo-edit-control"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                disabled={isSubmitting}
              >
                <option value="">None</option>
                {TIME_OPTIONS.map((time) => (
                  <option key={`create-end-${time}`} value={time}>{time}</option>
                ))}
              </select>
            </div>
          </div>

          {groups.length > 0 && (
            <div className="todo-form-field">
              <label className="form-label">Group</label>
              <div className="todo-choice-grid" role="radiogroup" aria-label="Create todo group">
                <button
                  type="button"
                  className={`todo-choice-btn ${groupId === '' ? 'selected neutral' : 'neutral'}`}
                  onClick={() => setGroupId('')}
                  disabled={isSubmitting}
                >
                  No group
                </button>
                {groups.map((group, index) => (
                  <button
                    type="button"
                    key={group.id}
                    className={`todo-choice-btn group-choice ${groupId === String(group.id) ? 'selected' : ''}`}
                    onClick={() => setGroupId(String(group.id))}
                    style={{ ['--group-color' as string]: `hsl(${(index * 47) % 360}deg 72% 58%)` }}
                    disabled={isSubmitting}
                  >
                    <span className="group-dot" />
                    <span>{group.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="todo-form-field">
            <label className="form-label">Status</label>
            <div className="todo-choice-grid" role="radiogroup" aria-label="Create todo status">
              {STATUS_OPTIONS.map((option) => (
                <button
                  type="button"
                  key={`create-${option.label}`}
                  className={`todo-choice-btn status-choice ${option.className} ${status === option.value ? 'selected' : ''}`}
                  onClick={() => setStatus(option.value as TodoStatus | '')}
                  disabled={isSubmitting}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
