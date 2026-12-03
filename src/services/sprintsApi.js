import { API_CONFIG } from './settings.js';
import { storageService } from './storageService.js';
import { generateInitialSprints, generateInitialAllocations } from './seedData.js';
import { tasksApi } from './tasksApi.js';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readSprintsList() {
  const stored = storageService.readJSON(API_CONFIG.SPRINTS_STORAGE_KEY, null);
  if (Array.isArray(stored)) return stored;
  const seeded = generateInitialSprints();
  storageService.writeJSON(API_CONFIG.SPRINTS_STORAGE_KEY, seeded);
  return seeded;
}

function writeSprintsList(sprints) {
  storageService.writeJSON(API_CONFIG.SPRINTS_STORAGE_KEY, sprints);
}

function readAllocationsList() {
  const stored = storageService.readJSON(API_CONFIG.ALLOCATIONS_STORAGE_KEY, null);
  if (Array.isArray(stored)) return stored;
  const seeded = generateInitialAllocations();
  storageService.writeJSON(API_CONFIG.ALLOCATIONS_STORAGE_KEY, seeded);
  return seeded;
}

function writeAllocationsList(allocations) {
  storageService.writeJSON(API_CONFIG.ALLOCATIONS_STORAGE_KEY, allocations);
}

export const sprintsApi = {
  // Secondary Entity: Sprints & Releases (Full CRUD)
  async getSprints() {
    await sleep(API_CONFIG.DELAY_MS);
    return {
      sprints: readSprintsList(),
      allocations: readAllocationsList(),
    };
  },

  async createSprint(payload) {
    await sleep(API_CONFIG.DELAY_MS);
    if (!payload.name || payload.name.trim().length < 4) {
      throw new Error('Название релиза должно содержать минимум 4 символа.');
    }
    if (!payload.version || !payload.version.trim()) {
      throw new Error('Укажите версию релиза (например, v2.7.0).');
    }
    const capacity = Number(payload.capacityHours);
    if (!capacity || capacity < 5 || capacity > 500) {
      throw new Error('Лимит часов спринта должен быть от 5 до 500 ч.');
    }
    if (!payload.targetDate) {
      throw new Error('Укажите целевую дату релиза.');
    }

    const newSprint = {
      id: `SPR-${Date.now().toString().slice(-3)}`,
      name: payload.name.trim(),
      version: payload.version.trim(),
      environment: payload.environment || 'Staging',
      status: payload.status || 'Planning',
      capacityHours: capacity,
      targetDate: payload.targetDate,
      lead: payload.lead?.trim() || 'Medeu Seidali',
      goal: payload.goal?.trim() || 'Scheduled engineering release cycle.',
    };

    const current = readSprintsList();
    const updated = [newSprint, ...current];
    writeSprintsList(updated);
    return newSprint;
  },

  async updateSprint(id, partialData) {
    await sleep(API_CONFIG.DELAY_MS);
    const current = readSprintsList();
    const index = current.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new Error(`Спринт "${id}" не найден.`);
    }

    if (partialData.capacityHours !== undefined) {
      const cap = Number(partialData.capacityHours);
      if (!cap || cap < 5 || cap > 500) {
        throw new Error('Лимит часов спринта должен быть от 5 до 500 ч.');
      }
      partialData.capacityHours = cap;
    }

    const updatedSprint = { ...current[index], ...partialData };
    const nextList = [...current];
    nextList[index] = updatedSprint;
    writeSprintsList(nextList);
    return updatedSprint;
  },

  async deleteSprint(id) {
    await sleep(API_CONFIG.DELAY_MS);
    const current = readSprintsList();
    const filtered = current.filter((s) => s.id !== id);
    writeSprintsList(filtered);

    // Detach any tasks assigned to the deleted sprint
    const { allCatalogItems } = await tasksApi.getTasks({ pageSize: 500 });
    const affectedTasks = allCatalogItems.filter((t) => t.sprintId === id);
    await Promise.all(
      affectedTasks.map((t) => tasksApi.updateTask(t.id, { sprintId: null }))
    );

    const remainingAllocations = readAllocationsList().filter((a) => a.sprintId !== id);
    writeAllocationsList(remainingAllocations);

    return id;
  },

  /**
   * Third Resource (Custom Business Feature):
   * Assigns a Primary Entity (Task) into a Secondary Entity (Sprint),
   * validates capacity budget, updates task status, computes delivery risk,
   * and logs an Allocation record.
   */
  async assignTaskToSprint({ taskId, sprintId, roleNote = '', assignedBy = 'Medeu Seidali' }) {
    await sleep(API_CONFIG.DELAY_MS);

    const sprints = readSprintsList();
    const targetSprint = sprints.find((s) => s.id === sprintId);
    if (!targetSprint) {
      throw new Error('Выбранный спринт/релиз не найден.');
    }

    const { item: targetTask } = await tasksApi.getTaskById(taskId);
    if (!targetTask) {
      throw new Error('Выбранная задача не найдена.');
    }

    const { allCatalogItems } = await tasksApi.getTasks({ pageSize: 500 });
    const existingUsedHours = allCatalogItems
      .filter((t) => t.sprintId === sprintId && t.id !== taskId)
      .reduce((sum, t) => sum + Number(t.estimatedHours || 0), 0);

    const projectedHours = existingUsedHours + Number(targetTask.estimatedHours || 0);
    if (projectedHours > targetSprint.capacityHours) {
      throw new Error(
        `Превышен бюджет спринта "${targetSprint.version}": нужно ${projectedHours} ч. из доступных ${targetSprint.capacityHours} ч.`
      );
    }

    const loadRatio = projectedHours / targetSprint.capacityHours;
    const riskLevel =
      loadRatio >= 0.85 || targetTask.priority === 'Critical'
        ? 'High'
        : loadRatio >= 0.6
          ? 'Moderate'
          : 'Low';

    // Update Primary Entity (Task)
    const nextStatus = targetTask.status === 'Open' ? 'In Progress' : targetTask.status;
    const updatedTask = await tasksApi.updateTask(taskId, {
      sprintId: targetSprint.id,
      status: nextStatus,
    });

    // Record Third Resource (Allocation entry)
    const allocationRecord = {
      id: `ALC-${Date.now().toString().slice(-4)}`,
      taskId: targetTask.id,
      taskTitle: targetTask.title,
      sprintId: targetSprint.id,
      sprintName: targetSprint.name,
      allocatedHours: targetTask.estimatedHours,
      roleNote: roleNote.trim() || 'Standard sprint delivery scope',
      riskLevel,
      assignedBy,
      assignedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };

    const allocations = readAllocationsList();
    const filteredPrev = allocations.filter((a) => a.taskId !== taskId);
    const nextAllocations = [allocationRecord, ...filteredPrev];
    writeAllocationsList(nextAllocations);

    return {
      updatedTask,
      allocation: allocationRecord,
      projectedHours,
      capacityHours: targetSprint.capacityHours,
    };
  },

  async unassignTaskFromSprint(taskId) {
    await sleep(Math.round(API_CONFIG.DELAY_MS * 0.8));
    const updatedTask = await tasksApi.updateTask(taskId, { sprintId: null });
    const nextAllocations = readAllocationsList().filter((a) => a.taskId !== taskId);
    writeAllocationsList(nextAllocations);
    return { updatedTask, allocations: nextAllocations };
  },
};
