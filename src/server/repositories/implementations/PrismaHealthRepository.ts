import { PrismaClient } from '@prisma/client';
import { IHealthRepository } from '../interfaces/IHealthRepository';

export class PrismaHealthRepository implements IHealthRepository {
  constructor(private prisma: PrismaClient) {}

  async checkDatabase(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
