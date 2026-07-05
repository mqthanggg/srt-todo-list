import { Router } from 'express';
import { TodoController } from '../controllers/TodoController';

export function createTodoRouter(todoController: TodoController): Router {
  const router = Router();

  router.get('/', todoController.getAll);
  router.get('/:id', todoController.getById);
  router.post('/', todoController.create);
  router.put('/:id', todoController.update);
  router.delete('/:id', todoController.delete);

  return router;
}
