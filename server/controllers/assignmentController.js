const Assignment = require('../models/Assignment');
const Course = require('../models/Course');

const createAssignment = async (req, res, next) => {
  try {
    const { title, description, courseId, dueDate } = req.body;
    if (!title || !description || !courseId) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ tiêu đề, mô tả và khóa học' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    }
    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền tạo bài tập cho khóa học này' });
    }

    const assignment = await Assignment.create({
      title: title.trim(),
      description: description.trim(),
      course: courseId,
      teacher: req.user._id,
      dueDate: dueDate || null,
      submissions: [],
    });

    return res.status(201).json({ message: 'Tạo bài tập thành công', assignment });
  } catch (error) {
    next(error);
  }
};

const getAssignmentsByCourse = async (req, res, next) => {
  try {
    const assignments = await Assignment.find({ course: req.params.courseId })
      .populate('submissions.student', 'name email')
      .sort({ createdAt: -1 });

    const formatted = assignments.map((item) => {
      const obj = item.toObject();
      const mySub = (obj.submissions || []).find(
        (s) => s.student && (s.student._id || s.student).toString() === req.user._id.toString()
      );
      return {
        ...obj,
        myGrade: mySub ? mySub.score : undefined,
        mySubmission: mySub || null,
      };
    });

    return res.status(200).json({ assignments: formatted });
  } catch (error) {
    next(error);
  }
};

const submitAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Không tìm thấy bài tập' });
    }

    const contentText = req.body.contentText || '';
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : req.body.fileUrl || '';

    if (!contentText && !fileUrl) {
      return res.status(400).json({ message: 'Vui lòng nhập nội dung hoặc đính kèm file bài làm' });
    }

    assignment.submissions = assignment.submissions || [];
    const existingIndex = assignment.submissions.findIndex(
      (s) => s.student.toString() === req.user._id.toString()
    );

    if (existingIndex >= 0) {
      assignment.submissions[existingIndex].contentText = contentText;
      assignment.submissions[existingIndex].fileUrl = fileUrl;
      assignment.submissions[existingIndex].submittedAt = new Date();
    } else {
      assignment.submissions.push({
        student: req.user._id,
        contentText,
        fileUrl,
        submittedAt: new Date(),
      });
    }

    await assignment.save();
    return res.status(201).json({ message: 'Nộp bài tập thành công', assignment });
  } catch (error) {
    next(error);
  }
};

const gradeSubmission = async (req, res, next) => {
  try {
    const { submissionId } = req.params;
    const score = Number(req.body.score);

    if (Number.isNaN(score) || score < 0 || score > 10) {
      return res.status(400).json({ message: 'Điểm số phải nằm trong khoảng 0 đến 10' });
    }

    const assignment = await Assignment.findOne({ 'submissions._id': submissionId });
    if (!assignment) {
      return res.status(404).json({ message: 'Không tìm thấy bài nộp' });
    }

    const course = await Course.findById(assignment.course);
    if (!course || (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin')) {
      return res.status(403).json({ message: 'Bạn không có quyền chấm bài nộp này' });
    }

    const sub = assignment.submissions.id(submissionId);
    sub.score = score;
    sub.gradedAt = new Date();

    await assignment.save();
    return res.status(200).json({ message: 'Chấm điểm thành công', submission: sub });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAssignment,
  getAssignmentsByCourse,
  submitAssignment,
  gradeSubmission,
};