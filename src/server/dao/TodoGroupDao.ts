import { TodoDao } from './TodoDao';

export interface TodoGroupDao {
  id: number;
  name: string;
  description: string | null;
  createdAt: Date;
  completePercentage?: number;
  totalTasks?: number;
  todos?: TodoDao[];
}
