import { z } from 'zod';

export const CreateTodoSchema = z.object({
  title: z.string().min(1, 'Todo title cannot be empty').max(100, 'Todo title cannot exceed 100 characters'),
});

export type CreateTodoDto = z.infer<typeof CreateTodoSchema>;

export const UpdateTodoSchema = z.object({
  title: z.string().min(1, 'Todo title cannot be empty').max(100, 'Todo title cannot exceed 100 characters').optional(),
  completed: z.boolean().optional(),
});

export type UpdateTodoDto = z.infer<typeof UpdateTodoSchema>;

export interface TodoResponseDto {
  id: number;
  title: string;
  completed: boolean;
  createdAt: Date;
}
