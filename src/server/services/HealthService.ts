import { IHealthRepository } from '../repositories/IHealthRepository';
import { IHealthService } from './IHealthService';

export class HealthService implements IHealthService {
  constructor(private healthRepository: IHealthRepository) {}

  async isHealthy(): Promise<boolean> {
    return this.healthRepository.checkDatabase();
  }
}
