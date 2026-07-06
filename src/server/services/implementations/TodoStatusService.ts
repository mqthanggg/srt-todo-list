import { TodoStatus } from '../../dao/TodoDao';

export function computeTodoStatus(todo: {
  completed: boolean;
  completedAt: Date | null;
  dueDate: Date | null;
  startTime?: string | null;
  endTime?: string | null;
}): TodoStatus {
  if (todo.completed || todo.completedAt) return 'completed';
  if (!todo.dueDate) return 'pending';

  const parseTime = (time: string): [number, number] => {
    const [hours, minutes] = time.split(':').map(Number);
    return [hours, minutes];
  };

  const dueMoment = new Date(todo.dueDate);
  if (todo.endTime) {
    const [h, m] = parseTime(todo.endTime);
    dueMoment.setHours(h, m, 0, 0);
  } else {
    dueMoment.setHours(23, 59, 59, 999);
  }

  const now = new Date();
  if (dueMoment < now) return 'overdue';

  const isDueToday =
    todo.dueDate.getFullYear() === now.getFullYear() &&
    todo.dueDate.getMonth() === now.getMonth() &&
    todo.dueDate.getDate() === now.getDate();

  if (!isDueToday) return 'pending';

  if (todo.startTime) {
    const startMoment = new Date(todo.dueDate);
    const [h, m] = parseTime(todo.startTime);
    startMoment.setHours(h, m, 0, 0);
    return now >= startMoment ? 'active' : 'pending';
  }

  return 'pending';
}

export function resolveDisplayStatus(status: TodoStatus, manualStatus: TodoStatus | null): TodoStatus {
  return manualStatus ?? status;
}
