import express from 'express';
import { PrismaClient } from '@prisma/client';

// Repositories
import { PrismaTodoRepository } from './repositories/implementations/PrismaTodoRepository';
import { PrismaTodoGroupRepository } from './repositories/implementations/PrismaTodoGroupRepository';
import { PrismaHealthRepository } from './repositories/implementations/PrismaHealthRepository';

// Services
import { TodoService } from './services/implementations/TodoService';
import { TodoGroupService } from './services/implementations/TodoGroupService';
import { ETagService } from './services/implementations/ETagService';
import { HealthService } from './services/implementations/HealthService';

// Controllers
import { TodoController } from './controllers/TodoController';
import { TodoGroupController } from './controllers/TodoGroupController';
import { HealthController } from './controllers/HealthController';

// Routers
import { createTodoRouter } from './routers/TodoRouter';
import { createTodoGroupRouter } from './routers/TodoGroupRouter';
import { createHealthRouter } from './routers/HealthRouter';

const app = express();
app.use(express.json());

// Initialize Prisma Client (single shared instance)
const prismaClient = new PrismaClient();

// Dependency Injection: Todos
const todoRepository = new PrismaTodoRepository(prismaClient);
const etagService = new ETagService();
const todoService = new TodoService(todoRepository, etagService);
const todoController = new TodoController(todoService);
const todoRouter = createTodoRouter(todoController);

// Dependency Injection: Groups
const todoGroupRepository = new PrismaTodoGroupRepository(prismaClient);
const todoGroupService = new TodoGroupService(todoGroupRepository, etagService);
const todoGroupController = new TodoGroupController(todoGroupService);
const todoGroupRouter = createTodoGroupRouter(todoGroupController);

// Dependency Injection: Health check
const healthRepository = new PrismaHealthRepository(prismaClient);
const healthService = new HealthService(healthRepository);
const healthController = new HealthController(healthService);
const healthRouter = createHealthRouter(healthController);

// Mount routers
app.use('/api/todos', todoRouter);
app.use('/api/groups', todoGroupRouter);
app.use('/api/health', healthRouter);

export default app;
