
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const priorityColors = {
  low: '#4caf50',
  medium: '#ff9800',
  high: '#f44336',
};

function Dashboard() {
  const { tasks, setTasks } = useTasks();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    project: '',
    labels: '',
    priority: 'medium',
    dueDate: '',
  });
  const [adding, setAdding] = useState(false);
  const [filter, setFilter] = useState('all'); // all, completed, uncompleted

  // 全局API错误处理（如token过期）
  const handleApiError = (err, fallbackMsg) => {
    if (err.response?.status === 401) {
      logout();
      navigate('/login');
    } else {
      setError(err.response?.data?.message || fallbackMsg);
    }
  };

  // 获取任务列表
  useEffect(() => {
    async function fetchTasks() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/api/tasks');
        setTasks(res.data);
      } catch (err) {
        handleApiError(err, '获取任务失败');
      } finally {
        setLoading(false);
      }
    }
    fetchTasks();
    // eslint-disable-next-line
  }, []);

  // 处理表单输入
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 添加新任务
  const handleAddTask = async (e) => {
    e.preventDefault();
    setAdding(true);
    setError('');
    try {
      const payload = {
        ...form,
        labels: form.labels ? form.labels.split(',').map(l => l.trim()) : [],
      };
      const res = await api.post('/api/tasks', payload);
      setTasks([res.data, ...tasks]);
      setForm({ title: '', description: '', project: '', labels: '', priority: 'medium', dueDate: '' });
      setShowForm(false);
    } catch (err) {
      handleApiError(err, '添加任务失败');
    } finally {
      setAdding(false);
    }
  };

  // 切换完成状态
  const handleToggleCompleted = async (task) => {
    try {
      const res = await api.put(`/api/tasks/${task._id}`, { completed: !task.completed });
      setTasks(tasks.map(t => t._id === task._id ? res.data : t));
    } catch (err) {
      handleApiError(err, '更新任务失败');
    }
  };

  // 删除任务
  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/tasks/${id}`);
      setTasks(tasks.filter(t => t._id !== id));
    } catch (err) {
      handleApiError(err, '删除任务失败');
    }
  };

  // 任务筛选
  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed;
    if (filter === 'uncompleted') return !task.completed;
    return true;
  });

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
      <h2>任务仪表板</h2>
      <div style={{ marginBottom: 16 }}>
        <button onClick={() => setShowForm(!showForm)} disabled={adding || loading}>
          {showForm ? '取消' : '添加新任务'}
        </button>
        <span style={{ marginLeft: 24 }}>
          筛选：
          <select value={filter} onChange={e => setFilter(e.target.value)} style={{ marginLeft: 8 }}>
            <option value="all">全部</option>
            <option value="completed">已完成</option>
            <option value="uncompleted">未完成</option>
          </select>
        </span>
      </div>
      {showForm && (
        <form onSubmit={handleAddTask} style={{ margin: '16px 0', padding: 16, border: '1px solid #ccc', borderRadius: 8 }}>
          <div>
            <label>标题：</label>
            <input name="title" value={form.title} onChange={handleChange} required disabled={adding} />
          </div>
          <div>
            <label>描述：</label>
            <input name="description" value={form.description} onChange={handleChange} disabled={adding} />
          </div>
          <div>
            <label>项目：</label>
            <input name="project" value={form.project} onChange={handleChange} disabled={adding} />
          </div>
          <div>
            <label>标签（逗号分隔）：</label>
            <input name="labels" value={form.labels} onChange={handleChange} disabled={adding} />
          </div>
          <div>
            <label>优先级：</label>
            <select name="priority" value={form.priority} onChange={handleChange} disabled={adding}>
              <option value="low">低</option>
              <option value="medium">中</option>
              <option value="high">高</option>
            </select>
          </div>
          <div>
            <label>截止日期：</label>
            <input name="dueDate" type="date" value={form.dueDate} onChange={handleChange} disabled={adding} />
          </div>
          <button type="submit" disabled={adding}>{adding ? '提交中...' : '提交'}</button>
        </form>
      )}
      {error && <div style={{ color: 'red', margin: '8px 0' }}>{error}</div>}
      {loading ? (
        <div style={{ margin: '24px 0' }}>
          <span className="spinner" style={{ display: 'inline-block', width: 24, height: 24, border: '3px solid #ccc', borderTop: '3px solid #333', borderRadius: '50%', animation: 'spin 1s linear infinite', verticalAlign: 'middle' }}></span>
          <span style={{ marginLeft: 12 }}>加载中...</span>
          <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {filteredTasks.length === 0 && (
            <li style={{ color: '#888', textAlign: 'center', margin: '32px 0' }}>
              <div>暂无任务，快来 <button onClick={() => setShowForm(true)} style={{ color: '#1976d2', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>创建你的第一个任务</button> 吧！</div>
            </li>
          )}
          {filteredTasks.map(task => (
            <li key={task._id} style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 12,
              margin: '8px 0',
              border: '1px solid #eee',
              borderRadius: 8,
              background: '#fafafa',
            }}>
              <div style={{ flex: 1 }}>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => handleToggleCompleted(task)}
                  style={{ marginRight: 8 }}
                  disabled={loading}
                />
                <span style={{ fontWeight: 'bold', marginRight: 8 }}>{task.title}</span>
                <span style={{ color: priorityColors[task.priority] || '#333', fontWeight: 'bold', marginRight: 8 }}>
                  [{task.priority}]
                </span>
                {task.dueDate && (
                  <span style={{ marginRight: 8 }}>
                    截止: {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                )}
                <span style={{ color: task.completed ? '#4caf50' : '#999' }}>
                  {task.completed ? '已完成' : '未完成'}
                </span>
              </div>
              <button onClick={() => handleDelete(task._id)} style={{ color: '#f44336', border: 'none', background: 'none', cursor: 'pointer' }} disabled={loading}>
                删除
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Dashboard;
