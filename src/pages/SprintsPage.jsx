import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { SPRINT_ENVIRONMENTS, SPRINT_STATUSES } from '../services/seedData.js';
import { useSprintOrchestrator } from '../hooks/useSprintOrchestrator.js';
import { fetchTasks } from '../store/slices/tasksSlice.js';
import { selectAllCatalogItems } from '../store/selectors/appSelectors.js';

export default function SprintsPage() {
  const dispatch = useDispatch();
  const allCatalogTasks = useSelector(selectAllCatalogItems);

  const {
    sprints,
    allocations,
    sprintsStatus,
    sprintsError,
    mutationLoading,
    loadSprints,
    handleCreateSprint,
    handleUpdateSprint,
    handleDeleteSprint,
    handleAssignTask,
    handleUnassignTask,
  } = useSprintOrchestrator();

  // Create Sprint form local state
  const [name, setName] = useState('');
  const [version, setVersion] = useState('');
  const [environment, setEnvironment] = useState('Staging');
  const [status, setStatus] = useState('Planning');
  const [capacityHours, setCapacityHours] = useState('40');
  const [targetDate, setTargetDate] = useState('2026-12-28');
  const [lead, setLead] = useState('Medeu Seidali');
  const [goal, setGoal] = useState('');
  const [formError, setFormError] = useState('');

  // Quick Task-to-Sprint Allocation form state
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [selectedSprintId, setSelectedSprintId] = useState('');
  const [roleNote, setRoleNote] = useState('');
  const [allocError, setAllocError] = useState('');

  // Edit Sprint Modal state
  const [editingSprint, setEditingSprint] = useState(null);

  useEffect(() => {
    loadSprints();
    if (allCatalogTasks.length === 0) {
      dispatch(fetchTasks({ pageSize: 12 }));
    }
  }, [loadSprints, dispatch, allCatalogTasks.length]);

  const unassignedTasks = allCatalogTasks.filter((t) => !t.sprintId);

  const onCreateSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const result = await handleCreateSprint({
      name,
      version,
      environment,
      status,
      capacityHours: Number(capacityHours),
      targetDate,
      lead,
      goal,
    });

    if (result.ok) {
      setName('');
      setVersion('');
      setGoal('');
    } else {
      setFormError(result.error || 'Ошибка создания спринта');
    }
  };

  const onEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingSprint) return;
    setFormError('');
    const fd = new FormData(e.target);
    const result = await handleUpdateSprint(editingSprint.id, {
      name: fd.get('name'),
      version: fd.get('version'),
      environment: fd.get('environment'),
      status: fd.get('status'),
      capacityHours: Number(fd.get('capacityHours')),
      targetDate: fd.get('targetDate'),
      goal: fd.get('goal'),
    });

    if (result.ok) {
      setEditingSprint(null);
    } else {
      setFormError(result.error || 'Ошибка сохранения');
    }
  };

  const onQuickAllocate = async (e) => {
    e.preventDefault();
    setAllocError('');
    const taskToUse = selectedTaskId || unassignedTasks[0]?.id;
    const sprintToUse = selectedSprintId || sprints[0]?.id;

    if (!taskToUse || !sprintToUse) {
      setAllocError('Выберите свободную задачу и целевой спринт.');
      return;
    }

    const res = await handleAssignTask({
      taskId: taskToUse,
      sprintId: sprintToUse,
      roleNote,
    });

    if (res.ok) {
      setSelectedTaskId('');
      setRoleNote('');
    } else {
      setAllocError(res.error || 'Ошибка назначения');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-card p-4 sm:p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-mono font-bold text-purple-400 uppercase tracking-wider">
            Secondary Entity (Full CRUD) + Business Allocation Engine
          </span>
          <h1 className="text-lg sm:text-xl font-bold text-white mt-0.5">
            Управление релизами и спринтами
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Создавайте релизы, распределяйте задачи из каталога и контролируйте бюджет часов
          </p>
        </div>
        <Link
          to="/tasks"
          className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold text-center"
        >
          Открыть каталог задач →
        </Link>
      </div>

      {/* Two Action Panels: 1) Create Release/Sprint (CRUD) | 2) Assign Task to Sprint (Business Feature) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Form 1: Create Sprint */}
        <div className="glass-card p-4 sm:p-5 rounded-xl border border-slate-800 space-y-3">
          <h2 className="text-sm font-bold text-white">➕ Новый релиз / спринт</h2>
          {formError && (
            <div className="p-2.5 rounded-lg bg-red-500/15 border border-red-500/40 text-red-300 text-xs">
              ⚠️ {formError}
            </div>
          )}
          <form onSubmit={onCreateSubmit} className="space-y-2.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                required
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="Версия (v2.7.0) *"
                className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white"
              />
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Название релиза *"
                className="sm:col-span-2 bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white"
              >
                {SPRINT_ENVIRONMENTS.map((env) => (
                  <option key={env} value={env}>{env}</option>
                ))}
              </select>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white"
              >
                {SPRINT_STATUSES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
              <input
                required
                type="number"
                min="5"
                max="500"
                value={capacityHours}
                onChange={(e) => setCapacityHours(e.target.value)}
                placeholder="Бюджет (ч.)"
                className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                required
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white"
              />
              <input
                required
                value={lead}
                onChange={(e) => setLead(e.target.value)}
                placeholder="Release Lead"
                className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white"
              />
            </div>

            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Цель релиза (описание)..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white"
            />

            <button
              type="submit"
              disabled={mutationLoading}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-all disabled:opacity-50"
            >
              {mutationLoading ? 'Сохранение...' : 'Создать релиз'}
            </button>
          </form>
        </div>

        {/* Form 2: Custom Business Operation — Allocate Task to Sprint */}
        <div className="glass-card p-4 sm:p-5 rounded-xl border border-purple-500/30 space-y-3">
          <h2 className="text-sm font-bold text-purple-300">
            🚀 Назначение задачи в спринт (Capacity Allocation)
          </h2>
          <p className="text-[11px] text-slate-400">
            Связывает Primary Entity (Tasks) и Secondary Entity (Sprints), проверяет лимит часов и рассчитывает риск деплоя.
          </p>

          {allocError && (
            <div className="p-2.5 rounded-lg bg-red-500/15 border border-red-500/40 text-red-300 text-xs">
              ⚠️ {allocError}
            </div>
          )}

          <form onSubmit={onQuickAllocate} className="space-y-2.5 text-xs">
            <div>
              <label className="block text-slate-300 mb-1">Свободная задача из каталога</label>
              <select
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white"
              >
                <option value="">-- Выберите задачу ({unassignedTasks.length} доступно) --</option>
                {unassignedTasks.slice(0, 40).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id} ({t.estimatedHours} ч. • {t.priority}) — {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1">Целевой релиз / спринт</label>
              <select
                value={selectedSprintId}
                onChange={(e) => setSelectedSprintId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white"
              >
                <option value="">-- Выберите спринт --</option>
                {sprints.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.version} — {s.name} (остаток {s.remainingHours} ч.)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1">Заметка к назначению</label>
              <input
                type="text"
                value={roleNote}
                onChange={(e) => setRoleNote(e.target.value)}
                placeholder="Например: Включено в регрессионное тестирование"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white"
              />
            </div>

            <button
              type="submit"
              disabled={mutationLoading}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg transition-all disabled:opacity-50"
            >
              {mutationLoading ? 'Выполняется...' : 'Назначить задачу в релиз'}
            </button>
          </form>
        </div>
      </div>

      {/* Sprints List */}
      {sprintsStatus === 'loading' && sprints.length === 0 && (
        <div className="text-center py-8 text-xs text-slate-400">Загрузка релизов...</div>
      )}

      {sprintsError && (
        <div className="p-4 glass-card border border-red-500/40 rounded-xl text-xs text-red-300">
          ⚠️ {sprintsError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {sprints.map((sprint) => (
          <div
            key={sprint.id}
            className="glass-card p-4 rounded-xl border border-slate-800 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono font-bold text-indigo-400">
                    {sprint.id} • {sprint.version}
                  </span>
                  <h3 className="text-sm font-bold text-white mt-0.5">{sprint.name}</h3>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold shrink-0">
                  {sprint.status}
                </span>
              </div>

              <p className="text-[11px] text-slate-400">{sprint.goal}</p>

              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px]">
                <div>
                  <span className="text-slate-500 block text-[10px]">Среда</span>
                  <span className="font-semibold text-slate-200">{sprint.environment}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Дата релиза</span>
                  <span className="font-mono text-slate-200">{sprint.targetDate}</span>
                </div>
              </div>

              {/* Capacity Progress Bar */}
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between text-slate-300">
                  <span>Загрузка бюджета:</span>
                  <span className="font-mono font-bold">
                    {sprint.usedHours} / {sprint.capacityHours} ч. ({sprint.utilizationPercent}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      sprint.utilizationPercent > 85 ? 'bg-amber-500' : 'bg-purple-500'
                    }`}
                    style={{ width: `${Math.min(100, sprint.utilizationPercent)}%` }}
                  ></div>
                </div>
              </div>

              {/* Assigned Tasks inside this Sprint */}
              <div className="space-y-1.5 pt-1">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Назначенные задачи ({sprint.assignedTasks.length}):
                </div>
                {sprint.assignedTasks.length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic">Задачи пока не назначены</p>
                ) : (
                  <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                    {sprint.assignedTasks.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-[11px]"
                      >
                        <Link
                          to={`/tasks/${t.id}`}
                          className="truncate text-slate-200 hover:text-indigo-400"
                        >
                          <span className="font-mono text-indigo-400 mr-1">{t.id}</span>
                          {t.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleUnassignTask(t.id)}
                          title="Снять со спринта"
                          className="text-slate-500 hover:text-red-400 shrink-0 px-1"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
              <Link
                to={`/tasks?sprintId=${sprint.id}`}
                className="text-indigo-400 hover:underline text-[11px]"
              >
                Фильтр в каталоге →
              </Link>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditingSprint(sprint)}
                  className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Удалить релиз ${sprint.version}?`)) {
                      handleDeleteSprint(sprint.id);
                    }
                  }}
                  className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-red-900/50 text-red-400 border border-slate-700"
                >
                  Удалить
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Allocation History Log */}
      <div className="glass-card p-4 sm:p-5 rounded-xl border border-slate-800 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Журнал релизных назначений (Third Resource — Allocations Log)
        </h3>
        {allocations.length === 0 ? (
          <p className="text-xs text-slate-500">Записей пока нет.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase text-slate-400">
                  <th className="py-2 pr-3">ID</th>
                  <th className="py-2 pr-3">Задача</th>
                  <th className="py-2 pr-3">Спринт</th>
                  <th className="py-2 pr-3">Часы</th>
                  <th className="py-2 pr-3">Риск</th>
                  <th className="py-2 pr-3">Комментарий</th>
                  <th className="py-2">Дата</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {allocations.map((a) => (
                  <tr key={a.id} className="text-slate-300">
                    <td className="py-2 pr-3 font-mono text-purple-300">{a.id}</td>
                    <td className="py-2 pr-3">
                      <Link to={`/tasks/${a.taskId}`} className="text-indigo-400 hover:underline font-mono">
                        {a.taskId}
                      </Link>
                    </td>
                    <td className="py-2 pr-3">{a.sprintName}</td>
                    <td className="py-2 pr-3 font-mono">{a.allocatedHours} ч.</td>
                    <td className="py-2 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          a.riskLevel === 'High'
                            ? 'bg-red-500/20 text-red-300'
                            : a.riskLevel === 'Moderate'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {a.riskLevel}
                      </span>
                    </td>
                    <td className="py-2 pr-3 text-slate-400">{a.roleNote}</td>
                    <td className="py-2 font-mono text-[11px] text-slate-500">{a.assignedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Sprint Modal */}
      {editingSprint && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="glass-card max-w-md w-full p-5 sm:p-6 rounded-xl border border-slate-700 my-auto">
            <h2 className="text-base font-bold text-white mb-4">
              Редактировать релиз: {editingSprint.id}
            </h2>
            <form onSubmit={onEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Версия</label>
                <input required name="version" defaultValue={editingSprint.version} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Название</label>
                <input required name="name" defaultValue={editingSprint.name} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 mb-1">Среда</label>
                  <select name="environment" defaultValue={editingSprint.environment} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white">
                    {SPRINT_ENVIRONMENTS.map((e) => <option key={e} value={e}>{e}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Статус</label>
                  <select name="status" defaultValue={editingSprint.status} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white">
                    {SPRINT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 mb-1">Бюджет часов</label>
                  <input required type="number" min="5" max="500" name="capacityHours" defaultValue={editingSprint.capacityHours} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Дата релиза</label>
                  <input required type="date" name="targetDate" defaultValue={editingSprint.targetDate} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Цель релиза</label>
                <textarea name="goal" rows="2" defaultValue={editingSprint.goal} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingSprint(null)} className="px-3 py-2 text-slate-400">Отмена</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold">Сохранить</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
