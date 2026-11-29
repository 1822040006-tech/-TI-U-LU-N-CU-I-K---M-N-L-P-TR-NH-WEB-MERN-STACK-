import { useEffect, useState } from 'react';
import api from '../services/api';
import useAuth from '../context/useAuth';

export default function AdminPanel() {
  const { logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [message, setMessage] = useState('');

  const loadAdminData = async () => {
    try {
      const usersRes = await api.get('/admin/users');
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : usersRes.data.users || []);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Không tải được danh sách người dùng');
    }

    try {
      const catRes = await api.get('/admin/categories');
      setCategories(Array.isArray(catRes.data) ? catRes.data : catRes.data.categories || []);
    } catch {
      setCategories([]);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const usersRes = await api.get('/admin/users');
        if (!cancelled) setUsers(Array.isArray(usersRes.data) ? usersRes.data : usersRes.data.users || []);
      } catch (err) {
        if (!cancelled) setMessage(err.response?.data?.message || 'Không tải được danh sách người dùng');
      }
      try {
        const catRes = await api.get('/admin/categories');
        if (!cancelled) setCategories(Array.isArray(catRes.data) ? catRes.data : catRes.data.categories || []);
      } catch {
        if (!cancelled) setCategories([]);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleLock = async (userId, isLocked) => {
    try {
      await api.patch(`/admin/users/${userId}/lock`, { isLocked: !isLocked });
      setMessage('Đã cập nhật trạng thái tài khoản');
      loadAdminData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Cập nhật trạng thái thất bại');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    try {
      await api.post('/admin/categories', { name: newCategory.trim() });
      setNewCategory('');
      setMessage('Đã thêm danh mục khóa học');
      loadAdminData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Thêm danh mục thất bại');
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    try {
      await api.delete(`/admin/categories/${categoryId}`);
      setMessage('Đã xóa danh mục');
      loadAdminData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Xóa danh mục thất bại');
    }
  };

  return (
    <div style={{ maxWidth: 960, margin: '24px auto', padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Quản trị hệ thống (Admin)</h2>
        <button onClick={logout}>Đăng xuất</button>
      </div>
      {message && <p style={{ color: 'teal' }}>{message}</p>}

      <h3>Quản lý người dùng (Khóa / Mở khóa)</h3>
      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Tên</th>
            <th>Email</th>
            <th>Role</th>
            <th>Trạng thái</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{u.isLocked ? 'Đã khóa' : 'Hoạt động'}</td>
              <td>
                <button onClick={() => handleToggleLock(u._id, Boolean(u.isLocked))}>
                  {u.isLocked ? 'Mở khóa' : 'Khóa'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 style={{ marginTop: 24 }}>Quản lý danh mục khóa học</h3>
      <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input
          placeholder="Tên danh mục mới"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        />
        <button type="submit">Thêm danh mục</button>
      </form>
      <ul>
        {categories.map((cat) => (
          <li key={cat._id || cat.name} style={{ marginBottom: 6 }}>
            {cat.name}{' '}
            {cat._id && (
              <button onClick={() => handleDeleteCategory(cat._id)}>Xóa</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}