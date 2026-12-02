import React, { useState, useEffect, useCallback } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Plus, 
  Layers, 
  Clock, 
  CheckCheck, 
  Percent, 
  Search,
  Sparkles,
  Server
} from 'lucide-react';

const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  const { protocol, hostname, port } = window.location;
  // On Kubernetes NodePort (30080), backend is exposed on NodePort 30800
  if (port === '30080') {
    return `${protocol}//${hostname}:30800`;
  }
  // On Ingress (port 80/443), use same-origin /api
  if (!port || port === '80' || port === '443') {
    return '';
  }
  // On Docker Compose (3000) or Vite dev server (5173), backend is on port 8000
  return `${protocol}//${hostname}:8000`;
};

const API_BASE_URL = getApiBaseUrl();

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, completion_rate: 0 });
  const [loading, setLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(false);
  
  // Filters & Search
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Work');
  const [priority, setPriority] = useState('Medium');
  const [submitting, setSubmitting] = useState(false);

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    try {
      let url = `${API_BASE_URL}/api/tasks?`;
      if (selectedCategory !== 'All') {
        url += `category=${encodeURIComponent(selectedCategory)}&`;
      }
      if (searchQuery.trim()) {
        url += `search=${encodeURIComponent(searchQuery.trim())}&`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
        setBackendOnline(true);
      }
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setBackendOnline(false);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, searchQuery]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/stats`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
    fetchStats();
  }, [fetchTasks, fetchStats]);

  // Handle Add Task
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          priority
        }),
      });

      if (res.ok) {
        setTitle('');
        setDescription('');
        fetchTasks();
        fetchStats();
      }
    } catch (err) {
      alert('Failed to connect to backend server. Make sure Python FastAPI is running.');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Toggle Task
  const handleToggle = async (id) => {
    // Optimistic UI update
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));

    try {
      const res = await fetch(`${API_BASE_URL}/api/tasks/${id}/toggle`, {
        method: 'PATCH'
      });
      if (res.ok) {
        fetchStats();
      } else {
        fetchTasks();
      }
    } catch (err) {
      fetchTasks();
    }
  };

  // Handle Delete Task
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setTasks(prev => prev.filter(t => t.id !== id));
        fetchStats();
      }
    } catch (err) {
      alert('Failed to delete task.');
    }
  };

  const categories = ['All', 'Work', 'Personal', 'Learning', 'General'];

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="brand">
          <div className="brand-icon">
            <Sparkles size={24} color="#ffffff" />
          </div>
          <div>
            <h1 className="brand-title">TaskFlow</h1>
            <p className="brand-subtitle">React 18 + Python FastAPI Demo Full-Stack App</p>
          </div>
        </div>

        <div className="api-badge" style={{
          background: backendOnline ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
          color: backendOnline ? '#34d399' : '#f87171',
          borderColor: backendOnline ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'
        }}>
          <span className="status-dot" style={{
            backgroundColor: backendOnline ? '#34d399' : '#f87171',
            boxShadow: backendOnline ? '0 0 8px #34d399' : '0 0 8px #f87171'
          }} />
          <Server size={14} />
          {backendOnline ? 'FastAPI Connected (Port 8000)' : 'Backend Disconnected'}
        </div>
      </header>

      {/* Stats Cards */}
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper stat-total">
            <Layers size={20} />
          </div>
          <div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper stat-pending">
            <Clock size={20} />
          </div>
          <div>
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-label">In Progress</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper stat-done">
            <CheckCheck size={20} />
          </div>
          <div>
            <div className="stat-value">{stats.completed}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper stat-rate">
            <Percent size={20} />
          </div>
          <div>
            <div className="stat-value">{stats.completion_rate}%</div>
            <div className="stat-label">Completion Rate</div>
          </div>
        </div>
      </section>

      {/* Add Task Form */}
      <section className="form-card">
        <form onSubmit={handleAddTask} className="form-grid">
          <div className="input-row">
            <input
              type="text"
              placeholder="What needs to be done?..."
              className="input-field"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <select
              className="select-field"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Work">Work</option>
              <option value="Personal">Personal</option>
              <option value="Learning">Learning</option>
              <option value="General">General</option>
            </select>

            <select
              className="select-field"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <button type="submit" className="btn-primary" disabled={submitting}>
              <Plus size={18} />
              <span>{submitting ? 'Adding...' : 'Add Task'}</span>
            </button>
          </div>

          <input
            type="text"
            placeholder="Add optional notes or description..."
            className="input-field"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </form>
      </section>

      {/* Filter and Search Controls */}
      <section className="controls-bar">
        <div className="filter-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`filter-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="search-input-wrapper">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search tasks..."
            className="input-field"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </section>

      {/* Task List */}
      <section className="tasks-list">
        {loading ? (
          <div className="empty-state">Loading tasks from database...</div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <Layers size={36} style={{ margin: '0 auto 12px auto', opacity: 0.5 }} />
            <p>No tasks found. Create a new task above to get started!</p>
          </div>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
              <div className="task-left">
                <button
                  type="button"
                  className={`checkbox-btn ${task.completed ? 'checked' : ''}`}
                  onClick={() => handleToggle(task.id)}
                  title={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
                >
                  {task.completed ? (
                    <CheckCircle2 size={22} />
                  ) : (
                    <Circle size={22} />
                  )}
                </button>

                <div className="task-content">
                  <h3 className={`task-title ${task.completed ? 'done' : ''}`}>
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}
                  <div className="task-meta">
                    <span className={`badge badge-${task.category.toLowerCase()}`}>
                      {task.category}
                    </span>
                    <span className={`badge priority-${task.priority.toLowerCase()}`}>
                      {task.priority} Priority
                    </span>
                  </div>
                </div>
              </div>

              <div className="task-actions">
                <button
                  className="btn-icon-danger"
                  onClick={() => handleDelete(task.id)}
                  title="Delete task"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Footer */}
      <footer className="footer">
        Built with <strong>Python FastAPI</strong> (Backend) & <strong>React + Vite</strong> (Frontend)
      </footer>
    </div>
  );
}

