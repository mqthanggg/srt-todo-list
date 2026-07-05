import { TodoDao } from '../dao/TodoDao';
import { CreateTodoDto, UpdateTodoDto } from '../dto/TodoDto';
import { ITodoRepository } from '../repositories/ITodoRepository';
import { ITodoService } from './ITodoService';

export class TodoService implements ITodoService {
  constructor(private todoRepository: ITodoRepository) {}

  async getAllTodos(status?: string): Promise<TodoDao[]> {
    let completedFilter: boolean | undefined = undefined;

    if (status === 'completed') {
      completedFilter = true;
    } else if (status === 'incomplete') {
      completedFilter = false;
    }

    return this.todoRepository.findAll(completedFilter);
  }

  async getTodoById(id: number): Promise<TodoDao> {
    const todo = await this.todoRepository.findById(id);
    if (!todo) {
      throw new Error(`Todo with ID ${id} not found`);
    }
    return todo;
  }

  async createTodo(dto: CreateTodoDto): Promise<TodoDao> {
    const title = dto.title.trim();
    if (!title) {
      throw new Error('Todo title cannot be empty');
    }
    return this.todoRepository.create(title);
  }

  async updateTodo(id: number, dto: UpdateTodoDto): Promise<TodoDao> {
    // Validate existence
    await this.getTodoById(id);

    const updateData: { title?: string; completed?: boolean } = {};
    if (dto.title !== undefined) {
      const trimmedTitle = dto.title.trim();
      if (!trimmedTitle) {
        throw new Error('Todo title cannot be empty');
      }
      updateData.title = trimmedTitle;
    }
    if (dto.completed !== undefined) {
      updateData.completed = dto.completed;
    }

    return this.todoRepository.update(id, updateData);
  }

  async deleteTodo(id: number): Promise<TodoDao> {
    // Validate existence
    await this.getTodoById(id);
    return this.todoRepository.delete(id);
  }
}
