import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchTasks } from '../store/slices/tasksSlice.js';
import { fetchSprintsAndAllocations } from '../store/slices/sprintsSlice.js';
import { setDashboardAssignee } from '../store/slices/workspaceSlice.js';
import {
  selectAssigneesList,
  selectDashboardAssignee,
  selectDashboardAnalytics,
} from '../store/selectors/appSelectors.js';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const assignees = useSelector(selectAssigneesList);
  const selectedAssignee = useSelector(selectDashboardAssignee);
  const {
    totalCount,
    completedCount,
    assignedToSprintCount,
    totalHours,
    completionRate,
    globalCapacityRate,
    highRiskCount,
    categoryBreakdown,
    priorityBreakdown,
    enrichedSprints,
  } = useSelector(selectDashboardAnalytics);

  useEffect(() => {
    dispatch(fetchTasks({ pageSize: 12 }));
    dispatch(fetchSprintsAndAllocations());
  }, [dispatch]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 glass-card p-4 rounded-xl">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-white">
            Дашборд аналитики и релизов 🔒
          </h1>
          <p className="text-xs text-slate-400">
            5 вычисляемых метрик и 3 аналитических среза по задачам и спринтам
          </p>
        </div>
        <div className="flex flex-col xs:flex-row sm:items-center gap-2 text-xs w-full sm:w-auto">
          <span className="text-slate-400 shrink-0">Исполнитель:</span>
          <select
            value={selectedAssignee}
            onChange={(e) => dispatch(setDashboardAssignee(e.target.value))}
            className="w-full sm:w-auto bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="All">Все исполнители</option>
            {assignees.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 5 Calculated Statistics */}
      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="glass-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-bold">1. Всего задач</span>
          <p className="text-2xl font-black text-white mt-1">{totalCount}</p>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <span className="text-[10px] text-emerald-400 uppercase font-bold">2. Завершено</span>
          <p className="text-2xl font-black text-emerald-400 mt-1">
            {completedCount} ({completionRate}%)
          </p>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <span className="text-[10px] text-purple-400 uppercase font-bold">3. В релизах</span>
          <p className="text-2xl font-black text-purple-400 mt-1">{assignedToSprintCount}</p>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <span className="text-[10px] text-indigo-400 uppercase font-bold">4. Объем работ</span>
          <p className="text-2xl font-black text-indigo-400 mt-1">{totalHours} ч.</p>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <span className="text-[10px] text-amber-400 uppercase font-bold">5. Загрузка спринтов</span>
          <p className="text-2xl font-black text-amber-400 mt-1">{globalCapacityRate}%</p>
          <span className="text-[10px] text-slate-500">Высокий риск: {highRiskCount}</span>
        </div>
      </div>

      {/* 3 Interactive Data Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Breakdown 1: Categories */}
        <div className="glass-card p-4 sm:p-5 rounded-xl space-y-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Срез 1: По категориям
          </h3>
          <div className="space-y-2.5">
            {categoryBreakdown.map(({ category, count, percent }) => (
              <Link
                key={category}
                to={`/tasks?category=${encodeURIComponent(category)}`}
                className="block space-y-1 text-xs group"
              >
                <div className="flex justify-between text-slate-300 group-hover:text-indigo-400">
                  <span>{category}</span>
                  <span>{count} ({percent}%)</span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Breakdown 2: Sprint Capacity Utilization */}
        <div className="glass-card p-4 sm:p-5 rounded-xl space-y-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Срез 2: Загрузка релизов
          </h3>
          <div className="space-y-2.5">
            {enrichedSprints.map((sp) => (
              <Link
                key={sp.id}
                to={`/tasks?sprintId=${sp.id}`}
                className="block p-2.5 bg-slate-900/60 hover:bg-slate-900 rounded-lg border border-slate-800 text-xs space-y-1.5"
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-purple-300">{sp.version}</span>
                  <span className="font-mono text-[11px] text-slate-300">
                    {sp.usedHours}/{sp.capacityHours} ч.
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-500 rounded-full"
                    style={{ width: `${Math.min(100, sp.utilizationPercent)}%` }}
                  ></div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Breakdown 3: Priority Distribution */}
        <div className="glass-card p-4 sm:p-5 rounded-xl space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Срез 3: По приоритетам
            </h3>
            <div className="space-y-2">
              {priorityBreakdown.map(({ priority, count }) => (
                <Link
                  key={priority}
                  to={`/tasks?priority=${priority}`}
                  className="flex items-center justify-between p-2.5 bg-slate-900/60 hover:bg-slate-900 rounded-lg border border-slate-800 text-xs"
                >
                  <span className="font-bold text-slate-200">{priority}</span>
                  <span className="px-2.5 py-0.5 rounded bg-slate-800 text-indigo-300 font-mono font-bold">
                    {count} задач
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-between text-xs">
            <Link to="/tasks" className="text-indigo-400 hover:underline">
              Каталог задач →
            </Link>
            <Link to="/sprints" className="text-purple-400 hover:underline">
              Управление спринтами →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
