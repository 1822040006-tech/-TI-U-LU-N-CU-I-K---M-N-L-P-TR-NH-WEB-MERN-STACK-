const express = require('express');
const { getAllUsers, toggleLockUser } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const Category = require('../models/Category');

const router = express.Router();

router.get('/users', protect, authorize('admin'), getAllUsers);
router.patch('/users/:userId/lock', protect, authorize('admin'), toggleLockUser);
router.get('/categories', protect, authorize('admin'), async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.status(200).json({ categories });
  } catch (error) {
    next(error);
  }
});
router.post('/categories', protect, authorize('admin'), async (req, res, next) => {
  try {
    const name = (req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Vui lòng nhập tên danh mục' });
    const category = await Category.create({ name });
    res.status(201).json({ message: 'Thêm danh mục thành công', category });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: 'Danh mục đã tồn tại' });
    next(error);
  }
});
router.delete('/categories/:categoryId', protect, authorize('admin'), async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.categoryId);
    if (!category) return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    res.status(200).json({ message: 'Xóa danh mục thành công' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;