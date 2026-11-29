import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import useAuth from '../context/useAuth';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [progress, setProgress] = useState(0);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const loadDetail = async () => {
      try {
        const [courseRes, assignRes] = await Promise.all([
          api.get(`/courses/${id}`),
          api.get(`/assignments/course/${id}`).catch(() => ({ data: [] })),
        ]);
        setCourse(courseRes.data.course || courseRes.data);
        setAssignments(
          Array.isArray(assignRes.data) ? assignRes.data : assignRes.data.assignments || []
        );
      } catch (err) {
        setStatusMsg(err.response?.data?.message || 'Lỗi tải chi tiết khóa học');
      }
    };
    loadDetail();
  }, [id]);

  const handleUpdateProgress = async () => {
    try {
      await api.patch(`/enrollments/course/${id}/progress`, { progress: Number(progress) });
      setStatusMsg('Đã cập nhật tiến trình học tập');
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Cập nhật tiến trình thất bại');
    }
  };

  const handleSubmitAssignment = async (e, assignmentId) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('contentText', submissionText);
      if (submissionFile) {
        formData.append('file', submissionFile);
      }
      await api.post(`/assignments/${assignmentId}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSubmissionText('');
      setSubmissionFile(null);
      setStatusMsg('Nộp bài tập thành công');
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Nộp bài thất bại');
    }
  };

  if (!course) {
    return <div style={{ padding: 24 }}>{statusMsg || 'Đang tải...'}</div>;
  }

  return (
    <div style={{ maxWidth: 900, margin: '24px auto', padding: 16 }}>
      <Link to="/courses">← Quay lại danh sách khóa học</Link>
      <h2>{course.title}</h2>
      <p>{course.description}</p>
      {statusMsg && <p style={{ color: 'teal' }}>{statusMsg}</p>}

      {user?.role === 'student' && (
        <div style={{ margin: '16px 0', padding: 12, border: '1px solid #ddd' }}>
          <h4>Tiến trình học tập</h4>
          <input
            type="number"
            min="0"
            max="100"
            value={progress}
            onChange={(e) => setProgress(e.target.value)}
            style={{ width: 80, marginRight: 8 }}
          />
          <button onClick={handleUpdateProgress}>Lưu tiến trình (%)</button>
        </div>
      )}

      <h3>Tài liệu khóa học (PDF / Video / Bài đọc)</h3>
      <ul>
        {(course.materials || []).map((mat, idx) => (
          <li key={mat._id || idx} style={{ marginBottom: 6 }}>
            <strong>[{mat.type || 'Tài liệu'}]</strong> {mat.title}{' '}
            {mat.url && (
              <a href={mat.url} target="_blank" rel="noreferrer">
                Mở tài liệu
              </a>
            )}
          </li>
        ))}
      </ul>

      <h3>Bài tập</h3>
      {assignments.map((item) => (
        <div
          key={item._id}
          style={{ border: '1px solid #ccc', borderRadius: 8, padding: 12, marginBottom: 12 }}
        >
          <h4>{item.title}</h4>
          <p>{item.description}</p>
          {item.myGrade !== undefined && <p>Điểm của bạn: {item.myGrade}</p>}

          {user?.role === 'student' && (
            <form onSubmit={(e) => handleSubmitAssignment(e, item._id)}>
              <textarea
                placeholder="Nhập nội dung bài làm..."
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                rows={3}
                style={{ width: '100%', marginBottom: 8 }}
              />
              <input
                type="file"
                onChange={(e) => setSubmissionFile(e.target.files?.[0] || null)}
                style={{ display: 'block', marginBottom: 8 }}
              />
              <button type="submit">Nộp bài</button>
            </form>
          )}
        </div>
      ))}
    </div>
  );
}