import { PrismaClient } from '@prisma/client';
import { TodoDao } from '../dao/TodoDao';
import { UpdateTodoDto } from '../dto/TodoDto';
import { ITodoRepository } from './ITodoRepository';

export class PrismaTodoRepository implements ITodoRepository {
  constructor(private prisma: PrismaClient) {}

  async findAll(completedFilter?: boolean): Promise<TodoDao[]> {
    if (completedFilter !== undefined) {
      return this.prisma.todo.findMany({
        where: { completed: completedFilter },
        orderBy: { createdAt: 'desc' },
      });
    }
    return this.prisma.todo.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: number): Promise<TodoDao | null> {
    return this.prisma.todo.findUnique({
      where: { id },
    });
  }

  async create(title: string): Promise<TodoDao> {
    return this.prisma.todo.create({
      data: { title },
    });
  }

  async update(id: number, data: UpdateTodoDto): Promise<TodoDao> {
    return this.prisma.todo.update({
      where: { id },
      data,
    });
  }

  async delete(id: number): Promise<TodoDao> {
    return this.prisma.todo.delete({
      where: { id },
    });
  }
}
