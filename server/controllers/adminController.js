const User = require('../models/User');
const Category = require('../models/Category');

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.status(200).json({ users });
  } catch (error) {
    next(error);
  }
};

const toggleLockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Không thể tự khóa tài khoản của chính mình' });
    }

    user.isLocked = req.body.isLocked !== undefined ? Boolean(req.body.isLocked) : !user.isLocked;
    await user.save();

    return res.status(200).json({
      message: user.isLocked ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản',
      user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, toggleLockUser };