import { z } from 'zod';
import { TodoStatus } from '../dao/TodoDao';

// HH:mm format regex
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
const TodoStatusSchema = z.enum(['pending', 'active', 'overdue', 'completed']);

const isFutureOrPresentDueDate = (value: string): boolean => {
  const inputDate = new Date(value);
  if (Number.isNaN(inputDate.getTime())) return false;
  return inputDate.getTime() >= Date.now();
};

const isTimeRangeValid = (startTime?: string | null, endTime?: string | null): boolean => {
  if (!startTime || !endTime) return true;
  return startTime < endTime;
};

export const CreateTodoSchema = z.object({
  title: z.string().min(1, 'Todo title cannot be empty').max(100, 'Todo title cannot exceed 100 characters'),
  description: z.string().max(300, 'Description cannot exceed 300 characters').nullable().optional(),
  dueDate: z
    .string()
    .datetime({ offset: true })
    .refine((value) => isFutureOrPresentDueDate(value), 'Due date must be in the present or future')
    .nullable()
    .optional(),
  startTime: z.string().regex(timeRegex, 'Start time must be in HH:mm format').nullable().optional(),
  endTime: z.string().regex(timeRegex, 'End time must be in HH:mm format').nullable().optional(),
  status: TodoStatusSchema.nullable().optional(),
  groupId: z.number().int().positive().nullable().optional(),
}).refine((data) => isTimeRangeValid(data.startTime, data.endTime), {
  message: 'End time must be later than start time',
  path: ['endTime'],
});

export type CreateTodoDto = z.infer<typeof CreateTodoSchema>;

export const UpdateTodoSchema = z.object({
  title: z.string().min(1, 'Todo title cannot be empty').max(100, 'Todo title cannot exceed 100 characters').optional(),
  description: z.string().max(300, 'Description cannot exceed 300 characters').nullable().optional(),
  completed: z.boolean().optional(),
  dueDate: z
    .string()
    .datetime({ offset: true })
    .refine((value) => isFutureOrPresentDueDate(value), 'Due date must be in the present or future')
    .nullable()
    .optional(),
  startTime: z.string().regex(timeRegex, 'Start time must be in HH:mm format').nullable().optional(),
  endTime: z.string().regex(timeRegex, 'End time must be in HH:mm format').nullable().optional(),
  status: TodoStatusSchema.nullable().optional(),
  groupId: z.number().int().positive().nullable().optional(),
}).refine((data) => isTimeRangeValid(data.startTime, data.endTime), {
  message: 'End time must be later than start time',
  path: ['endTime'],
});

export type UpdateTodoDto = z.infer<typeof UpdateTodoSchema>;

export interface TodoResponseDto {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  status: TodoStatus;
  manualStatus: TodoStatus | null;
  displayStatus: TodoStatus;
  createdAt: string;
  dueDate: string | null;
  completedAt: string | null;
  startTime: string | null;
  endTime: string | null;
  groupId: number | null;
  groupName: string | null;
}

// TodoGroup Schemas and DTOs
export const CreateTodoGroupSchema = z.object({
  name: z.string().min(1, 'Group name cannot be empty').max(50, 'Group name cannot exceed 50 characters'),
  description: z.string().max(200, 'Description cannot exceed 200 characters').nullable().optional(),
});

export type CreateTodoGroupDto = z.infer<typeof CreateTodoGroupSchema>;

export const UpdateTodoGroupSchema = z.object({
  name: z.string().min(1, 'Group name cannot be empty').max(50, 'Group name cannot exceed 50 characters').optional(),
  description: z.string().max(200, 'Description cannot exceed 200 characters').nullable().optional(),
});

export type UpdateTodoGroupDto = z.infer<typeof UpdateTodoGroupSchema>;

export interface TodoGroupResponseDto {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
  completePercentage: number;
  totalTasks: number;
  todos?: TodoResponseDto[];
}
