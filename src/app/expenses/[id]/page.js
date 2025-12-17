'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { expenseAPI } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';

export default function ExpenseDetailPage() {
  const [expense, setExpense] = useState(null);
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
    fetchExpense();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  const fetchExpense = async () => {
    try {
      const response = await expenseAPI.getById(params.id);
      setExpense(response.data.expense);
      setFormData({
        ...response.data.expense,
        date: new Date(response.data.expense.date).toISOString().split('T')[0],
      });
    } catch (error) {
      console.error('Error fetching expense:', error);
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
      await expenseAPI.update(params.id, formData);
      setEditing(false);
      fetchExpense();
    } catch (error) {
      console.error('Error updating expense:', error);
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this expense?')) {
      try {
        await expenseAPI.delete(params.id);
        router.push('/expenses');
      } catch (error) {
        console.error('Error deleting expense:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-gray-600">Loading expense...</p>
      </div>
    );
  }

  if (!expense) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-red-600">Expense not found</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Expense Details</h1>
          <button
            onClick={() => router.push('/expenses')}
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
              <label className="block text-gray-700 mb-2">Amount</label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border rounded-lg text-gray-800"
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Type</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border rounded-lg text-gray-800"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div className="mb-4">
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

            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Payment Method</label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border rounded-lg text-gray-800"
              >
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Date</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border rounded-lg text-gray-800"
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description || ''}
                onChange={handleChange}
                rows="4"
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
              <p className="text-lg text-gray-800">{expense.title}</p>
            </div>

            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Amount</h3>
              <p className={`text-2xl font-bold ${expense.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                {expense.type === 'income' ? '+' : '-'}${expense.amount}
              </p>
            </div>

            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Type</h3>
              <p className="text-lg text-gray-800 capitalize">{expense.type}</p>
            </div>

            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Category</h3>
              <p className="text-lg text-gray-800">{expense.category}</p>
            </div>

            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Payment Method</h3>
              <p className="text-lg text-gray-800">{expense.paymentMethod}</p>
            </div>

            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Date</h3>
              <p className="text-lg text-gray-800">
                {new Date(expense.date).toLocaleDateString()}
              </p>
            </div>

            {expense.description && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-500 uppercase">Description</h3>
                <p className="text-lg text-gray-800">{expense.description}</p>
              </div>
            )}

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