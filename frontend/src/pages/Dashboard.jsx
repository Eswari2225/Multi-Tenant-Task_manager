import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { taskService } from '../services/taskService.js';
import { authService } from '../services/authService.js';
import { getStoredUser } from '../utils/auth.js';
import TaskForm from '../components/TaskForm.jsx';
import TaskList from '../components/TaskList.jsx';
import './Dashboard.css';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await taskService.getTasks();
      setTasks(response.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (formData) => {
    setLoading(true);
    setError('');

    try {
      await taskService.createTask(formData);
      setShowForm(false);
      setEditingTask(null);
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTask = async (formData) => {
    setLoading(true);
    setError('');

    try {
      await taskService.updateTask(editingTask.id, formData);
      setShowForm(false);
      setEditingTask(null);
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      await taskService.deleteTask(taskId);
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Failed to delete task');
    } finally {
      setLoading(false);
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const filteredTasks =
    filterStatus === 'all'
      ? tasks
      : tasks.filter((task) => task.status === filterStatus);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Task Management System</h1>
          <div className="user-info">
            <span>👤 {user?.email}</span>
            {user?.role === 'ADMIN' && <span className="badge-admin">ADMIN</span>}
          </div>
        </div>
        <button onClick={handleLogout} className="btn-logout">
          Logout
        </button>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-container">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="dashboard-controls">
            <h2>{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
            {!showForm && (
              <button
                onClick={() => setShowForm(true)}
                className="btn-add-task"
              >
                + New Task
              </button>
            )}
          </div>

          {showForm && (
            <div className="form-container">
              <TaskForm
                onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
                initialData={editingTask}
                loading={loading}
              />
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingTask(null);
                }}
                className="btn-cancel"
              >
                Cancel
              </button>
            </div>
          )}

          <div className="tasks-section">
            <div className="tasks-header">
              <h2>Tasks</h2>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="status-filter"
              >
                <option value="all">All Tasks</option>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            {loading && tasks.length === 0 ? (
              <div className="loading">Loading tasks...</div>
            ) : (
              <TaskList
                tasks={filteredTasks}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
                loading={loading}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
