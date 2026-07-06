import { PrismaClient } from '@prisma/client';
import { TodoDao, TodoStatus } from '../../dao/TodoDao';
import { CreateTodoDto, UpdateTodoDto } from '../../dto/TodoDto';
import { ITodoRepository } from '../interfaces/ITodoRepository';
import { computeTodoStatus, resolveDisplayStatus } from '../../services/implementations/TodoStatusService';

export class PrismaTodoRepository implements ITodoRepository {
  constructor(private prisma: PrismaClient) {}

  private extractManualStatus(entity: unknown): TodoStatus | null {
    const value = (entity as { manualStatus?: unknown }).manualStatus;
    return value === 'pending' || value === 'active' || value === 'overdue' || value === 'completed'
      ? value
      : null;
  }

  private extractDescription(entity: unknown): string | null {
    const value = (entity as { description?: unknown }).description;
    return typeof value === 'string' ? value : null;
  }

  async findAll(completedFilter?: boolean): Promise<TodoDao[]> {
    const todos = await this.prisma.todo.findMany({
      where: completedFilter !== undefined ? { completed: completedFilter } : undefined,
      include: { group: true },
      orderBy: { createdAt: 'desc' },
    });

    return todos.map((t) => {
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
        description: this.extractDescription(t),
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
        groupName: t.group?.name ?? null,
      } satisfies TodoDao;
    });
  }

  async findAllPaged(completedFilter?: boolean, offset: number = 0, limit: number = 8): Promise<{ items: TodoDao[]; total: number }> {
    const where = completedFilter !== undefined ? { completed: completedFilter } : undefined;
    const [total, todos] = await this.prisma.$transaction([
      this.prisma.todo.count({ where }),
      this.prisma.todo.findMany({
        where,
        include: { group: true },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
    ]);

    const items = todos.map((t) => {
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
        description: this.extractDescription(t),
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
        groupName: t.group?.name ?? null,
      } satisfies TodoDao;
    });

    return { items, total };
  }

  async findById(id: number): Promise<TodoDao | null> {
    const t = await this.prisma.todo.findUnique({
      where: { id },
      include: { group: true },
    });
    if (!t) return null;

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
      description: this.extractDescription(t),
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
      groupName: t.group?.name ?? null,
    };
  }

  async create(dto: CreateTodoDto): Promise<TodoDao> {
    const t = await this.prisma.todo.create({
      data: {
        title: dto.title,
        description: dto.description ?? null,
        completed: dto.status === 'completed',
        completedAt: dto.status === 'completed' ? new Date() : null,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        startTime: dto.startTime ?? null,
        endTime: dto.endTime ?? null,
        ...(dto.status !== undefined
          ? { manualStatus: dto.status && dto.status !== 'completed' ? dto.status : null }
          : {}),
        groupId: dto.groupId ?? null,
      } as any,
      include: { group: true },
    });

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
      description: this.extractDescription(t),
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
      groupName: t.group?.name ?? null,
    };
  }

  async update(id: number, dto: UpdateTodoDto): Promise<TodoDao> {
    const updateData: Record<string, unknown> = {};
    if (dto.title !== undefined) updateData.title = dto.title;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.completed !== undefined) {
      updateData.completed = dto.completed;
      updateData.completedAt = dto.completed ? new Date() : null;
      if (dto.completed) updateData.manualStatus = null;
    }
    if (dto.dueDate !== undefined) updateData.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    if (dto.startTime !== undefined) updateData.startTime = dto.startTime;
    if (dto.endTime !== undefined) updateData.endTime = dto.endTime;
    if (dto.status !== undefined) {
      if (dto.status === 'completed') {
        updateData.completed = true;
        updateData.completedAt = new Date();
        updateData.manualStatus = null;
      } else if (dto.status === null) {
        updateData.manualStatus = null;
      } else {
        updateData.completed = false;
        updateData.completedAt = null;
        updateData.manualStatus = dto.status;
      }
    }
    if (dto.groupId !== undefined) updateData.groupId = dto.groupId;

    const t = await this.prisma.todo.update({
      where: { id },
      data: updateData as any,
      include: { group: true },
    });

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
      description: this.extractDescription(t),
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
      groupName: t.group?.name ?? null,
    };
  }

  async delete(id: number): Promise<TodoDao> {
    const t = await this.prisma.todo.delete({
      where: { id },
      include: { group: true },
    });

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
      description: this.extractDescription(t),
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
      groupName: t.group?.name ?? null,
    };
  }
}
