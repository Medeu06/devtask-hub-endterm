import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchTasks } from '../store/slices/tasksSlice.js';
import {
  selectBookmarkedTasksWithNotes,
  selectPersonalAllocations,
} from '../store/selectors/appSelectors.js';
import { useSprintOrchestrator } from '../hooks/useSprintOrchestrator.js';

export default function ProfilePage() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const bookmarkedTasks = useSelector(selectBookmarkedTasksWithNotes);
  const personalAllocations = useSelector(selectPersonalAllocations);
  const { handleToggleBookmark, handleSaveTaskNote } = useSprintOrchestrator();

  const [editingNoteId, setEditingNoteId] = useState(null);
  const [draftNote, setDraftNote] = useState('');

  useEffect(() => {
    dispatch(fetchTasks({ pageSize: 12 }));
  }, [dispatch]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      alert(`Ошибка при выходе: ${err.message}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 my-4 sm:my-6">
      {/* Account Summary Card */}
      <div className="glass-card p-5 sm:p-6 rounded-xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
              Authenticated Personal Workspace 🔒
            </span>
            <h1 className="text-lg sm:text-xl font-bold text-white mt-1">Профиль разработчика</h1>
          </div>
          <button
            onClick={handleLogout}
            className="w-full sm:w-auto px-4 py-2.5 bg-red-950/60 hover:bg-red-900 text-red-300 text-xs font-bold rounded-lg border border-red-800/60 transition-all"
          >
            Выйти из аккаунта
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-900/80 p-4 rounded-xl border border-slate-800 text-xs">
          <div>
            <span className="text-slate-500 block text-[10px]">Email аккаунта</span>
            <span className="font-bold text-white break-all">{currentUser?.email}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px]">Уникальный UID (Изоляция данных)</span>
            <span className="font-mono text-indigo-300 font-bold break-all">{currentUser?.uid}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px]">Провайдер входа</span>
            <span className="text-slate-300 font-semibold">
              {currentUser?.providerData?.[0]?.providerId === 'google.com'
                ? '🌐 Google OAuth'
                : '✉️ Email / Password'}
            </span>
          </div>
        </div>
      </div>

      {/* Personalized Bookmarks & Editable Notes */}
      <div className="glass-card p-5 sm:p-6 rounded-xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white">
              ★ Избранные задачи и личные заметки ({bookmarkedTasks.length})
            </h2>
            <p className="text-[11px] text-slate-400">
              Привязаны строго к вашему UID — сохраняются после выхода и повторного входа
            </p>
          </div>
          <Link to="/tasks" className="text-xs text-indigo-400 hover:underline">
            + Добавить из каталога
          </Link>
        </div>

        {bookmarkedTasks.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-800 text-center text-xs text-slate-400">
            У вас пока нет сохраненных задач. Нажмите «☆» на карточке задачи, чтобы добавить её сюда.
          </div>
        ) : (
          <div className="space-y-3">
            {bookmarkedTasks.map((task) => (
              <div
                key={task.id}
                className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono font-bold text-indigo-400">{task.id}</span>
                    <Link
                      to={`/tasks/${task.id}`}
                      className="font-bold text-white hover:text-indigo-400 truncate"
                    >
                      {task.title}
                    </Link>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteId(task.id);
                        setDraftNote(task.personalNote || '');
                      }}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
                    >
                      ✎ Заметка
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(task.id)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-red-900/50 text-red-400 border border-slate-700"
                    >
                      Удалить
                    </button>
                  </div>
                </div>

                {editingNoteId === task.id ? (
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <input
                      type="text"
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      placeholder="Введите личную заметку..."
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-white"
                    />
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          handleSaveTaskNote(task.id, draftNote);
                          setEditingNoteId(null);
                        }}
                        className="px-3 py-1.5 bg-amber-600 text-white font-bold rounded-lg"
                      >
                        Сохранить
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingNoteId(null)}
                        className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg"
                      >
                        Отмена
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 bg-slate-950/70 px-3 py-2 rounded-lg border border-slate-800/80">
                    📝 {task.personalNote ? task.personalNote : 'Заметка не добавлена'}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* User Personal Sprint Allocation Activity */}
      <div className="glass-card p-5 sm:p-6 rounded-xl border border-slate-800 space-y-3">
        <h2 className="text-sm sm:text-base font-bold text-white">
          🚀 Моя активность по распределению в спринты ({personalAllocations.length})
        </h2>
        {personalAllocations.length === 0 ? (
          <p className="text-xs text-slate-400">
            Вы еще не назначали задачи в спринты под этим аккаунтом.
          </p>
        ) : (
          <div className="space-y-2 text-xs">
            {personalAllocations.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-lg bg-slate-900/70 border border-slate-800 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="font-mono text-indigo-400 font-bold mr-2">{item.taskId}</span>
                  <span className="text-white font-semibold">{item.sprintName}</span>
                  <span className="text-slate-400 ml-2">({item.allocatedHours} ч.)</span>
                </div>
                <span className="font-mono text-[11px] text-slate-500">{item.assignedAt}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
