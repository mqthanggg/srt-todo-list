export type TodoStatus = 'pending' | 'active' | 'overdue' | 'completed';

export interface TodoUpdateInput {
  title: string;
  description: string | null;
  dueDate: string | null;
  startTime: string | null;
  endTime: string | null;
  groupId: number | null;
  status: TodoStatus | null;
}

export interface Todo {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  // Computed status from system logic.
  status: TodoStatus;
  // Optional user-provided override.
  manualStatus: TodoStatus | null;
  // Final status intended for UI display.
  displayStatus: TodoStatus;
  createdAt: string;
  dueDate: string | null;
  completedAt: string | null;
  startTime: string | null;   // HH:mm
  endTime: string | null;     // HH:mm
  groupId: number | null;
  groupName: string | null;
}

export interface CalendarFocusRequest {
  todoId: number;
  dateIso: string;
  time: string | null;
}

export interface TodoGroup {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
  completePercentage: number;
  totalTasks: number;
  todos?: Todo[];
}
