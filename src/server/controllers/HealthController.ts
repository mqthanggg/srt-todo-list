import { Request, Response } from 'express';
import http2 from 'http2';
import { IHealthService } from '../services/IHealthService';

const {
  HTTP_STATUS_OK,
  HTTP_STATUS_SERVICE_UNAVAILABLE,
} = http2.constants;

export class HealthController {
  constructor(private healthService: IHealthService) {}

  checkHealth = async (_req: Request, res: Response): Promise<void> => {
    const isDbConnected = await this.healthService.isHealthy();

    if (isDbConnected) {
      res.status(HTTP_STATUS_OK).json({ status: 'ok', database: 'connected' });
    } else {
      res.status(HTTP_STATUS_SERVICE_UNAVAILABLE).json({ status: 'error', database: 'disconnected' });
    }
  };
}
