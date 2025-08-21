// backend/routes/auth.js
// 用户注册与登录路由

const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// 注册
router.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: '所有字段均为必填' });
    }
    // 检查用户名或邮箱是否已存在
    const existUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existUser) {
      return res.status(409).json({ message: '用户名或邮箱已存在' });
    }
    const user = new User({ username, email, password });
    await user.save();
    // 生成JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token });
  } catch (err) {
    res.status(500).json({ message: '服务器错误', error: err.message });
  }
});

// 登录
router.post('/api/auth/login', async (req, res) => {
  try {
    const { email, username, password } = req.body;
    if ((!email && !username) || !password) {
      return res.status(400).json({ message: '请输入邮箱/用户名和密码' });
    }
    // 支持邮箱或用户名登录
    const user = await User.findOne(email ? { email } : { username });
    if (!user) {
      return res.status(401).json({ message: '用户不存在' });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: '密码错误' });
    }
    // 生成JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: '服务器错误', error: err.message });
  }
});

module.exports = router;
