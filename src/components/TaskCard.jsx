import React from 'react';
import { Link } from 'react-router-dom';

export default function TaskCard({
  task,
  sprintName,
  isBookmarked,
  viewMode = 'grid',
  isActionBusy,
  onToggleBookmark,
  onOpenAssignSprint,
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  const isCompact = viewMode === 'compact';

  return (
    <div
      className={`glass-card ${
        isCompact ? 'p-3' : 'p-3.5 sm:p-4'
      } rounded-xl transition-all border ${
        isBookmarked ? 'border-amber-500/40' : 'border-slate-800 hover:border-slate-700'
      } flex flex-col justify-between min-w-0`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="text-[10px] font-mono font-bold text-indigo-400">{task.id}</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 truncate">
              {task.category}
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 font-mono">
              {task.estimatedHours}ч
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleBookmark(task.id)}
              title={isBookmarked ? 'Убрать из избранного' : 'Сохранить в избранное'}
              className={`px-1.5 py-0.5 rounded text-[11px] border transition-colors ${
                isBookmarked
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-amber-300'
              }`}
            >
              {isBookmarked ? '★' : '☆'}
            </button>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                task.status === 'Completed'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-300'
              }`}
            >
              {task.status}
            </span>
          </div>
        </div>

        <Link to={`/tasks/${task.id}`} className="block mt-2 group">
          <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-2 break-words">
            {task.title}
          </h3>
        </Link>

        {!isCompact && (
          <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 break-words">{task.description}</p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span
            className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
              task.priority === 'Critical'
                ? 'bg-red-500/20 text-red-300'
                : task.priority === 'High'
                  ? 'bg-orange-500/20 text-orange-300'
                  : 'bg-slate-800 text-slate-400'
            }`}
          >
            {task.priority}
          </span>

          {task.sprintId ? (
            <Link
              to="/sprints"
              className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 truncate max-w-[190px]"
            >
              🚀 {sprintName || task.sprintId}
            </Link>
          ) : (
            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-500 border border-slate-800">
              Без спринта
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="truncate max-w-full">👤 {task.assignee}</span>

        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={() => onOpenAssignSprint(task)}
            className="px-2.5 py-1.5 rounded bg-purple-950/70 hover:bg-purple-900 text-purple-300 border border-purple-700/50 font-medium"
          >
            🚀 Спринт
          </button>
          <Link
            to={`/tasks/${task.id}`}
            className="px-2.5 py-1.5 rounded bg-indigo-950/60 hover:bg-indigo-900 text-indigo-300 border border-indigo-800/50 font-medium"
          >
            Инфо
          </Link>
          <button
            onClick={() => onToggleStatus(task.id, task.status)}
            disabled={isActionBusy}
            className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
          >
            {isActionBusy ? '...' : task.status === 'Completed' ? 'Reopen' : 'Done'}
          </button>
          <button
            onClick={() => onEdit(task)}
            className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(task.id)}
            aria-label="Удалить задачу"
            className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-red-900/50 text-red-400 border border-slate-700"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
