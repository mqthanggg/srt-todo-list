import { TodoGroupDao } from '../../dao/TodoGroupDao';
import { CreateTodoGroupDto, UpdateTodoGroupDto } from '../../dto/TodoDto';

export interface ITodoGroupRepository {
  findAll(): Promise<TodoGroupDao[]>;
  findById(id: number): Promise<TodoGroupDao | null>;
  create(dto: CreateTodoGroupDto): Promise<TodoGroupDao>;
  update(id: number, dto: UpdateTodoGroupDto): Promise<TodoGroupDao>;
  delete(id: number): Promise<TodoGroupDao>;
}
