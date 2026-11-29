const express = require('express');
const {
  enrollCourse,
  updateProgress,
  getCourseEnrollments,
} = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, authorize('student'), enrollCourse);
router.patch('/course/:courseId/progress', protect, authorize('student'), updateProgress);
router.get('/course/:courseId', protect, authorize('teacher', 'admin'), getCourseEnrollments);

module.exports = router;