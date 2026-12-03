import React, { useState } from 'react';

export default function AssignSprintModal({
  task,
  sprints,
  loading,
  onClose,
  onAssign,
  onUnassign,
}) {
  const [selectedSprintId, setSelectedSprintId] = useState(
    task.sprintId || (sprints[0]?.id ?? '')
  );
  const [roleNote, setRoleNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!task) return null;

  const chosenSprint = sprints.find((s) => s.id === selectedSprintId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!selectedSprintId) {
      setErrorMsg('Выберите целевой спринт/релиз.');
      return;
    }

    const result = await onAssign({
      taskId: task.id,
      sprintId: selectedSprintId,
      roleNote,
    });

    if (result.ok) {
      onClose();
    } else {
      setErrorMsg(result.error || 'Ошибка назначения задачи');
    }
  };

  const handleRemoveFromSprint = async () => {
    setErrorMsg('');
    const result = await onUnassign(task.id);
    if (result.ok) {
      onClose();
    } else {
      setErrorMsg(result.error || 'Не удалось открепить задачу');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="glass-card max-w-md w-full p-5 sm:p-6 rounded-xl border border-slate-700 my-auto space-y-4">
        <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <span className="text-[10px] font-mono text-purple-400 font-bold uppercase">
              Sprint Allocation Engine
            </span>
            <h2 className="text-base font-bold text-white mt-0.5">
              Назначить {task.id} в релиз
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white text-sm"
          >
            ✕
          </button>
        </div>

        <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs space-y-1">
          <div className="font-semibold text-white">{task.title}</div>
          <div className="text-slate-400 flex flex-wrap gap-3 text-[11px]">
            <span>Оценка: <strong className="text-indigo-300">{task.estimatedHours} ч.</strong></span>
            <span>Приоритет: <strong className="text-amber-300">{task.priority}</strong></span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/40 text-red-300 text-xs">
            ⚠️ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-300 mb-1 font-semibold">
              Выберите релиз / спринт *
            </label>
            <select
              value={selectedSprintId}
              onChange={(e) => setSelectedSprintId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-purple-500"
            >
              {sprints.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.version} — {s.name} (свободно {s.remainingHours} из {s.capacityHours} ч.)
                </option>
              ))}
            </select>
          </div>

          {chosenSprint && (
            <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px] text-slate-300 space-y-1">
              <div className="flex justify-between">
                <span>Среда деплоя: <strong>{chosenSprint.environment}</strong></span>
                <span>Дедлайн: <strong>{chosenSprint.targetDate}</strong></span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-500 rounded-full"
                  style={{ width: `${Math.min(100, chosenSprint.utilizationPercent)}%` }}
                ></div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-slate-300 mb-1 font-semibold">
              Комментарий к релизному скоупу
            </label>
            <input
              type="text"
              value={roleNote}
              onChange={(e) => setRoleNote(e.target.value)}
              placeholder="Например: Критический патч перед деплоем в Staging"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {task.sprintId ? (
              <button
                type="button"
                disabled={loading}
                onClick={handleRemoveFromSprint}
                className="px-3 py-2 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-800/50 font-semibold"
              >
                Открепить
              </button>
            ) : (
              <span></span>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 text-slate-400 hover:text-white"
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={loading || sprints.length === 0}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold disabled:opacity-50"
              >
                {loading ? 'Расчет...' : 'Назначить в спринт'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
