import { Request, Response } from 'express';
import http2 from 'http2';
import { IHealthService } from '../services/interfaces/IHealthService';

const {
  HTTP_STATUS_OK,
  HTTP_STATUS_SERVICE_UNAVAILABLE,
} = http2.constants;

export class HealthController {
  constructor(private healthService: IHealthService) {}

  checkHealth = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.healthService.checkHealth();

    if (result.database) {
      res.status(HTTP_STATUS_OK).json({ status: 'ok', database: 'connected' });
    } else {
      res.status(HTTP_STATUS_SERVICE_UNAVAILABLE).json({ status: 'error', database: 'disconnected' });
    }
  };
}
