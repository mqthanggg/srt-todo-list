import { TodoGroupDao } from '../../dao/TodoGroupDao';
import { CreateTodoGroupDto, UpdateTodoGroupDto } from '../../dto/TodoDto';
import { ITodoGroupRepository } from '../../repositories/interfaces/ITodoGroupRepository';
import { ITodoGroupService, TodoGroupListResult } from '../interfaces/ITodoGroupService';
import { memoryCache } from '../../utils/MemoryCache';
import { IETagService } from '../interfaces/IETagService';

export class TodoGroupService implements ITodoGroupService {
  constructor(private todoGroupRepository: ITodoGroupRepository, private etagService: IETagService) {}

  private calculateMetrics(group: TodoGroupDao): TodoGroupDao {
    const todos = group.todos ?? [];
    const totalTasks = todos.length;
    const completedTasks = todos.filter((t) => t.completed).length;
    const completePercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    return { ...group, totalTasks, completePercentage };
  }

  async getAllGroups(): Promise<TodoGroupListResult> {
    const cacheKey = 'groups:all';
    const cached = memoryCache.get<Omit<TodoGroupListResult, 'fromCache'>>(cacheKey);
    if (cached) {
      return {
        ...cached,
        fromCache: true,
      };
    }

    const groups = await this.todoGroupRepository.findAll();
    const items = groups.map((g) => this.calculateMetrics(g));
    const result: Omit<TodoGroupListResult, 'fromCache'> = {
      items,
      etag: this.etagService.buildEtag(items),
    };
    memoryCache.set(cacheKey, result);
    return {
      ...result,
      fromCache: false,
    };
  }

  async getGroupById(id: number): Promise<TodoGroupDao> {
    const cacheKey = `groups:id:${id}`;
    const cached = memoryCache.get<TodoGroupDao>(cacheKey);
    if (cached) return cached;

    const group = await this.todoGroupRepository.findById(id);
    if (!group) throw new Error(`Todo group with ID ${id} not found`);
    const result = this.calculateMetrics(group);
    memoryCache.set(cacheKey, result);
    return result;
  }

  async createGroup(dto: CreateTodoGroupDto): Promise<TodoGroupDao> {
    const group = await this.todoGroupRepository.create(dto);
    memoryCache.invalidate('groups:');
    return this.calculateMetrics(group);
  }

  async updateGroup(id: number, dto: UpdateTodoGroupDto): Promise<TodoGroupDao> {
    await this.getGroupById(id);
    const group = await this.todoGroupRepository.update(id, dto);
    memoryCache.invalidate('groups:');
    memoryCache.invalidate('todos:');
    return this.calculateMetrics(group);
  }

  async deleteGroup(id: number): Promise<TodoGroupDao> {
    await this.getGroupById(id);
    const group = await this.todoGroupRepository.delete(id);
    memoryCache.invalidate('groups:');
    memoryCache.invalidate('todos:');
    return this.calculateMetrics(group);
  }
}
