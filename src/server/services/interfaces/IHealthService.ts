export interface IHealthService {
  checkHealth(): Promise<{ status: string; database: boolean }>;
}
