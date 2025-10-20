'use client';

import { useEffect, useState } from 'react';
import { getTodos, updateTodoStatus, createTodo } from '@/lib/todos';

type Todo = {
  id: number;
  title: string;
  description?: string;
  statustodo: 'open' | 'in_progress' | 'done';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
  completedAt?: string;
  progress?: number;
  category?: string;
  attachments?: { id: number; url: string; name: string }[];
};

export default function TodosPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [newTodoTitle, setNewTodoTitle] = useState<string>('');

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const data = await getTodos();
      setTodos(data);
    } catch (err) {
      console.error('Todos fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (todoId: number, newStatus: Todo['statustodo']) => {
    try {
      const updated = await updateTodoStatus(todoId, newStatus);
      setTodos((prev: Todo[]) =>
        prev.map((t: Todo) => (t.id === updated.id ? updated : t))
      );
    } catch (err) {
      console.error('Update todo status error:', err);
    }
  };

  const handleCreateTodo = async () => {
    if (!newTodoTitle.trim()) return;
    try {
      const created = await createTodo({
        title: newTodoTitle,
        statustodo: 'open',
      });
      setTodos((prev: Todo[]) => [...prev, created]);
      setNewTodoTitle('');
    } catch (err) {
      console.error('Create todo error:', err);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  if (loading) return <div>Loading todos...</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Todos</h1>

      <div className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="New Todo Title"
          value={newTodoTitle}
          onChange={(e) => setNewTodoTitle(e.target.value)}
          className="border rounded px-2 py-1 flex-1"
        />
        <button
          onClick={handleCreateTodo}
          className="bg-blue-600 text-white px-4 py-1 rounded"
        >
          Add
        </button>
      </div>

      <ul className="space-y-2">
        {todos.map((todo: Todo) => (
          <li key={todo.id} className="border p-2 rounded flex justify-between items-center">
            <div>
              <div className="font-semibold">{todo.title}</div>
              <div className="text-sm text-gray-600">{todo.description}</div>
              <div className="text-xs text-gray-500">
                Status: {todo.statustodo} | Priority: {todo.priority || 'medium'} | Category: {todo.category || 'general'}
              </div>
              {todo.dueDate && (
                <div className="text-xs text-gray-400">Due: {new Date(todo.dueDate).toLocaleDateString()}</div>
              )}
              {todo.completedAt && (
                <div className="text-xs text-gray-400">Completed: {new Date(todo.completedAt).toLocaleDateString()}</div>
              )}
              {typeof todo.progress === 'number' && (
                <div className="text-xs text-gray-400">Progress: {todo.progress}%</div>
              )}
            </div>

            <select
              value={todo.statustodo}
              onChange={(e) =>
                handleStatusChange(todo.id, e.target.value as Todo['statustodo'])
              }
              className="border px-2 py-1 rounded"
            >
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}
