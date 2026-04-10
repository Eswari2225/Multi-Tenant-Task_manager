import React from 'react';
import './TaskList.css';

export const TaskList = ({ tasks, onEdit, onDelete, loading = false }) => {
  const getPriorityClass = (priority) => {
    const priorityMap = {
      LOW: 'priority-low',
      MEDIUM: 'priority-medium',
      HIGH: 'priority-high',
      URGENT: 'priority-urgent',
    };
    return priorityMap[priority] || '';
  };

  const getStatusClass = (status) => {
    const statusMap = {
      TODO: 'status-todo',
      IN_PROGRESS: 'status-in-progress',
      COMPLETED: 'status-completed',
      CANCELLED: 'status-cancelled',
    };
    return statusMap[status] || '';
  };

  if (tasks.length === 0) {
    return <div className="no-tasks">No tasks found. Create one to get started!</div>;
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <div key={task.id} className="task-card">
          <div className="task-header">
            <h3>{task.title}</h3>
            <div className="task-badges">
              <span className={`badge status ${getStatusClass(task.status)}`}>
                {task.status.replace(/_/g, ' ')}
              </span>
              <span className={`badge priority ${getPriorityClass(task.priority)}`}>
                {task.priority}
              </span>
            </div>
          </div>

          {task.description && (
            <p className="task-description">{task.description}</p>
          )}

          <div className="task-meta">
            {task.dueDate && (
              <span className="meta-item">
                📅 Due: {new Date(task.dueDate).toLocaleDateString()}
              </span>
            )}
            <span className="meta-item">
              👤 Created: {new Date(task.createdAt).toLocaleDateString()}
            </span>
          </div>

          <div className="task-actions">
            <button
              onClick={() => onEdit(task)}
              className="btn-edit"
              disabled={loading}
            >
              ✏️ Edit
            </button>
            <button
              onClick={() => onDelete(task.id)}
              className="btn-delete"
              disabled={loading}
            >
              🗑️ Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TaskList;
