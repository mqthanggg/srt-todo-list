export interface IHealthService {
  isHealthy(): Promise<boolean>;
}
