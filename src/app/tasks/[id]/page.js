'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { taskAPI } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';

export default function TaskDetailPage() {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }
    fetchTask();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  const fetchTask = async () => {
    try {
      const response = await taskAPI.getById(params.id);
      setTask(response.data.task);
      setFormData({
        ...response.data.task,
        dueDate: new Date(response.data.task.dueDate).toISOString().split('T')[0],
      });
    } catch (error) {
      console.error('Error fetching task:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await taskAPI.update(params.id, formData);
      setEditing(false);
      fetchTask();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this task?')) {
      try {
        await taskAPI.delete(params.id);
        router.push('/tasks');
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-gray-600">Loading task...</p>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-red-600">Task not found</p>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    const colors = {
      'completed': 'bg-green-200 text-green-800',
      'in-progress': 'bg-yellow-200 text-yellow-800',
      'pending': 'bg-gray-200 text-gray-800',
    };
    return colors[status] || 'bg-gray-200 text-gray-800';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'text-red-600';
      case 'medium':
        return 'text-yellow-600';
      case 'low':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Task Details</h1>
          <button
            onClick={() => router.push('/tasks')}
            className="text-blue-600 hover:underline"
          >
            Back to List
          </button>
        </div>

        {editing ? (
          <form onSubmit={handleUpdate} className="bg-white p-6 rounded-lg shadow">
            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border rounded-lg text-gray-800"
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description || ''}
                onChange={handleChange}
                rows="4"
                className="w-full px-3 py-2 border rounded-lg text-gray-800"
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Due Date</label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border rounded-lg text-gray-800"
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border rounded-lg text-gray-800"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Priority</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border rounded-lg text-gray-800"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 mb-2">Category</label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border rounded-lg text-gray-800"
              />
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Title</h3>
              <p className="text-lg text-gray-800">{task.title}</p>
            </div>

            {task.description && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-500 uppercase">Description</h3>
                <p className="text-lg text-gray-800">{task.description}</p>
              </div>
            )}

            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Due Date</h3>
              <p className="text-lg text-gray-800">
                {new Date(task.dueDate).toLocaleDateString()}
              </p>
            </div>

            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Status</h3>
              <span className={`inline-block px-3 py-1 rounded text-sm font-semibold ${getStatusBadge(task.status)}`}>
                {task.status}
              </span>
            </div>

            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Priority</h3>
              <p className={`text-lg font-semibold capitalize ${getPriorityColor(task.priority)}`}>
                {task.priority}
              </p>
            </div>

            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Category</h3>
              <p className="text-lg text-gray-800">{task.category}</p>
            </div>

            <div className="flex space-x-4 mt-6">
              <button
                onClick={() => setEditing(true)}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
              >
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}