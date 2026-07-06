import { Request, Response } from 'express';
import http2 from 'http2';
import { ITodoService } from '../services/interfaces/ITodoService';
import { CreateTodoSchema, UpdateTodoSchema } from '../dto/TodoDto';

const {
  HTTP_STATUS_OK,
  HTTP_STATUS_NOT_MODIFIED,
  HTTP_STATUS_CREATED,
  HTTP_STATUS_BAD_REQUEST,
  HTTP_STATUS_NOT_FOUND,
  HTTP_STATUS_INTERNAL_SERVER_ERROR,
} = http2.constants;

export class TodoController {
  constructor(private todoService: ITodoService) {}

  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const status = req.query.status as string | undefined;
      const offsetRaw = req.query.offset as string | undefined;
      const limitRaw = req.query.limit as string | undefined;
      const offset = offsetRaw !== undefined ? parseInt(offsetRaw, 10) : undefined;
      const limit = limitRaw !== undefined ? parseInt(limitRaw, 10) : undefined;

      if ((offsetRaw !== undefined && Number.isNaN(offset)) || (limitRaw !== undefined && Number.isNaN(limit))) {
        res.status(HTTP_STATUS_BAD_REQUEST).json({ error: 'Invalid pagination query parameters' });
        return;
      }

      const result = await this.todoService.getAllTodos(status, offset, limit);
      res.setHeader('ETag', result.etag);
      res.setHeader('Cache-Control', 'private, max-age=0, must-revalidate');

      const ifNoneMatch = req.header('if-none-match');
      if (result.fromCache && ifNoneMatch === result.etag) {
        res.status(HTTP_STATUS_NOT_MODIFIED).end();
        return;
      }

      if (offset !== undefined || limit !== undefined) {
        res.status(HTTP_STATUS_OK).json({
          items: result.items,
          total: result.total,
          offset: result.offset,
          limit: result.limit,
        });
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
      const todo = await this.todoService.getTodoById(id);
      res.status(HTTP_STATUS_OK).json(todo);
    } catch (error: any) {
      res.status(HTTP_STATUS_NOT_FOUND).json({ error: error.message });
    }
  };

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const parseResult = CreateTodoSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(HTTP_STATUS_BAD_REQUEST).json({ error: parseResult.error.format() });
        return;
      }
      const todo = await this.todoService.createTodo(parseResult.data);
      res.status(HTTP_STATUS_CREATED).json(todo);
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
      const parseResult = UpdateTodoSchema.safeParse(req.body);
      if (!parseResult.success) {
        res.status(HTTP_STATUS_BAD_REQUEST).json({ error: parseResult.error.format() });
        return;
      }
      const todo = await this.todoService.updateTodo(id, parseResult.data);
      res.status(HTTP_STATUS_OK).json(todo);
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
      const todo = await this.todoService.deleteTodo(id);
      res.status(HTTP_STATUS_OK).json(todo);
    } catch (error: any) {
      res.status(HTTP_STATUS_BAD_REQUEST).json({ error: error.message });
    }
  };
}
