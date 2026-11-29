import { useEffect, useState } from 'react';
import api from '../services/api';
import useAuth from '../context/useAuth';

export default function TeacherDashboard() {
  const { user, logout } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [students, setStudents] = useState([]);

  const [courseForm, setCourseForm] = useState({ title: '', description: '', category: '' });
  const [materialForm, setMaterialForm] = useState({ title: '', type: 'pdf', url: '' });
  const [assignmentForm, setAssignmentForm] = useState({ title: '', description: '' });
  const [gradeForm, setGradeForm] = useState({ submissionId: '', score: '' });
  const [message, setMessage] = useState('');

  const loadMyCourses = async () => {
    try {
      const { data } = await api.get('/courses/mine');
      const list = Array.isArray(data) ? data : data.courses || [];
      setCourses(list);
      if (list.length > 0 && !selectedCourseId) {
        setSelectedCourseId(list[0]._id);
      }
    } catch {
      const { data } = await api.get('/courses');
      setCourses(Array.isArray(data) ? data : data.courses || []);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const { data } = await api.get('/courses/mine');
        if (cancelled) return;
        const list = Array.isArray(data) ? data : data.courses || [];
        setCourses(list);
        if (list.length > 0) setSelectedCourseId((current) => current || list[0]._id);
      } catch {
        try {
          const { data } = await api.get('/courses');
          if (!cancelled) {
            setCourses(Array.isArray(data) ? data : data.courses || []);
          }
        } catch {
          if (!cancelled) setMessage('Không tải được danh sách khóa học');
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedCourseId) {
      return undefined;
    }
    let cancelled = false;
    const load = async () => {
      try {
        const { data } = await api.get(`/enrollments/course/${selectedCourseId}`);
        if (!cancelled) setStudents(Array.isArray(data) ? data : data.students || data.enrollments || []);
      } catch {
        if (!cancelled) setStudents([]);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [selectedCourseId]);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await api.post('/courses', courseForm);
      setCourseForm({ title: '', description: '', category: '' });
      setMessage('Tạo khóa học thành công');
      loadMyCourses();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Tạo khóa học thất bại');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    try {
      await api.delete(`/courses/${courseId}`);
      setMessage('Đã xóa khóa học');
      loadMyCourses();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Xóa khóa học thất bại');
    }
  };

  const handleAddMaterial = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    try {
      await api.post(`/courses/${selectedCourseId}/materials`, materialForm);
      setMaterialForm({ title: '', type: 'pdf', url: '' });
      setMessage('Đã thêm tài liệu vào khóa học');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Thêm tài liệu thất bại');
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    try {
      await api.post(`/assignments`, { ...assignmentForm, courseId: selectedCourseId });
      setAssignmentForm({ title: '', description: '' });
      setMessage('Đã tạo bài tập mới');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Tạo bài tập thất bại');
    }
  };

  const handleGradeSubmission = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/assignments/submissions/${gradeForm.submissionId}/grade`, {
        score: Number(gradeForm.score),
      });
      setGradeForm({ submissionId: '', score: '' });
      setMessage('Đã chấm điểm bài nộp');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Chấm điểm thất bại');
    }
  };

  return (
    <div style={{ maxWidth: 960, margin: '24px auto', padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Khu vực Giảng viên — {user?.name}</h2>
        <button onClick={logout}>Đăng xuất</button>
      </div>
      {message && <p style={{ color: 'teal' }}>{message}</p>}

      <h3>1. Tạo khóa học mới</h3>
      <form onSubmit={handleCreateCourse} style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <input
          placeholder="Tên khóa học"
          required
          value={courseForm.title}
          onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
        />
        <input
          placeholder="Danh mục"
          value={courseForm.category}
          onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
        />
        <input
          placeholder="Mô tả"
          required
          value={courseForm.description}
          onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
        />
        <button type="submit">Tạo khóa học</button>
      </form>

      <h3>2. Khóa học của tôi</h3>
      <ul>
        {courses.map((c) => (
          <li key={c._id} style={{ marginBottom: 8 }}>
            <strong>{c.title}</strong> — {c.description}{' '}
            <button onClick={() => setSelectedCourseId(c._id)}>Quản lý lớp này</button>{' '}
            <button onClick={() => handleDeleteCourse(c._id)}>Xóa</button>
          </li>
        ))}
      </ul>

      <div style={{ marginTop: 20 }}>
        <label>Lớp đang chọn (ID): </label>
        <select
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
        >
          {courses.map((c) => (
            <option key={c._id} value={c._id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      <h3>3. Đăng tài liệu (PDF / Video link / Bài đọc)</h3>
      <form onSubmit={handleAddMaterial} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          placeholder="Tiêu đề tài liệu"
          required
          value={materialForm.title}
          onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })}
        />
        <select
          value={materialForm.type}
          onChange={(e) => setMaterialForm({ ...materialForm, type: e.target.value })}
        >
          <option value="pdf">PDF</option>
          <option value="video">Video link</option>
          <option value="article">Bài đọc</option>
        </select>
        <input
          placeholder="Đường dẫn (URL)"
          required
          value={materialForm.url}
          onChange={(e) => setMaterialForm({ ...materialForm, url: e.target.value })}
        />
        <button type="submit">Thêm tài liệu</button>
      </form>

      <h3>4. Tạo bài tập</h3>
      <form onSubmit={handleCreateAssignment} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          placeholder="Tên bài tập"
          required
          value={assignmentForm.title}
          onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })}
        />
        <input
          placeholder="Yêu cầu bài tập"
          required
          value={assignmentForm.description}
          onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })}
        />
        <button type="submit">Tạo bài tập</button>
      </form>

      <h3>5. Sinh viên đã ghi danh & Chấm điểm</h3>
      <ul>
        {students.map((item, idx) => (
          <li key={item._id || idx}>
            {item.student?.name || item.studentId?.name || item.name || 'Sinh viên'} — Tiến trình:{' '}
            {item.progress ?? 0}%
          </li>
        ))}
      </ul>

      <form onSubmit={handleGradeSubmission} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <input
          placeholder="ID bài nộp (Submission ID)"
          required
          value={gradeForm.submissionId}
          onChange={(e) => setGradeForm({ ...gradeForm, submissionId: e.target.value })}
        />
        <input
          type="number"
          placeholder="Điểm"
          required
          value={gradeForm.score}
          onChange={(e) => setGradeForm({ ...gradeForm, score: e.target.value })}
        />
        <button type="submit">Chấm điểm</button>
      </form>
    </div>
  );
}