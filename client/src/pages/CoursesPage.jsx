import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import useAuth from '../context/useAuth';

export default function CoursesPage() {
  const { user, logout } = useAuth();
  const [courses, setCourses] = useState([]);
  const [message, setMessage] = useState('');

  const fetchCourses = async () => {
    try {
      const { data } = await api.get('/courses');
      setCourses(Array.isArray(data) ? data : data.courses || []);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Không tải được danh sách khóa học');
    }
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const { data } = await api.get('/courses');
        if (!cancelled) setCourses(Array.isArray(data) ? data : data.courses || []);
      } catch (err) {
        if (!cancelled) setMessage(err.response?.data?.message || 'Không tải được danh sách khóa học');
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleEnroll = async (courseId) => {
    try {
      await api.post(`/enrollments`, { courseId });
      setMessage('Ghi danh khóa học thành công');
      fetchCourses();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Ghi danh thất bại');
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '24px auto', padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Danh sách khóa học</h2>
        <div>
          <span style={{ marginRight: 12 }}>
            {user?.name} ({user?.role})
          </span>
          <button onClick={logout}>Đăng xuất</button>
        </div>
      </div>

      {message && <p style={{ color: 'teal' }}>{message}</p>}

      <div style={{ display: 'grid', gap: 16, marginTop: 16 }}>
        {courses.map((course) => (
          <div
            key={course._id}
            style={{ border: '1px solid #ccc', borderRadius: 8, padding: 16 }}
          >
            <h3>{course.title}</h3>
            <p>{course.description}</p>
            <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
              <Link to={`/courses/${course._id}`}>Vào lớp học</Link>
              {user?.role === 'student' && (
                <button onClick={() => handleEnroll(course._id)}>Ghi danh (Enroll)</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}