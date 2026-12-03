export const API_CONFIG = {
  TASKS_STORAGE_KEY: 'devtask_endterm_tasks_v1',
  SPRINTS_STORAGE_KEY: 'devtask_endterm_sprints_v1',
  ALLOCATIONS_STORAGE_KEY: 'devtask_endterm_allocations_v1',
  USER_PROFILE_PREFIX: 'devtask_endterm_user_',
  DELAY_MS: Number(import.meta.env.VITE_API_DELAY) || 220,
  CACHE_TTL_MS: Number(import.meta.env.VITE_CACHE_TTL_MS) || 60000,
};
