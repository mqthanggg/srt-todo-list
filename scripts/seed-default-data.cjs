const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

function buildDate(daysAhead, hours, minutes) {
  const date = new Date();
  date.setSeconds(0, 0);
  date.setDate(date.getDate() + daysAhead);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

async function ensureGroup(name, description) {
  const existing = await prisma.todoGroup.findFirst({ where: { name } });
  if (existing) return existing;
  return prisma.todoGroup.create({ data: { name, description } });
}

async function ensureTodo(data) {
  const existing = await prisma.todo.findFirst({ where: { title: data.title } });
  if (existing) return { created: false };
  await prisma.todo.create({ data });
  return { created: true };
}

async function main() {
  const groups = {
    work: await ensureGroup('Work Ops', 'Workstreams, meetings, and execution.'),
    product: await ensureGroup('Product Craft', 'Product planning and design tasks.'),
    learning: await ensureGroup('Learning Loop', 'Reading and training tasks.'),
    health: await ensureGroup('Health Routine', 'Wellness and habit tasks.'),
  };

  const todos = [
    {
      title: 'Archive last-week incident notes',
      description: 'Close out notes from the previous release and tag follow-up owners.',
      dueDate: buildDate(-6, 10, 0),
      startTime: '10:00',
      endTime: '10:45',
      groupId: groups.work.id,
      completed: true,
      completedAt: buildDate(-6, 10, 35),
    },
    {
      title: 'Review overdue UI polish backlog',
      description: 'Sort visual regressions by user impact before planning.',
      dueDate: buildDate(-6, 15, 0),
      startTime: '15:00',
      endTime: '15:50',
      groupId: groups.product.id,
      completed: false,
    },
    {
      title: 'Summarize Monday learning notes',
      description: 'Turn reading notes into short reusable bullets.',
      dueDate: buildDate(-5, 20, 0),
      startTime: '20:00',
      endTime: '20:30',
      groupId: groups.learning.id,
      completed: true,
      completedAt: buildDate(-5, 20, 20),
    },
    {
      title: 'Backfill hydration habit tracker',
      description: 'Record missed wellness entries from the previous day.',
      dueDate: buildDate(-4, 7, 30),
      startTime: '07:30',
      endTime: '07:45',
      groupId: groups.health.id,
      completed: true,
      completedAt: buildDate(-4, 7, 42),
    },
    {
      title: 'Draft API cache validation checklist',
      description: 'Write checks for ETag freshness, pagination keys, and mutation invalidation.',
      dueDate: buildDate(-4, 11, 0),
      startTime: '11:00',
      endTime: '11:45',
      groupId: groups.work.id,
      completed: false,
    },
    {
      title: 'Compare dashboard metric colors',
      description: 'Verify each status card stays readable in both themes.',
      dueDate: buildDate(-3, 14, 0),
      startTime: '14:00',
      endTime: '14:35',
      groupId: groups.product.id,
      completed: true,
      completedAt: buildDate(-3, 14, 30),
    },
    {
      title: 'Practice keyboard-driven todo edits',
      description: 'Run through title, group, status, and time edit flows.',
      dueDate: buildDate(-2, 16, 0),
      startTime: '16:00',
      endTime: '16:45',
      groupId: groups.learning.id,
      completed: false,
    },
    {
      title: 'Plan recovery walk after work',
      description: 'Block a short walk to keep the day from collapsing into chair mode.',
      dueDate: buildDate(-1, 18, 0),
      startTime: '18:00',
      endTime: '18:30',
      groupId: groups.health.id,
      completed: true,
      completedAt: buildDate(-1, 18, 28),
    },
    {
      title: 'Audit search empty-state copy',
      description: 'Check that filtered and searched task lists explain empty results clearly.',
      dueDate: buildDate(-1, 21, 0),
      startTime: '21:00',
      endTime: '21:25',
      groupId: groups.product.id,
      completed: false,
    },
    {
      title: 'Sync release blockers with backend team',
      description: 'Prepare a concise blocker list and assign owners before standup.',
      dueDate: buildDate(1, 9, 0),
      startTime: '09:00',
      endTime: '09:45',
      groupId: groups.work.id,
      manualStatus: 'active',
      completed: false,
    },
    {
      title: 'Design review: dashboard trend interactions',
      description: 'Validate chart readability and click-through behavior for Today tasks.',
      dueDate: buildDate(1, 14, 0),
      startTime: '14:00',
      endTime: '15:00',
      groupId: groups.product.id,
      completed: false,
    },
    {
      title: 'Write migration notes for description field',
      description: 'Document schema and DTO mapping updates for future contributors.',
      dueDate: buildDate(2, 10, 30),
      startTime: '10:30',
      endTime: '11:15',
      groupId: groups.work.id,
      manualStatus: 'pending',
      completed: false,
    },
    {
      title: 'Read one chapter on scalable UI patterns',
      description: 'Capture 3 practical takeaways and apply one to the todo editor.',
      dueDate: buildDate(2, 19, 0),
      startTime: '19:00',
      endTime: '19:45',
      groupId: groups.learning.id,
      completed: false,
    },
    {
      title: 'Morning mobility and breathing routine',
      description: 'Keep this as a short 25-minute reset before coding.',
      dueDate: buildDate(3, 7, 0),
      startTime: '07:00',
      endTime: '07:30',
      groupId: groups.health.id,
      manualStatus: 'active',
      completed: false,
    },
    {
      title: 'Draft sprint board updates',
      description: 'Move done tickets and annotate carry-over items.',
      dueDate: buildDate(3, 16, 0),
      startTime: '16:00',
      endTime: '17:00',
      groupId: groups.product.id,
      completed: true,
      completedAt: buildDate(3, 16, 50),
    },
    {
      title: 'Run calendar UX smoke test',
      description: 'Check auto-scroll and highlighted event focus behavior end-to-end.',
      dueDate: buildDate(4, 11, 0),
      startTime: '11:00',
      endTime: '11:40',
      groupId: groups.product.id,
      manualStatus: 'overdue',
      completed: false,
    },
    {
      title: 'Plan next-week personal errands',
      description: 'Prioritize appointments and prep reminders early.',
      dueDate: buildDate(5, 18, 0),
      startTime: '18:00',
      endTime: '18:30',
      groupId: groups.health.id,
      completed: false,
    },
  ];

  let created = 0;
  for (const todo of todos) {
    const result = await ensureTodo(todo);
    if (result.created) created += 1;
  }

  console.log(`Seed complete. Groups: ${Object.keys(groups).length}, new todos: ${created}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
