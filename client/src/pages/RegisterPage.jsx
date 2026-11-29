import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../context/useAuth';

export default function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
  });
  const [adminBootstrapKey, setAdminBootstrapKey] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = form.role === 'admin'
      ? { ...form, adminBootstrapKey }
      : form;
    const res = await register(payload);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    navigate('/login');
  };

  return (
    <div style={{ maxWidth: 420, margin: '48px auto', padding: 24 }}>
      <h2>Đăng ký tài khoản</h2>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 12 }}>
          <label>Họ và tên</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            style={{ width: '100%', padding: 8 }}
          />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            style={{ width: '100%', padding: 8 }}
          />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Mật khẩu</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            style={{ width: '100%', padding: 8 }}
          />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Vai trò</label>
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            style={{ width: '100%', padding: 8 }}
          >
            <option value="student">Sinh viên (Student)</option>
            <option value="teacher">Giảng viên (Teacher)</option>
            <option value="admin">Quản trị viên (Admin)</option>
          </select>
        </div>
        {form.role === 'admin' && (
          <div style={{ marginBottom: 12 }}>
            <label>Mã khởi tạo admin</label>
            <input
              type="password"
              required
              autoComplete="off"
              value={adminBootstrapKey}
              onChange={(e) => setAdminBootstrapKey(e.target.value)}
              style={{ width: '100%', padding: 8 }}
            />
            <small>
              Chỉ dùng để tạo tài khoản admin đầu tiên. Mã này được cấu hình trong server, không phải mật khẩu tài khoản.
            </small>
          </div>
        )}
        <button type="submit" disabled={loading} style={{ padding: '8px 16px' }}>
          {loading ? 'Đang đăng ký...' : 'Đăng ký'}
        </button>
      </form>
      <p style={{ marginTop: 12 }}>
        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
      </p>
    </div>
  );
}