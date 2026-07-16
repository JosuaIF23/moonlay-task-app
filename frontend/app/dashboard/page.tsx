'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, clearToken, getToken } from '@/lib/api';
import type { Task, User } from '@/lib/types';
import TaskDialog from '@/components/TaskDialog';
import ChatBox from '@/components/ChatBox';

const STATUS_STYLES: Record<string, string> = {
  Todo: 'bg-gray-100 text-gray-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Done: 'bg-green-100 text-green-700',
};

export default function DashboardPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  async function loadData() {
    const [tasksData, usersData] = await Promise.all([
      api('/tasks'),
      api('/users'),
    ]);
    setTasks(tasksData);
    setUsers(usersData);
  }

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }
    let active = true;
    (async () => {
      try {
        await loadData();
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleLogout() {
    clearToken();
    router.replace('/login');
  }

  function openCreate() {
    setEditingTask(null);
    setDialogOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setDialogOpen(true);
  }

  function handleSaved() {
    setDialogOpen(false);
    loadData();
  }

  async function handleDelete(task: Task) {
    if (!confirm(`Hapus task "${task.title}"?`)) return;
    try {
      await api(`/tasks/${task.id}`, { method: 'DELETE' });
      loadData();
    } catch (err) {
      console.error(err);
    }
  }

  const filteredTasks = tasks.filter((task) => {
    const keyword = search.toLowerCase();
    const matchSearch =
      task.title.toLowerCase().includes(keyword) ||
      (task.description ?? '').toLowerCase().includes(keyword);
    const matchStatus = statusFilter ? task.status === statusFilter : true;
    return matchSearch && matchStatus;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <h1 className="text-xl font-semibold text-gray-900">Task Manager</h1>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Cari judul / deskripsi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-56 rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
            >
              <option value="">Semua status</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="Done">Done</option>
            </select>
          </div>
          <button
            onClick={openCreate}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            + Task Baru
          </button>
        </div>

        {loading ? (
          <p className="text-gray-500">Memuat...</p>
        ) : filteredTasks.length === 0 ? (
          <p className="text-gray-500">
            {tasks.length === 0
              ? 'Belum ada task.'
              : 'Tidak ada task yang cocok.'}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h3 className="font-medium text-gray-900">{task.title}</h3>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[task.status]}`}
                  >
                    {task.status}
                  </span>
                </div>
                {task.description && (
                  <p className="mb-3 text-sm text-gray-600">
                    {task.description}
                  </p>
                )}
                <div className="mb-4 space-y-0.5 text-xs text-gray-500">
                  <p>Assignee: {task.assignee ? task.assignee.name : '-'}</p>
                  <p>
                    Deadline:{' '}
                    {task.deadline
                      ? new Date(task.deadline).toLocaleDateString('id-ID')
                      : '-'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEdit(task)}
                    className="rounded-md border border-gray-300 px-3 py-1 text-xs text-gray-700 hover:bg-gray-50"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(task)}
                    className="rounded-md border border-red-200 px-3 py-1 text-xs text-red-600 hover:bg-red-50"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {dialogOpen && (
        <TaskDialog
          users={users}
          task={editingTask}
          onClose={() => setDialogOpen(false)}
          onSaved={handleSaved}
        />
      )}
      <ChatBox />
    </div>
  );
}
