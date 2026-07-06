import { Router } from 'express';
import { TodoGroupController } from '../controllers/TodoGroupController';

export function createTodoGroupRouter(todoGroupController: TodoGroupController): Router {
  const router = Router();

  router.get('/', todoGroupController.getAll);
  router.get('/:id', todoGroupController.getById);
  router.post('/', todoGroupController.create);
  router.put('/:id', todoGroupController.update);
  router.delete('/:id', todoGroupController.delete);

  return router;
}
