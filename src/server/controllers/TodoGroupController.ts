import { Request, Response } from 'express';
import http2 from 'http2';
import { ITodoGroupService } from '../services/interfaces/ITodoGroupService';
import { CreateTodoGroupSchema, UpdateTodoGroupSchema } from '../dto/TodoDto';

const {
  HTTP_STATUS_OK,
  HTTP_STATUS_NOT_MODIFIED,
  HTTP_STATUS_CREATED,
  HTTP_STATUS_BAD_REQUEST,
  HTTP_STATUS_NOT_FOUND,
  HTTP_STATUS_INTERNAL_SERVER_ERROR,
} = http2.constants;

export class TodoGroupController {
  constructor(private todoGroupService: ITodoGroupService) {}

  getAll = async (_req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.todoGroupService.getAllGroups();
      res.setHeader('ETag', result.etag);
      res.setHeader('Cache-Control', 'private, max-age=0, must-revalidate');

      const ifNoneMatch = _req.header('if-none-match');
      if (result.fromCache && ifNoneMatch === result.etag) {
        res.status(HTTP_STATUS_NOT_MODIFIED).end();
        return;
      }

      res.status(HTTP_STATUS_OK).json(result.items);
    } catch (error: any) {
      res.status(HTTP_STATUS_INTERNAL_SERVER_ERROR).json({ error: error.message });
    }
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(HTTP_STATUS_BAD_REQUEST).json({ error: 'Invalid ID parameter' });
        return;
      }
      const group = await this.todoGroupService.getGroupById(id);
      res.status(HTTP_STATUS_OK).json(group);
    } catch (error: any) {
      res.status(HTTP_STATUS_NOT_FOUND).json({ error: error.message });
    }
  };

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const parseResult = CreateTodoGroupSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(HTTP_STATUS_BAD_REQUEST).json({ error: parseResult.error.format() });
        return;
      }
      const group = await this.todoGroupService.createGroup(parseResult.data);
      res.status(HTTP_STATUS_CREATED).json(group);
    } catch (error: any) {
      res.status(HTTP_STATUS_BAD_REQUEST).json({ error: error.message });
    }
  };

  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(HTTP_STATUS_BAD_REQUEST).json({ error: 'Invalid ID parameter' });
        return;
      }
      const parseResult = UpdateTodoGroupSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(HTTP_STATUS_BAD_REQUEST).json({ error: parseResult.error.format() });
        return;
      }
      const group = await this.todoGroupService.updateGroup(id, parseResult.data);
      res.status(HTTP_STATUS_OK).json(group);
    } catch (error: any) {
      res.status(HTTP_STATUS_BAD_REQUEST).json({ error: error.message });
    }
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(HTTP_STATUS_BAD_REQUEST).json({ error: 'Invalid ID parameter' });
        return;
      }
      const group = await this.todoGroupService.deleteGroup(id);
      res.status(HTTP_STATUS_OK).json(group);
    } catch (error: any) {
      res.status(HTTP_STATUS_BAD_REQUEST).json({ error: error.message });
    }
  };
}
