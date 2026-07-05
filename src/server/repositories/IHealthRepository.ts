export interface IHealthRepository {
  checkDatabase(): Promise<boolean>;
}
