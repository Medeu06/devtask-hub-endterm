import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { CATEGORIES, PRIORITIES, STATUSES } from '../services/seedData.js';
import { useTaskCatalog } from '../hooks/useTaskCatalog.js';
import { useSprintOrchestrator } from '../hooks/useSprintOrchestrator.js';
import {
  createTask,
  updateTask,
  deleteTask,
  resetTasks,
} from '../store/slices/tasksSlice.js';
import { setViewMode, showToast } from '../store/slices/workspaceSlice.js';
import {
  selectActiveMutationId,
  selectViewMode,
} from '../store/selectors/appSelectors.js';
import TaskCard from '../components/TaskCard.jsx';
import AssignSprintModal from '../components/AssignSprintModal.jsx';

export default function TaskListPage() {
  const dispatch = useDispatch();
  const {
    items,
    assigneesList,
    pagination,
    listStatus,
    listError,
    dataSource,
    filters,
    activeQueryParams,
    updateUrlParams,
    resetAllFilters,
    refetch,
  } = useTaskCatalog();

  const {
    sprints,
    mutationLoading,
    bookmarkedIds,
    handleAssignTask,
    handleUnassignTask,
    handleToggleBookmark,
  } = useSprintOrchestrator();

  const activeMutationId = useSelector(selectActiveMutationId);
  const viewMode = useSelector(selectViewMode);

  // Local UI state for modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [assigningTask, setAssigningTask] = useState(null);

  const sprintNameMap = useMemo(() => {
    const map = new Map();
    sprints.forEach((s) => map.set(s.id, s.version));
    return map;
  }, [sprints]);

  const handleResetSeed = async () => {
    const result = await dispatch(resetTasks(activeQueryParams));
    if (resetTasks.fulfilled.match(result)) {
      dispatch(showToast('База задач сброшена до исходных 120 записей!'));
    }
  };

  const handleToggleStatus = async (targetId, currentStatus) => {
    if (activeMutationId) return;
    const nextStatus = currentStatus === 'Completed' ? 'In Progress' : 'Completed';
    const result = await dispatch(
      updateTask({
        id: targetId,
        partialData: { status: nextStatus },
        refreshParams: activeQueryParams,
      })
    );
    if (updateTask.fulfilled.match(result)) {
      dispatch(showToast(`Статус задачи ${targetId} изменен на ${nextStatus}`));
    }
  };

  const handleDelete = async (targetId) => {
    if (!window.confirm(`Удалить задачу ${targetId}?`)) return;
    const result = await dispatch(
      deleteTask({ id: targetId, refreshParams: activeQueryParams })
    );
    if (deleteTask.fulfilled.match(result)) {
      dispatch(showToast(`Задача ${targetId} удалена`));
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newTaskData = {
      title: formData.get('title'),
      category: formData.get('category'),
      priority: formData.get('priority'),
      status: formData.get('status'),
      assignee: formData.get('assignee'),
      estimatedHours: Number(formData.get('estimatedHours')),
      description: formData.get('description'),
    };
    const result = await dispatch(
      createTask({ newTaskData, refreshParams: activeQueryParams })
    );
    if (createTask.fulfilled.match(result)) {
      setIsCreateOpen(false);
      dispatch(showToast(`Создана задача ${result.payload.id}`));
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingTask) return;
    const formData = new FormData(e.target);
    const partialData = {
      title: formData.get('title'),
      category: formData.get('category'),
      priority: formData.get('priority'),
      status: formData.get('status'),
      assignee: formData.get('assignee'),
      estimatedHours: Number(formData.get('estimatedHours')),
      description: formData.get('description'),
    };
    const targetId = editingTask.id;
    const result = await dispatch(
      updateTask({ id: targetId, partialData, refreshParams: activeQueryParams })
    );
    if (updateTask.fulfilled.match(result)) {
      setEditingTask(null);
      dispatch(showToast(`Задача ${targetId} обновлена`));
    }
  };

  const hasActiveFilters =
    Boolean(filters.searchInput) ||
    filters.category !== 'All' ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.assignee !== 'All' ||
    filters.sprintId !== 'All' ||
    filters.bookmarksOnly;

  const isLoading = listStatus === 'loading' && items.length === 0;
  const isError = listStatus === 'failed';

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 glass-card p-4 rounded-xl">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-white">Каталог задач (120+ записей)</h2>
            {listStatus === 'succeeded' && (
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                  dataSource === 'cache'
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                }`}
              >
                {dataSource === 'cache' ? '⚡ Runtime Cache' : '🌐 Live API'}
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            API-поиск • 5+ фильтров • Назначение в релизы • Синхронизация URL
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => dispatch(setViewMode(viewMode === 'grid' ? 'compact' : 'grid'))}
            className="px-3 py-2 text-xs bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 text-slate-300"
          >
            {viewMode === 'grid' ? '☰ Компактно' : '⊞ Сетка'}
          </button>
          <button
            onClick={handleResetSeed}
            className="flex-1 sm:flex-initial px-3 py-2 text-xs bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 text-slate-300"
          >
            Сброс базы
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex-1 sm:flex-initial px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white shadow-md"
          >
            + Задача
          </button>
        </div>
      </div>

      {/* Search & 5+ Filters + Sorting + PageSize */}
      <div className="glass-card p-3.5 sm:p-4 rounded-xl space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {/* Search input with debounce */}
          <input
            type="text"
            value={filters.searchInput}
            onChange={(e) => filters.setSearchInput(e.target.value)}
            placeholder="Поиск по названию, ID, описанию, автору..."
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          />

          {/* Filter 1: Category */}
          <select
            value={filters.category}
            onChange={(e) => updateUrlParams({ category: e.target.value })}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="All">1. Все категории</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Filter 2: Status */}
          <select
            value={filters.status}
            onChange={(e) => updateUrlParams({ status: e.target.value })}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="All">2. Все статусы</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Filter 3: Priority */}
          <select
            value={filters.priority}
            onChange={(e) => updateUrlParams({ priority: e.target.value })}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="All">3. Все приоритеты</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          {/* Filter 4: Assignee */}
          <select
            value={filters.assignee}
            onChange={(e) => updateUrlParams({ assignee: e.target.value })}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="All">4. Все исполнители</option>
            {assigneesList.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>

          {/* Filter 5: Sprint / Release */}
          <select
            value={filters.sprintId}
            onChange={(e) => updateUrlParams({ sprintId: e.target.value })}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="All">5. Все спринты / релизы</option>
            <option value="UNASSIGNED">Не назначены в спринт</option>
            {sprints.map((s) => (
              <option key={s.id} value={s.id}>
                {s.version} — {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateUrlParams({ bookmarks: filters.bookmarksOnly ? '' : '1' })}
              className={`px-3 py-1.5 rounded-lg border font-semibold transition-colors ${
                filters.bookmarksOnly
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
            >
              ★ Избранное ({bookmarkedIds.length})
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-indigo-400 hover:underline text-xs px-2"
              >
                Сбросить все фильтры
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filters.sortBy}
              onChange={(e) => updateUrlParams({ sort: e.target.value })}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="newest">Сортировка: Новые</option>
              <option value="title">По названию (A-Z)</option>
              <option value="hours">По часам (убывание)</option>
              <option value="priority">По приоритету</option>
            </select>

            <select
              value={filters.pageSize}
              onChange={(e) => updateUrlParams({ pageSize: e.target.value })}
              aria-label="Элементов на странице"
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="6">6 / стр.</option>
              <option value="9">9 / стр.</option>
              <option value="12">12 / стр.</option>
              <option value="18">18 / стр.</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="glass-card h-44 rounded-xl animate-pulse bg-slate-900"></div>
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="p-6 glass-card border border-red-500/40 rounded-xl text-center space-y-3">
          <p className="text-red-400 text-xs">⚠️ {listError}</p>
          <button
            type="button"
            onClick={refetch}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg"
          >
            🔄 Повторить запрос
          </button>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && items.length === 0 && (
        <div className="p-10 glass-card rounded-xl text-center space-y-3">
          <p className="text-slate-400 text-xs">По выбранным фильтрам задач не найдено.</p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg border border-slate-700"
          >
            Сбросить фильтры
          </button>
        </div>
      )}

      {/* Grid & Pagination */}
      {!isLoading && !isError && items.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {items.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                sprintName={task.sprintId ? sprintNameMap.get(task.sprintId) : null}
                isBookmarked={bookmarkedIds.includes(task.id)}
                viewMode={viewMode}
                isActionBusy={activeMutationId === task.id}
                onToggleBookmark={handleToggleBookmark}
                onOpenAssignSprint={setAssigningTask}
                onToggleStatus={handleToggleStatus}
                onEdit={setEditingTask}
                onDelete={handleDelete}
              />
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-800 pt-4 text-xs">
            <span className="text-slate-400">
              Показано {items.length} из {pagination.totalItems} (Стр. {pagination.page} из {pagination.totalPages})
            </span>
            <div className="flex space-x-2 w-full sm:w-auto">
              <button
                disabled={pagination.page <= 1}
                onClick={() => updateUrlParams({ page: pagination.page - 1 })}
                className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-slate-800 disabled:opacity-40 text-slate-200 border border-slate-700"
              >
                ← Назад
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => updateUrlParams({ page: pagination.page + 1 })}
                className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-slate-800 disabled:opacity-40 text-slate-200 border border-slate-700"
              >
                Вперед →
              </button>
            </div>
          </div>
        </>
      )}

      {/* Sprint Assignment Modal (Custom Business Operation) */}
      {assigningTask && (
        <AssignSprintModal
          task={assigningTask}
          sprints={sprints}
          loading={mutationLoading}
          onClose={() => setAssigningTask(null)}
          onAssign={(payload) =>
            handleAssignTask({ ...payload, refreshTaskParams: activeQueryParams })
          }
          onUnassign={(taskId) => handleUnassignTask(taskId, activeQueryParams)}
        />
      )}

      {/* Create Task Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="glass-card max-w-md w-full p-5 sm:p-6 rounded-xl border border-slate-700 my-auto">
            <h2 className="text-base font-bold text-white mb-4">Создать новую задачу</h2>
            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Title *</label>
                <input required name="title" className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-300 mb-1">Category</label>
                  <select name="category" className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Priority</label>
                  <select name="priority" className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white">
                    {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-300 mb-1">Status</label>
                  <select name="status" className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Assignee</label>
                  <input required name="assignee" defaultValue="Medeu Seidali" className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Estimated Hours</label>
                <input required type="number" min="1" max="80" name="estimatedHours" defaultValue="4" className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Description</label>
                <textarea required name="description" rows="3" className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsCreateOpen(false)} className="px-3 py-2 text-slate-400">Отмена</button>
                <button type="submit" disabled={activeMutationId === 'CREATE'} className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold">
                  {activeMutationId === 'CREATE' ? 'Сохранение...' : 'Создать'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="glass-card max-w-md w-full p-5 sm:p-6 rounded-xl border border-slate-700 my-auto">
            <h2 className="text-base font-bold text-white mb-4">Редактирование: {editingTask.id}</h2>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Title</label>
                <input required name="title" defaultValue={editingTask.title} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-300 mb-1">Category</label>
                  <select name="category" defaultValue={editingTask.category} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Priority</label>
                  <select name="priority" defaultValue={editingTask.priority} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white">
                    {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-300 mb-1">Status</label>
                  <select name="status" defaultValue={editingTask.status} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Assignee</label>
                  <input required name="assignee" defaultValue={editingTask.assignee} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Estimated Hours</label>
                <input required type="number" min="1" max="80" name="estimatedHours" defaultValue={editingTask.estimatedHours} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Description</label>
                <textarea required name="description" rows="3" defaultValue={editingTask.description} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingTask(null)} className="px-3 py-2 text-slate-400">Отмена</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold">Сохранить</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
