import express from 'express';
import { PrismaClient } from '@prisma/client';
import { PrismaTodoRepository } from './repositories/PrismaTodoRepository';
import { TodoService } from './services/TodoService';
import { TodoController } from './controllers/TodoController';
import { createTodoRouter } from './routers/TodoRouter';
import { PrismaHealthRepository } from './repositories/PrismaHealthRepository';
import { HealthService } from './services/HealthService';
import { HealthController } from './controllers/HealthController';
import { createHealthRouter } from './routers/HealthRouter';

const app = express();
app.use(express.json());

// Initialize Prisma Client
const prismaClient = new PrismaClient();

// Dependency Injection: Todos
const todoRepository = new PrismaTodoRepository(prismaClient);
const todoService = new TodoService(todoRepository);
const todoController = new TodoController(todoService);
const todoRouter = createTodoRouter(todoController);

// Dependency Injection: Health check
const healthRepository = new PrismaHealthRepository(prismaClient);
const healthService = new HealthService(healthRepository);
const healthController = new HealthController(healthService);
const healthRouter = createHealthRouter(healthController);

// Mount routers
app.use('/api/todos', todoRouter);
app.use('/api/health', healthRouter);

export default app;
