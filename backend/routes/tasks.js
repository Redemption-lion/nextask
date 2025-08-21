// backend/routes/tasks.js
// 任务CRUD API，所有端点均需认证

const express = require('express');
const Task = require('../models/Task');
const auth = require('../middleware/auth');
const router = express.Router();

// 获取当前用户所有任务
router.get('/api/tasks', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: '服务器错误', error: err.message });
  }
});

// 创建新任务
router.post('/api/tasks', auth, async (req, res) => {
  try {
    const { title, description, project, labels, priority, dueDate, completed } = req.body;
    if (!title) {
      return res.status(400).json({ message: '任务标题为必填' });
    }
    const task = new Task({
      title,
      description,
      project,
      labels,
      priority,
      dueDate,
      completed,
      userId: req.user.id
    });
    await task.save();
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: '服务器错误', error: err.message });
  }
});

// 更新任务
router.put('/api/tasks/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    if (!task) {
      return res.status(404).json({ message: '任务不存在或无权限' });
    }
    // 只允许更新部分字段
    const fields = ['title', 'description', 'project', 'labels', 'priority', 'dueDate', 'completed'];
    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: '服务器错误', error: err.message });
  }
});

// 删除任务
router.delete('/api/tasks/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!task) {
      return res.status(404).json({ message: '任务不存在或无权限' });
    }
    res.json({ message: '任务已删除' });
  } catch (err) {
    res.status(500).json({ message: '服务器错误', error: err.message });
  }
});

module.exports = router;
