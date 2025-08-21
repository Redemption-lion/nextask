import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function RegisterForm() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/api/auth/register', form);
      login(res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || '注册失败');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>注册</h2>
      <div>
        <label>用户名：</label>
        <input type="text" name="username" value={form.username} onChange={handleChange} required />
      </div>
      <div>
        <label>邮箱：</label>
        <input type="email" name="email" value={form.email} onChange={handleChange} required />
      </div>
      <div>
        <label>密码：</label>
        <input type="password" name="password" value={form.password} onChange={handleChange} required />
      </div>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <button type="submit">注册</button>
    </form>
  );
}

export default RegisterForm;
