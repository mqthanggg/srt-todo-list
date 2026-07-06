import { TodoDao } from '../../dao/TodoDao';
import { CreateTodoDto, UpdateTodoDto } from '../../dto/TodoDto';

export interface TodoListResult {
  items: TodoDao[];
  total: number;
  offset: number;
  limit: number;
  etag: string;
  fromCache: boolean;
}

export interface ITodoService {
  getAllTodos(status?: string, offset?: number, limit?: number): Promise<TodoListResult>;
  getTodoById(id: number): Promise<TodoDao>;
  createTodo(dto: CreateTodoDto): Promise<TodoDao>;
  updateTodo(id: number, dto: UpdateTodoDto): Promise<TodoDao>;
  deleteTodo(id: number): Promise<TodoDao>;
}
