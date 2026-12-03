import { API_CONFIG } from './settings.js';
import { storageService } from './storageService.js';
import { generateInitialTasks } from './seedData.js';

const PRIORITY_RANK = { Critical: 4, High: 3, Medium: 2, Low: 1 };

const memoryCache = {
  baseList: null,
  source: 'network',
  details: new Map(),
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getTaskMutations() {
  return storageService.readJSON(API_CONFIG.TASKS_STORAGE_KEY, {
    created: [],
    updated: {},
    deleted: [],
  });
}

function saveTaskMutations(mutations) {
  storageService.writeJSON(API_CONFIG.TASKS_STORAGE_KEY, mutations);
  invalidateTaskCaches();
}

export function invalidateTaskCaches() {
  memoryCache.baseList = null;
  memoryCache.details.clear();
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({ type: 'INVALIDATE_API_CACHE' });
  }
}

function applyTaskMutations(baseItems) {
  const { created, updated, deleted } = getTaskMutations();
  const deletedSet = new Set(deleted);

  const merged = baseItems
    .filter((t) => !deletedSet.has(t.id))
    .map((t) => (updated[t.id] ? { ...t, ...updated[t.id] } : t));

  const validCreated = created.filter((t) => !deletedSet.has(t.id));
  return [...validCreated, ...merged];
}

async function fetchMergedCatalog() {
  try {
    const response = await fetch('/api/tasks');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const source = response.headers.get('X-Data-Source') === 'cache' ? 'cache' : 'network';
    const raw = await response.json();
    const merged = applyTaskMutations(raw);
    memoryCache.baseList = merged;
    memoryCache.source = source;
    return { items: merged, source };
  } catch {
    if (navigator.onLine) {
      const merged = applyTaskMutations(generateInitialTasks());
      memoryCache.baseList = merged;
      memoryCache.source = 'network';
      return { items: merged, source: 'network' };
    }
    if (memoryCache.baseList) {
      return { items: memoryCache.baseList, source: 'cache' };
    }
    throw new Error('Нет подключения к сети и локальный кэш задач пуст.');
  }
}

export const tasksApi = {
  /**
   * API-level search, 5+ filters, sorting, and pagination via query parameters
   */
  async getTasks(params = {}) {
    await sleep(API_CONFIG.DELAY_MS);

    const {
      q = '',
      category = 'All',
      status = 'All',
      priority = 'All',
      assignee = 'All',
      sprintId = 'All',
      bookmarkedIds = null,
      sortBy = 'newest',
      page = 1,
      pageSize = 9,
    } = params;

    const { items: allMerged, source } = await fetchMergedCatalog();
    const query = q.trim().toLowerCase();
    const bookmarkSet = Array.isArray(bookmarkedIds) ? new Set(bookmarkedIds) : null;

    // 1. Apply API-level search + 5+ filters
    const filtered = allMerged.filter((task) => {
      if (bookmarkSet && !bookmarkSet.has(task.id)) return false;

      const matchesSearch =
        !query ||
        task.title.toLowerCase().includes(query) ||
        task.id.toLowerCase().includes(query) ||
        task.assignee.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query);

      const matchesCategory = category === 'All' || task.category === category;
      const matchesStatus = status === 'All' || task.status === status;
      const matchesPriority = priority === 'All' || task.priority === priority;
      const matchesAssignee = assignee === 'All' || task.assignee === assignee;
      const matchesSprint =
        sprintId === 'All'
          ? true
          : sprintId === 'UNASSIGNED'
            ? !task.sprintId
            : task.sprintId === sprintId;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesPriority &&
        matchesAssignee &&
        matchesSprint
      );
    });

    // 2. Apply API-level sorting
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'hours') return b.estimatedHours - a.estimatedHours;
      if (sortBy === 'priority') return (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
      return b.id.localeCompare(a.id);
    });

    // 3. Apply API-level pagination
    const safePageSize = Math.max(1, Number(pageSize) || 9);
    const totalItems = sorted.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
    const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
    const startIndex = (safePage - 1) * safePageSize;
    const paginatedItems = sorted.slice(startIndex, startIndex + safePageSize);

    // Also compute global metrics snapshot from merged catalog for Dashboard
    const assigneesList = Array.from(new Set(allMerged.map((t) => t.assignee)));

    return {
      items: paginatedItems,
      allCatalogItems: allMerged,
      assigneesList,
      totalItems,
      totalPages,
      page: safePage,
      pageSize: safePageSize,
      source,
    };
  },

  async getTaskById(id) {
    await sleep(Math.round(API_CONFIG.DELAY_MS * 0.8));

    const mutations = getTaskMutations();
    if (mutations.deleted.includes(id)) {
      throw new Error(`Задача "${id}" была удалена.`);
    }

    const createdMatch = mutations.created.find((t) => t.id === id);
    if (createdMatch) {
      return { item: { ...createdMatch }, source: 'cache' };
    }

    try {
      const response = await fetch(`/api/tasks/${encodeURIComponent(id)}`);
      if (!response.ok) {
        if (response.status === 404) throw new Error(`Задача "${id}" не найдена.`);
        throw new Error('Ошибка загрузки деталей задачи.');
      }

      const source = response.headers.get('X-Data-Source') === 'cache' ? 'cache' : 'network';
      const raw = await response.json();
      const mergedItem = mutations.updated[id] ? { ...raw, ...mutations.updated[id] } : raw;

      memoryCache.details.set(id, mergedItem);
      return { item: mergedItem, source };
    } catch (err) {
      if (navigator.onLine && !err.message.includes('не найдена')) {
        const fallback = generateInitialTasks().find((t) => t.id === id);
        if (!fallback) throw new Error(`Задача "${id}" не найдена.`);
        const mergedItem = mutations.updated[id] ? { ...fallback, ...mutations.updated[id] } : fallback;
        return { item: mergedItem, source: 'network' };
      }

      const cached = memoryCache.details.get(id);
      if (cached) return { item: cached, source: 'cache' };

      throw err;
    }
  },

  async createTask(newTask) {
    await sleep(API_CONFIG.DELAY_MS);
    const created = {
      ...newTask,
      id: `TASK-${Date.now().toString().slice(-4)}`,
      sprintId: newTask.sprintId || null,
      createdAt: new Date().toISOString().split('T')[0],
    };
    const mutations = getTaskMutations();
    mutations.created = [created, ...mutations.created];
    saveTaskMutations(mutations);
    return created;
  },

  async updateTask(id, partialData) {
    await sleep(Math.round(API_CONFIG.DELAY_MS * 0.7));
    const mutations = getTaskMutations();
    const createdIdx = mutations.created.findIndex((t) => t.id === id);

    let updatedItem;
    if (createdIdx !== -1) {
      mutations.created[createdIdx] = { ...mutations.created[createdIdx], ...partialData };
      updatedItem = mutations.created[createdIdx];
    } else {
      mutations.updated[id] = { ...(mutations.updated[id] || {}), ...partialData };
      const base = generateInitialTasks().find((t) => t.id === id) || { id };
      updatedItem = { ...base, ...mutations.updated[id] };
    }

    saveTaskMutations(mutations);
    return updatedItem;
  },

  async deleteTask(id) {
    await sleep(Math.round(API_CONFIG.DELAY_MS * 0.7));
    const mutations = getTaskMutations();
    mutations.created = mutations.created.filter((t) => t.id !== id);
    if (!mutations.deleted.includes(id)) {
      mutations.deleted.push(id);
    }
    saveTaskMutations(mutations);
    return id;
  },

  async resetAllTasks() {
    await sleep(API_CONFIG.DELAY_MS);
    storageService.remove(API_CONFIG.TASKS_STORAGE_KEY);
    invalidateTaskCaches();
    return true;
  },
};
