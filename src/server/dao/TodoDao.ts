export type TodoStatus = 'pending' | 'active' | 'overdue' | 'completed';

export interface TodoDao {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  // Computed status from dueDate/time/completion.
  status: TodoStatus;
  // Optional user override; when set it takes precedence for display.
  manualStatus: TodoStatus | null;
  // Final status to present in UI.
  displayStatus: TodoStatus;
  createdAt: Date;
  dueDate: Date | null;
  completedAt: Date | null;
  startTime: string | null;   // HH:mm
  endTime: string | null;     // HH:mm
  groupId: number | null;
  groupName: string | null;
}
