import { PrismaClient } from '@prisma/client';
import { TodoGroupDao } from '../../dao/TodoGroupDao';
import { TodoStatus } from '../../dao/TodoDao';
import { CreateTodoGroupDto, UpdateTodoGroupDto } from '../../dto/TodoDto';
import { ITodoGroupRepository } from '../interfaces/ITodoGroupRepository';
import { computeTodoStatus, resolveDisplayStatus } from '../../services/implementations/TodoStatusService';

export class PrismaTodoGroupRepository implements ITodoGroupRepository {
  constructor(private prisma: PrismaClient) {}

  private extractManualStatus(entity: unknown): TodoStatus | null {
    const value = (entity as { manualStatus?: unknown }).manualStatus;
    return value === 'pending' || value === 'active' || value === 'overdue' || value === 'completed'
      ? value
      : null;
  }

  private mapGroup(g: any): TodoGroupDao {
    return {
      id: g.id,
      name: g.name,
      description: g.description,
      createdAt: g.createdAt,
      todos: (g.todos ?? []).map((t: any) => {
        const computedStatus = computeTodoStatus({
          completed: t.completed,
          completedAt: t.completedAt,
          dueDate: t.dueDate,
          startTime: t.startTime,
          endTime: t.endTime,
        });
        const manualStatus = this.extractManualStatus(t);
        return {
          id: t.id,
          title: t.title,
          description: typeof t.description === 'string' ? t.description : null,
          completed: t.completed,
          status: computedStatus,
          manualStatus,
          displayStatus: resolveDisplayStatus(computedStatus, manualStatus),
          createdAt: t.createdAt,
          dueDate: t.dueDate,
          completedAt: t.completedAt,
          startTime: t.startTime,
          endTime: t.endTime,
          groupId: t.groupId,
          groupName: g.name,
        };
      }),
    };
  }

  async findAll(): Promise<TodoGroupDao[]> {
    const groups = await this.prisma.todoGroup.findMany({
      include: { todos: true },
      orderBy: { createdAt: 'desc' },
    });
    return groups.map((g) => this.mapGroup(g));
  }

  async findById(id: number): Promise<TodoGroupDao | null> {
    const g = await this.prisma.todoGroup.findUnique({
      where: { id },
      include: { todos: true },
    });
    return g ? this.mapGroup(g) : null;
  }

  async create(dto: CreateTodoGroupDto): Promise<TodoGroupDao> {
    const g = await this.prisma.todoGroup.create({
      data: { name: dto.name, description: dto.description ?? null },
      include: { todos: true },
    });
    return this.mapGroup(g);
  }

  async update(id: number, dto: UpdateTodoGroupDto): Promise<TodoGroupDao> {
    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.description !== undefined) data.description = dto.description;

    const g = await this.prisma.todoGroup.update({
      where: { id },
      data,
      include: { todos: true },
    });
    return this.mapGroup(g);
  }

  async delete(id: number): Promise<TodoGroupDao> {
    const g = await this.prisma.todoGroup.delete({
      where: { id },
      include: { todos: true },
    });
    return this.mapGroup(g);
  }
}
