import { createSelector } from '@reduxjs/toolkit';
import { CATEGORIES } from '../../services/seedData.js';

// Base Selectors
export const selectTaskItems = (state) => state.tasks.items;
export const selectAllCatalogItems = (state) => state.tasks.allCatalogItems;
export const selectAssigneesList = (state) => state.tasks.assigneesList;
export const selectTasksPaginationMeta = (state) => ({
  totalItems: state.tasks.totalItems,
  totalPages: state.tasks.totalPages,
  page: state.tasks.page,
  pageSize: state.tasks.pageSize,
});
export const selectTasksListStatus = (state) => state.tasks.listStatus;
export const selectTasksListError = (state) => state.tasks.listError;
export const selectTasksDataSource = (state) => state.tasks.dataSource;

export const selectSelectedTask = (state) => state.tasks.selectedTask;
export const selectTaskDetailStatus = (state) => state.tasks.detailStatus;
export const selectTaskDetailError = (state) => state.tasks.detailError;
export const selectTaskDetailSource = (state) => state.tasks.detailDataSource;
export const selectActiveMutationId = (state) => state.tasks.activeMutationId;

export const selectAllSprints = (state) => state.sprints.sprints;
export const selectAllAllocations = (state) => state.sprints.allocations;
export const selectSprintsStatus = (state) => state.sprints.status;
export const selectSprintsError = (state) => state.sprints.error;
export const selectSprintsMutationLoading = (state) => state.sprints.mutationLoading;

export const selectBookmarkedIds = (state) => state.workspace.bookmarkedIds;
export const selectNotesByTaskId = (state) => state.workspace.notesByTaskId;
export const selectPersonalAllocations = (state) => state.workspace.personalAllocations;
export const selectViewMode = (state) => state.workspace.viewMode;
export const selectDashboardAssignee = (state) => state.workspace.dashboardAssignee;
export const selectToast = (state) => state.workspace.toast;

// Memoized Selector 1: Enriched Sprints with live task count & used capacity hours
export const selectEnrichedSprints = createSelector(
  [selectAllSprints, selectAllCatalogItems],
  (sprints, allTasks) => {
    return sprints.map((sprint) => {
      const assignedTasks = allTasks.filter((t) => t.sprintId === sprint.id);
      const usedHours = assignedTasks.reduce((sum, t) => sum + Number(t.estimatedHours || 0), 0);
      const completedTasksCount = assignedTasks.filter((t) => t.status === 'Completed').length;
      const utilizationPercent =
        sprint.capacityHours > 0 ? Math.round((usedHours / sprint.capacityHours) * 100) : 0;

      return {
        ...sprint,
        assignedTasks,
        usedHours,
        remainingHours: Math.max(0, sprint.capacityHours - usedHours),
        completedTasksCount,
        utilizationPercent,
      };
    });
  }
);

// Memoized Selector 2: Dashboard Calculated Statistics & Breakdowns
export const selectDashboardAnalytics = createSelector(
  [selectAllCatalogItems, selectEnrichedSprints, selectAllAllocations, selectDashboardAssignee],
  (allTasks, enrichedSprints, allocations, selectedAssignee) => {
    const scopedTasks =
      selectedAssignee === 'All'
        ? allTasks
        : allTasks.filter((t) => t.assignee === selectedAssignee);

    const totalCount = scopedTasks.length;
    const completedCount = scopedTasks.filter((t) => t.status === 'Completed').length;
    const inProgressCount = scopedTasks.filter((t) => t.status === 'In Progress').length;
    const assignedToSprintCount = scopedTasks.filter((t) => Boolean(t.sprintId)).length;
    const totalHours = scopedTasks.reduce((acc, t) => acc + Number(t.estimatedHours || 0), 0);
    const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    const totalSprintCapacity = enrichedSprints.reduce((s, sp) => s + sp.capacityHours, 0);
    const totalSprintUsed = enrichedSprints.reduce((s, sp) => s + sp.usedHours, 0);
    const globalCapacityRate =
      totalSprintCapacity > 0 ? Math.round((totalSprintUsed / totalSprintCapacity) * 100) : 0;

    const highRiskCount = allocations.filter((a) => a.riskLevel === 'High').length;

    const categoryBreakdown = CATEGORIES.map((category) => {
      const count = scopedTasks.filter((t) => t.category === category).length;
      const percent = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
      return { category, count, percent };
    });

    const priorityBreakdown = ['Critical', 'High', 'Medium', 'Low'].map((priority) => ({
      priority,
      count: scopedTasks.filter((t) => t.priority === priority).length,
    }));

    return {
      totalCount,
      completedCount,
      inProgressCount,
      assignedToSprintCount,
      totalHours,
      completionRate,
      globalCapacityRate,
      highRiskCount,
      categoryBreakdown,
      priorityBreakdown,
      enrichedSprints,
    };
  }
);

// Memoized Selector 3: Bookmarked Tasks with User Notes for Profile Page
export const selectBookmarkedTasksWithNotes = createSelector(
  [selectAllCatalogItems, selectBookmarkedIds, selectNotesByTaskId],
  (allTasks, bookmarkedIds, notesByTaskId) => {
    const taskMap = new Map(allTasks.map((t) => [t.id, t]));
    return bookmarkedIds
      .map((id) => {
        const task = taskMap.get(id);
        if (!task) return null;
        return {
          ...task,
          personalNote: notesByTaskId[id] || '',
        };
      })
      .filter(Boolean);
  }
);
