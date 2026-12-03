import React from 'react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto glass-card p-5 sm:p-6 rounded-xl space-y-5">
      <h1 className="text-lg sm:text-xl font-bold text-white border-b border-slate-800 pb-3">
        О проекте DevTask Hub (End-Term Project)
      </h1>

      <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
        <p>
          <strong>DevTask Hub (Sprint & Release Orchestrator)</strong> — система управления инженерными задачами, релизами и распределением загрузки команды с поддержкой офлайн-режима PWA.
        </p>
      </div>

      <div className="bg-slate-900/80 p-4 sm:p-5 rounded-xl border border-slate-800 text-xs space-y-2 text-slate-300">
        <h3 className="font-bold text-indigo-400 mb-2">Реализованные модули:</h3>
        <div><strong>Студент:</strong> Медеу Сейдали</div>
        <div><strong>3 API-ресурса:</strong> Tasks (120+ записей, API-поиск, 5+ фильтров, пагинация), Releases/Sprints (полный CRUD), Sprint Allocations (назначение задач в релизы с проверкой бюджета часов и оценкой риска)</div>
        <div><strong>State & Hooks:</strong> Redux Toolkit (`tasks`, `sprints`, `workspace`), `createSelector`, `useDebounce`, `useTaskCatalog`, `useSprintOrchestrator`, `usePWA`</div>
        <div><strong>Auth & Isolation:</strong> Firebase Authentication, защищенные маршруты и изоляция избранного/заметок по UID пользователя</div>
      </div>

      <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
        <Link
          to="/tasks"
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold text-center"
        >
          Каталог задач
        </Link>
        <Link
          to="/sprints"
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold text-center"
        >
          Релизы и спринты
        </Link>
      </div>
    </div>
  );
}
