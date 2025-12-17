'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { expenseAPI, taskAPI } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';
import ExpenseChart from '@/components/ExpenseChart';
import TaskChart from '@/components/TaskChart';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }
    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const [expenseSummary, taskSummary, recentExpenses, recentTasks] = await Promise.all([
        expenseAPI.getSummary(),
        taskAPI.getSummary(),
        expenseAPI.getAll({ limit: 5, sortBy: 'date', sortOrder: 'desc' }),
        taskAPI.getAll({ limit: 5, sortBy: 'dueDate', sortOrder: 'desc' }),
      ]);

      setData({
        expenseSummary: expenseSummary.data,
        taskSummary: taskSummary.data,
        recentExpenses: recentExpenses.data.expenses || [],
        recentTasks: recentTasks.data.tasks || [],
      });
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.response?.data?.message || 'Failed to load dashboard data');
      
      if (err.response?.status === 401) {
        router.push('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p className="font-bold">Error</p>
          <p>{error}</p>
          <button
            onClick={fetchDashboardData}
            className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-red-600">No data available</p>
      </div>
    );
  }

  const { expenseSummary, taskSummary, recentExpenses, recentTasks } = data;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Dashboard</h1>

      {/* Expense Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-green-100 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700">Total Income</h3>
          <p className="text-3xl font-bold text-green-600">
            ${expenseSummary.summary.totalIncome.toFixed(2)}
          </p>
        </div>

        <div className="bg-red-100 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700">Total Expense</h3>
          <p className="text-3xl font-bold text-red-600">
            ${expenseSummary.summary.totalExpense.toFixed(2)}
          </p>
        </div>

        <div className="bg-blue-100 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700">Net Balance</h3>
          <p className={`text-3xl font-bold ${expenseSummary.summary.netBalance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
            ${expenseSummary.summary.netBalance.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Task Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-purple-100 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700">Total Tasks</h3>
          <p className="text-3xl font-bold text-purple-600">
            {taskSummary.summary.totalTasks}
          </p>
        </div>

        <div className="bg-green-100 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700">Completed Tasks</h3>
          <p className="text-3xl font-bold text-green-600">
            {taskSummary.summary.completedTasks}
          </p>
        </div>

        <div className="bg-yellow-100 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700">Pending Tasks</h3>
          <p className="text-3xl font-bold text-yellow-600">
            {taskSummary.summary.pendingTasks}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">Expenses by Category</h3>
          {expenseSummary.categoryBreakdown && expenseSummary.categoryBreakdown.length > 0 ? (
            <ExpenseChart data={expenseSummary.categoryBreakdown} />
          ) : (
            <p className="text-gray-500 text-center py-8">No expense data available</p>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">Tasks by Status</h3>
          {taskSummary.statusBreakdown && taskSummary.statusBreakdown.length > 0 ? (
            <TaskChart data={taskSummary.statusBreakdown} />
          ) : (
            <p className="text-gray-500 text-center py-8">No task data available</p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">Recent Expenses</h3>
          {recentExpenses.length > 0 ? (
            <div className="space-y-3">
              {recentExpenses.map((expense) => (
                <div key={expense._id} className="border-b pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-800">{expense.title}</p>
                      <p className="text-sm text-gray-600">{expense.category}</p>
                    </div>
                    <p className={`font-bold ${expense.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                      {expense.type === 'income' ? '+' : '-'}${expense.amount}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(expense.date).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No recent expenses</p>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">Recent Tasks</h3>
          {recentTasks.length > 0 ? (
            <div className="space-y-3">
              {recentTasks.map((task) => (
                <div key={task._id} className="border-b pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-800">{task.title}</p>
                      <p className="text-sm text-gray-600">{task.category}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      task.status === 'completed' ? 'bg-green-200 text-green-800' :
                      task.status === 'in-progress' ? 'bg-yellow-200 text-yellow-800' :
                      'bg-gray-200 text-gray-800'
                    }`}>
                      {task.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No recent tasks</p>
          )}
        </div>
      </div>
    </div>
  );
}
