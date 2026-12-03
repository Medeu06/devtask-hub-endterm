
export const CATEGORIES = ['Frontend', 'Backend', 'DevOps', 'Database', 'Security', 'QA & Testing'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES = ['Open', 'In Progress', 'Testing', 'Completed'];
export const SPRINT_ENVIRONMENTS = ['Production', 'Staging', 'Canary', 'Sandbox'];
export const SPRINT_STATUSES = ['Planning', 'Active', 'Ready for Release', 'Released'];

export function generateInitialSprints() {
  return [
    {
      id: 'SPR-101',
      name: 'Release v2.4 — Core Auth & Security',
      version: 'v2.4.0',
      environment: 'Production',
      status: 'Active',
      capacityHours: 45,
      targetDate: '2026-12-15',
      lead: 'Medeu Seidali',
      goal: 'Harden OAuth2 flows, rate limiting, and zero-downtime token rotation.',
    },
    {
      id: 'SPR-102',
      name: 'Release v2.5 — Performance & Caching',
      version: 'v2.5.0',
      environment: 'Staging',
      status: 'Active',
      capacityHours: 40,
      targetDate: '2026-12-22',
      lead: 'Alexey Smirnov',
      goal: 'Optimize PostgreSQL indexes, Redis edge cache, and bundle splitting.',
    },
    {
      id: 'SPR-103',
      name: 'Release v2.6 — Analytics & Mobile PWA',
      version: 'v2.6.0',
      environment: 'Canary',
      status: 'Planning',
      capacityHours: 50,
      targetDate: '2027-01-10',
      lead: 'Elena Rostova',
      goal: 'Deliver offline-first sprint dashboards and real-time telemetry.',
    },
  ];
}

export function generateInitialTasks() {
  const assignees = ['Medeu Seidali', 'Alexey Smirnov', 'Elena Rostova', 'Dmitry Kim', 'Anna Volkova'];
  const titles = [
    'Refactor OAuth2 authentication flow',
    'Optimize PostgreSQL indexing for user queries',
    'Implement dark mode toggle in navbar',
    'Fix memory leak in websocket listener',
    'Upgrade React to version 18.3',
    'Set up CI/CD pipeline in GitHub Actions',
    'Add rate limiting to public REST endpoints',
    'Design interactive dashboard charts',
    'Audit npm dependencies for security vulnerabilities',
    'Configure Redis caching layer for API',
    'Implement WebSocket reconnection backoff',
    'Migrate legacy REST endpoints to OpenAPI 3.1',
  ];

  const tasks = [];
  for (let i = 1; i <= 120; i++) {
    const defaultSprint = i <= 6 ? 'SPR-101' : i <= 11 ? 'SPR-102' : null;
    const baseStatus = STATUSES[i % STATUSES.length];
    tasks.push({
      id: `TASK-${1000 + i}`,
      title: `${titles[i % titles.length]} #${i}`,
      category: CATEGORIES[i % CATEGORIES.length],
      priority: PRIORITIES[i % PRIORITIES.length],
      status: defaultSprint && baseStatus === 'Open' ? 'In Progress' : baseStatus,
      assignee: assignees[i % assignees.length],
      estimatedHours: (i % 8) + 2,
      sprintId: defaultSprint,
      createdAt: new Date(Date.now() - i * 3600000 * 10).toISOString().split('T')[0],
      description: `Engineering specification for TASK-${1000 + i}: Complete unit/integration tests, verify edge cases, and validate production readiness. Assigned owner: ${assignees[i % assignees.length]}.`,
    });
  }
  return tasks;
}

export function generateInitialAllocations() {
  return [
    {
      id: 'ALC-5001',
      taskId: 'TASK-1001',
      taskTitle: 'Optimize PostgreSQL indexing for user queries #1',
      sprintId: 'SPR-101',
      sprintName: 'Release v2.4 — Core Auth & Security',
      allocatedHours: 3,
      roleNote: 'Core release blocker verification',
      riskLevel: 'Low',
      assignedBy: 'Medeu Seidali',
      assignedAt: '2026-12-01 10:15',
    },
    {
      id: 'ALC-5002',
      taskId: 'TASK-1007',
      taskTitle: 'Design interactive dashboard charts #7',
      sprintId: 'SPR-102',
      sprintName: 'Release v2.5 — Performance & Caching',
      allocatedHours: 9,
      roleNote: 'Staging performance benchmark',
      riskLevel: 'Moderate',
      assignedBy: 'Alexey Smirnov',
      assignedAt: '2026-12-02 14:40',
    },
  ];
}
