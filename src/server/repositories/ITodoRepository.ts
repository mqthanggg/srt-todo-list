import { TodoDao } from '../dao/TodoDao';
import { UpdateTodoDto } from '../dto/TodoDto';

export interface ITodoRepository {
  findAll(completedFilter?: boolean): Promise<TodoDao[]>;
  findById(id: number): Promise<TodoDao | null>;
  create(title: string): Promise<TodoDao>;
  update(id: number, data: UpdateTodoDto): Promise<TodoDao>;
  delete(id: number): Promise<TodoDao>;
}
