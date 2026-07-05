import { TodoDao } from '../dao/TodoDao';
import { CreateTodoDto, UpdateTodoDto } from '../dto/TodoDto';

export interface ITodoService {
  getAllTodos(status?: string): Promise<TodoDao[]>;
  getTodoById(id: number): Promise<TodoDao>;
  createTodo(dto: CreateTodoDto): Promise<TodoDao>;
  updateTodo(id: number, dto: UpdateTodoDto): Promise<TodoDao>;
  deleteTodo(id: number): Promise<TodoDao>;
}
