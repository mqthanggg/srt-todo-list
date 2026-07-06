import { TodoDao } from '../../dao/TodoDao';
import { CreateTodoDto, UpdateTodoDto } from '../../dto/TodoDto';
import { ITodoRepository } from '../../repositories/interfaces/ITodoRepository';
import { ITodoService, TodoListResult } from '../interfaces/ITodoService';
import { memoryCache } from '../../utils/MemoryCache';
import { IETagService } from '../interfaces/IETagService';

export class TodoService implements ITodoService {
  constructor(private todoRepository: ITodoRepository, private etagService: IETagService) {}

  async getAllTodos(status?: string, offset?: number, limit?: number): Promise<TodoListResult> {
    const hasPagination = offset !== undefined || limit !== undefined;
    const safeOffset = Math.max(offset ?? 0, 0);
    const safeLimit = Math.min(Math.max(limit ?? 8, 1), 8);
    const cacheKey = hasPagination
      ? `todos:status:${status ?? 'all'}:offset:${safeOffset}:limit:${safeLimit}`
      : `todos:status:${status ?? 'all'}`;
    const cached = memoryCache.get<Omit<TodoListResult, 'fromCache'>>(cacheKey);
    if (cached) {
      return {
        ...cached,
        fromCache: true,
      };
    }

    let completedFilter: boolean | undefined;
    if (status === 'completed') completedFilter = true;
    else if (status === 'incomplete') completedFilter = false;

    let items: TodoDao[];
    let total: number;

    if (hasPagination) {
      const paged = await this.todoRepository.findAllPaged(completedFilter, safeOffset, safeLimit);
      items = paged.items;
      total = paged.total;
    } else {
      items = await this.todoRepository.findAll(completedFilter);
      total = items.length;
    }

    const payloadForTag = { items, total, offset: safeOffset, limit: safeLimit, status: status ?? 'all' };
    const result: Omit<TodoListResult, 'fromCache'> = {
      items,
      total,
      offset: safeOffset,
      limit: safeLimit,
      etag: this.etagService.buildEtag(payloadForTag),
    };

    memoryCache.set(cacheKey, result);
    return {
      ...result,
      fromCache: false,
    };
  }

  async getTodoById(id: number): Promise<TodoDao> {
    const cacheKey = `todos:id:${id}`;
    const cached = memoryCache.get<TodoDao>(cacheKey);
    if (cached) return cached;

    const todo = await this.todoRepository.findById(id);
    if (!todo) throw new Error(`Todo with ID ${id} not found`);
    memoryCache.set(cacheKey, todo);
    return todo;
  }

  async createTodo(dto: CreateTodoDto): Promise<TodoDao> {
    if (!dto.title.trim()) throw new Error('Todo title cannot be empty');
    const todo = await this.todoRepository.create(dto);
    memoryCache.invalidate('todos:');
    memoryCache.invalidate('groups:');
    return todo;
  }

  async updateTodo(id: number, dto: UpdateTodoDto): Promise<TodoDao> {
    await this.getTodoById(id);
    const todo = await this.todoRepository.update(id, dto);
    memoryCache.invalidate('todos:');
    memoryCache.invalidate('groups:');
    return todo;
  }

  async deleteTodo(id: number): Promise<TodoDao> {
    await this.getTodoById(id);
    const todo = await this.todoRepository.delete(id);
    memoryCache.invalidate('todos:');
    memoryCache.invalidate('groups:');
    return todo;
  }
}
