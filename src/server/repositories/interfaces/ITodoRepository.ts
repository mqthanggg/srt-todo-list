import { TodoDao } from '../../dao/TodoDao';
import { CreateTodoDto, UpdateTodoDto } from '../../dto/TodoDto';

export interface ITodoRepository {
  findAll(completedFilter?: boolean): Promise<TodoDao[]>;
  findAllPaged(completedFilter?: boolean, offset?: number, limit?: number): Promise<{ items: TodoDao[]; total: number }>;
  findById(id: number): Promise<TodoDao | null>;
  create(dto: CreateTodoDto): Promise<TodoDao>;
  update(id: number, data: UpdateTodoDto): Promise<TodoDao>;
  delete(id: number): Promise<TodoDao>;
}
