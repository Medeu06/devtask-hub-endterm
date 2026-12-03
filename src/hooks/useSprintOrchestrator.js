import { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useAuth } from '../context/AuthContext.jsx';
import {
  fetchSprintsAndAllocations,
  createSprint,
  updateSprint,
  deleteSprint,
  assignTaskToSprint,
  unassignTaskFromSprint,
} from '../store/slices/sprintsSlice.js';
import {
  toggleUserBookmark,
  saveUserTaskNote,
  addPersonalAllocationLog,
  showToast,
} from '../store/slices/workspaceSlice.js';
import {
  selectEnrichedSprints,
  selectAllAllocations,
  selectSprintsStatus,
  selectSprintsError,
  selectSprintsMutationLoading,
  selectBookmarkedIds,
  selectNotesByTaskId,
} from '../store/selectors/appSelectors.js';

export function useSprintOrchestrator() {
  const dispatch = useDispatch();
  const { currentUser } = useAuth();

  const sprints = useSelector(selectEnrichedSprints);
  const allocations = useSelector(selectAllAllocations);
  const sprintsStatus = useSelector(selectSprintsStatus);
  const sprintsError = useSelector(selectSprintsError);
  const mutationLoading = useSelector(selectSprintsMutationLoading);
  const bookmarkedIds = useSelector(selectBookmarkedIds);
  const notesByTaskId = useSelector(selectNotesByTaskId);

  const loadSprints = useCallback(() => {
    dispatch(fetchSprintsAndAllocations());
  }, [dispatch]);

  const handleCreateSprint = useCallback(
    async (formData) => {
      const res = await dispatch(createSprint(formData));
      if (createSprint.fulfilled.match(res)) {
        dispatch(showToast(`Создан релиз ${res.payload.version}: ${res.payload.name}`));
        return { ok: true };
      }
      return { ok: false, error: res.payload };
    },
    [dispatch]
  );

  const handleUpdateSprint = useCallback(
    async (id, partialData) => {
      const res = await dispatch(updateSprint({ id, partialData }));
      if (updateSprint.fulfilled.match(res)) {
        dispatch(showToast(`Релиз ${id} обновлен`));
        return { ok: true };
      }
      return { ok: false, error: res.payload };
    },
    [dispatch]
  );

  const handleDeleteSprint = useCallback(
    async (id, refreshTaskParams) => {
      const res = await dispatch(deleteSprint({ id, refreshTaskParams }));
      if (deleteSprint.fulfilled.match(res)) {
        dispatch(showToast(`Релиз ${id} удален, связанные задачи откреплены`));
        return { ok: true };
      }
      return { ok: false, error: res.payload };
    },
    [dispatch]
  );

  const handleAssignTask = useCallback(
    async ({ taskId, sprintId, roleNote, refreshTaskParams }) => {
      const actor = currentUser?.email || 'Medeu Seidali';
      const res = await dispatch(
        assignTaskToSprint({
          taskId,
          sprintId,
          roleNote,
          assignedBy: actor,
          refreshTaskParams,
        })
      );

      if (assignTaskToSprint.fulfilled.match(res)) {
        dispatch(addPersonalAllocationLog(res.payload.allocation));
        dispatch(
          showToast(
            `Задача ${taskId} назначена в спринт (загрузка ${res.payload.projectedHours}/${res.payload.capacityHours} ч.)`
          )
        );
        return { ok: true, data: res.payload };
      }
      return { ok: false, error: res.payload };
    },
    [dispatch, currentUser]
  );

  const handleUnassignTask = useCallback(
    async (taskId, refreshTaskParams) => {
      const res = await dispatch(unassignTaskFromSprint({ taskId, refreshTaskParams }));
      if (unassignTaskFromSprint.fulfilled.match(res)) {
        dispatch(showToast(`Задача ${taskId} снята со спринта`));
        return { ok: true };
      }
      return { ok: false, error: res.payload };
    },
    [dispatch]
  );

  const handleToggleBookmark = useCallback(
    (taskId) => {
      const wasBookmarked = bookmarkedIds.includes(taskId);
      dispatch(toggleUserBookmark(taskId));
      dispatch(
        showToast(
          wasBookmarked
            ? `Задача ${taskId} убрана из избранного`
            : `Задача ${taskId} сохранена в избранное`
        )
      );
    },
    [dispatch, bookmarkedIds]
  );

  const handleSaveTaskNote = useCallback(
    (taskId, noteText) => {
      dispatch(saveUserTaskNote({ taskId, noteText }));
      dispatch(showToast(`Личная заметка к ${taskId} сохранена`));
    },
    [dispatch]
  );

  return {
    sprints,
    allocations,
    sprintsStatus,
    sprintsError,
    mutationLoading,
    bookmarkedIds,
    notesByTaskId,
    loadSprints,
    handleCreateSprint,
    handleUpdateSprint,
    handleDeleteSprint,
    handleAssignTask,
    handleUnassignTask,
    handleToggleBookmark,
    handleSaveTaskNote,
  };
}
