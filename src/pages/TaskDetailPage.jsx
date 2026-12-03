import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchTaskById, updateTask } from '../store/slices/tasksSlice.js';
import { showToast } from '../store/slices/workspaceSlice.js';
import { useSprintOrchestrator } from '../hooks/useSprintOrchestrator.js';
import {
  selectSelectedTask,
  selectTaskDetailStatus,
  selectTaskDetailError,
  selectTaskDetailSource,
  selectActiveMutationId,
} from '../store/selectors/appSelectors.js';
import AssignSprintModal from '../components/AssignSprintModal.jsx';

export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const task = useSelector(selectSelectedTask);
  const detailStatus = useSelector(selectTaskDetailStatus);
  const detailError = useSelector(selectTaskDetailError);
  const dataSource = useSelector(selectTaskDetailSource);
  const activeMutationId = useSelector(selectActiveMutationId);

  const {
    sprints,
    mutationLoading,
    bookmarkedIds,
    notesByTaskId,
    handleAssignTask,
    handleUnassignTask,
    handleToggleBookmark,
    handleSaveTaskNote,
  } = useSprintOrchestrator();

  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [noteInput, setNoteInput] = useState('');

  useEffect(() => {
    dispatch(fetchTaskById(id));
  }, [id, dispatch]);

  useEffect(() => {
    setNoteInput(notesByTaskId[id] || '');
  }, [id, notesByTaskId]);

  const handleToggleStatus = async () => {
    if (!task || activeMutationId) return;
    const nextStatus = task.status === 'Completed' ? 'In Progress' : 'Completed';
    const res = await dispatch(updateTask({ id: task.id, partialData: { status: nextStatus } }));
    if (updateTask.fulfilled.match(res)) {
      dispatch(showToast(`Статус обновлен на ${nextStatus}`));
    }
  };

  if (detailStatus === 'loading') {
    return (
      <div className="max-w-3xl mx-auto glass-card p-6 rounded-xl animate-pulse space-y-4">
        <div className="h-6 bg-slate-800 rounded w-1/3"></div>
        <div className="h-4 bg-slate-800/60 rounded w-2/3"></div>
        <div className="h-24 bg-slate-800/40 rounded w-full"></div>
      </div>
    );
  }

  if (detailStatus === 'failed' || !task) {
    return (
      <div className="max-w-md mx-auto glass-card p-6 sm:p-8 rounded-xl text-center space-y-4">
        <div className="text-3xl">⚠️</div>
        <h2 className="text-lg font-bold text-white">Задача недоступна</h2>
        <p className="text-xs text-slate-400">{detailError || `Элемент с ID "${id}" не найден.`}</p>
        <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2.5">
          <button
            type="button"
            onClick={() => dispatch(fetchTaskById(id))}
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 rounded-lg text-xs font-bold text-white"
          >
            🔄 Повторить
          </button>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs text-slate-300 border border-slate-700"
          >
            ← Назад
          </button>
          <Link
            to="/tasks"
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-bold text-white"
          >
            К списку задач
          </Link>
        </div>
      </div>
    );
  }

  const isBookmarked = bookmarkedIds.includes(task.id);
  const assignedSprint = sprints.find((s) => s.id === task.sprintId);

  return (
    <div className="max-w-3xl mx-auto glass-card p-4 sm:p-6 rounded-xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs font-mono text-indigo-400 font-bold">{task.id}</span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                dataSource === 'cache'
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
              }`}
            >
              {dataSource === 'cache' ? '⚡ Из кэша' : '🌐 С сервера'}
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-white break-words">{task.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsAssignOpen(true)}
            className="px-3 py-2 text-xs bg-purple-600 hover:bg-purple-500 rounded-lg text-white font-bold"
          >
            🚀 {assignedSprint ? 'Сменить спринт' : 'В спринт'}
          </button>
          <button
            type="button"
            onClick={() => handleToggleBookmark(task.id)}
            className={`px-3 py-2 text-xs rounded-lg border font-semibold ${
              isBookmarked
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-slate-800 text-slate-300 border-slate-700'
            }`}
          >
            {isBookmarked ? '★ В избранном' : '☆ В избранное'}
          </button>
          <button
            type="button"
            onClick={handleToggleStatus}
            disabled={activeMutationId === task.id}
            className="px-3 py-2 text-xs bg-emerald-600/80 hover:bg-emerald-600 rounded-lg text-white font-bold"
          >
            {task.status === 'Completed' ? 'Вернуть' : 'Завершить'}
          </button>
          <button
            onClick={() => navigate(-1)}
            className="px-3 py-2 text-xs bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 border border-slate-700"
          >
            ← Назад
          </button>
        </div>
      </div>

      {/* 9 Meaningful Fields */}
      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-900/80 p-3.5 sm:p-4 rounded-xl border border-slate-800 text-xs">
        <div>
          <span className="text-slate-500 block text-[10px]">1. Task ID</span>
          <span className="font-mono font-bold text-indigo-300">{task.id}</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px]">2. Категория</span>
          <span className="font-semibold text-slate-200">{task.category}</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px]">3. Приоритет</span>
          <span className="font-bold text-amber-400">{task.priority}</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px]">4. Статус</span>
          <span className="font-bold text-emerald-400">{task.status}</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px]">5. Исполнитель</span>
          <span className="text-slate-200">{task.assignee}</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px]">6. Трудозатраты</span>
          <span className="font-bold text-white">{task.estimatedHours} ч.</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px]">7. Дата создания</span>
          <span className="font-mono text-slate-400">{task.createdAt}</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px]">8. Целевой релиз</span>
          {assignedSprint ? (
            <Link to="/sprints" className="font-bold text-purple-300 hover:underline">
              {assignedSprint.version}
            </Link>
          ) : (
            <span className="text-slate-500">Не назначен</span>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
          9. Техническое описание
        </h3>
        <p className="p-3.5 sm:p-4 bg-slate-900/50 rounded-xl text-slate-300 leading-relaxed border border-slate-800 text-xs break-words">
          {task.description}
        </p>
      </div>

      {/* Personal Note Section (Persisted per User UID) */}
      <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-amber-300">📝 Личная инженерная заметка</span>
          <span className="text-[10px] text-slate-500">Сохраняется в ваш профиль</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Добавьте личный комментарий или чек-лист к этой задаче..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
          />
          <button
            type="button"
            onClick={() => handleSaveTaskNote(task.id, noteInput)}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg"
          >
            Сохранить заметку
          </button>
        </div>
      </div>

      {isAssignOpen && (
        <AssignSprintModal
          task={task}
          sprints={sprints}
          loading={mutationLoading}
          onClose={() => setIsAssignOpen(false)}
          onAssign={async (payload) => {
            const res = await handleAssignTask(payload);
            if (res.ok) dispatch(fetchTaskById(task.id));
            return res;
          }}
          onUnassign={async (taskId) => {
            const res = await handleUnassignTask(taskId);
            if (res.ok) dispatch(fetchTaskById(task.id));
            return res;
          }}
        />
      )}
    </div>
  );
}
