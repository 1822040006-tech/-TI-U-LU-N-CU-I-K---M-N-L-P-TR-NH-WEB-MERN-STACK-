const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

const enrollCourse = async (req, res, next) => {
  try {
    const courseId = req.body.courseId || req.params.courseId;
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    }

    const existing = await Enrollment.findOne({
      student: req.user._id,
      course: courseId,
    });
    if (existing) {
      return res.status(400).json({ message: 'Bạn đã ghi danh khóa học này rồi', enrollment: existing });
    }

    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: courseId,
      progress: 0,
    });

    return res.status(201).json({ message: 'Ghi danh khóa học thành công', enrollment });
  } catch (error) {
    next(error);
  }
};

const updateProgress = async (req, res, next) => {
  try {
    const courseId = req.params.courseId;
    const rawProgress = Number(req.body.progress);
    if (!Number.isFinite(rawProgress)) {
      return res.status(400).json({ message: 'Tiến trình phải là một số hợp lệ' });
    }
    const progressValue = Math.max(0, Math.min(100, rawProgress));

    const enrollment = await Enrollment.findOneAndUpdate(
      { student: req.user._id, course: courseId },
      { progress: progressValue },
      { new: true }
    );

    if (!enrollment) {
      return res.status(404).json({ message: 'Chưa tìm thấy thông tin ghi danh khóa học' });
    }

    return res.status(200).json({ message: 'Cập nhật tiến trình thành công', enrollment });
  } catch (error) {
    next(error);
  }
};

const getCourseEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ course: req.params.courseId })
      .populate('student', 'name email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({ enrollments });
  } catch (error) {
    next(error);
  }
};

module.exports = { enrollCourse, updateProgress, getCourseEnrollments };