const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');

const getCourses = async (req, res, next) => {
  try {
    const courses = await Course.find().populate('teacher', 'name email').sort({ createdAt: -1 });
    return res.status(200).json({ courses });
  } catch (error) {
    next(error);
  }
};

const getMyCourses = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { teacher: req.user._id };
    const courses = await Course.find(filter).populate('teacher', 'name email').sort({ createdAt: -1 });
    return res.status(200).json({ courses });
  } catch (error) {
    next(error);
  }
};

const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate('teacher', 'name email');
    if (!course) {
      return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    }
    return res.status(200).json({ course });
  } catch (error) {
    next(error);
  }
};

const createCourse = async (req, res, next) => {
  try {
    const { title, description, category } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Vui lòng nhập tiêu đề và mô tả khóa học' });
    }

    const course = await Course.create({
      title: title.trim(),
      description: description.trim(),
      category: (category || 'General').trim(),
      teacher: req.user._id,
      materials: [],
    });

    return res.status(201).json({ message: 'Tạo khóa học thành công', course });
  } catch (error) {
    next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền sửa khóa học này' });
    }

    if (req.body.title !== undefined) course.title = req.body.title.trim();
    if (req.body.description !== undefined) course.description = req.body.description.trim();
    if (req.body.category !== undefined) course.category = req.body.category.trim();

    await course.save();
    return res.status(200).json({ message: 'Cập nhật khóa học thành công', course });
  } catch (error) {
    next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền xóa khóa học này' });
    }

    await Promise.all([
      Enrollment.deleteMany({ course: course._id }),
      Assignment.deleteMany({ course: course._id }),
      course.deleteOne(),
    ]);
    return res.status(200).json({ message: 'Xóa khóa học thành công' });
  } catch (error) {
    next(error);
  }
};

const addMaterial = async (req, res, next) => {
  try {
    const { title, type, url } = req.body;
    if (!title || !url) {
      return res.status(400).json({ message: 'Vui lòng nhập tiêu đề và đường dẫn tài liệu' });
    }

    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền thêm tài liệu cho khóa học này' });
    }

    course.materials = course.materials || [];
    course.materials.push({
      title: title.trim(),
      type: type || 'pdf',
      url: url.trim(),
    });

    await course.save();
    return res.status(201).json({ message: 'Thêm tài liệu thành công', course });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourses,
  getMyCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addMaterial,
};