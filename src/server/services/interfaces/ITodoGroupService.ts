import { TodoGroupDao } from '../../dao/TodoGroupDao';
import { CreateTodoGroupDto, UpdateTodoGroupDto } from '../../dto/TodoDto';

export interface TodoGroupListResult {
  items: TodoGroupDao[];
  etag: string;
  fromCache: boolean;
}

export interface ITodoGroupService {
  getAllGroups(): Promise<TodoGroupListResult>;
  getGroupById(id: number): Promise<TodoGroupDao>;
  createGroup(dto: CreateTodoGroupDto): Promise<TodoGroupDao>;
  updateGroup(id: number, dto: UpdateTodoGroupDto): Promise<TodoGroupDao>;
  deleteGroup(id: number): Promise<TodoGroupDao>;
}
