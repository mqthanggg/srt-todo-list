import { IHealthRepository } from '../../repositories/interfaces/IHealthRepository';
import { IHealthService } from '../interfaces/IHealthService';

export class HealthService implements IHealthService {
  constructor(private healthRepository: IHealthRepository) {}

  async checkHealth(): Promise<{ status: string; database: boolean }> {
    const database = await this.healthRepository.checkDatabase();
    return { status: database ? 'ok' : 'degraded', database };
  }
}
