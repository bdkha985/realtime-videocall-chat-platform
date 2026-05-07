import { useState, useEffect, useCallback } from 'react';
import { adminService } from '../../services/admin.service';
import { toast, Toaster } from 'sonner';
import { useNavigate } from 'react-router';

interface User {
  _id: string;
  username: string;
  email: string;
  avatar: string;
  status: 'online' | 'offline' | 'busy';
  role: 'user' | 'admin';
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  friends?: any[];
  friendRequests?: any[];
}

interface Stats {
  totalUsers: number;
  activeUsers: number;
  lockedUsers: number;
  adminCount: number;
  totalConversations: number;
  totalMessages: number;
  onlineUsers: number;
  newUsersToday: number;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const Avatar = ({ user, size = 40 }: { user: User; size?: number }) => {
  const initials = user.username?.slice(0, 2).toUpperCase() || '??';
  const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];
  const color = colors[user.username?.charCodeAt(0) % colors.length] || '#6366f1';

  if (user.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.username}
        style={{
          width: size, height: size, borderRadius: '50%', objectFit: 'cover',
          border: '2px solid rgba(255,255,255,0.1)'
        }}
      />
    );
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: color, display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontWeight: 700, fontSize: size * 0.35,
      color: '#fff', flexShrink: 0, border: '2px solid rgba(255,255,255,0.1)'
    }}>
      {initials}
    </div>
  );
};

const StatCard = ({ icon, label, value, color, sub }: {
  icon: string; label: string; value: number | string; color: string; sub?: string;
}) => (
  <div style={{
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 16, padding: '20px 24px',
    display: 'flex', flexDirection: 'column', gap: 8,
    transition: 'all 0.2s', cursor: 'default',
    backdropFilter: 'blur(10px)',
  }}
    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.07)')}
    onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
  >
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ fontSize: 28 }}>{icon}</span>
      <div style={{
        width: 40, height: 40, borderRadius: 12,
        background: color, display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 4px 15px ${color}40`
      }} />
    </div>
    <div style={{ fontSize: 32, fontWeight: 800, color: '#fff', lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', fontWeight: 500 }}>{label}</div>
    {sub && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>{sub}</div>}
  </div>
);

const UserDetailModal = ({
  user, stats, onClose, onToggleActive, onDelete, onResetPassword, onUpdate
}: {
  user: User;
  stats: { msgCount: number; convCount: number };
  onClose: () => void;
  onToggleActive: () => void;
  onDelete: () => void;
  onResetPassword: (pwd: string) => void;
  onUpdate: (data: any) => void;
}) => {
  const [newPassword, setNewPassword] = useState('');
  const [editUsername, setEditUsername] = useState(user.username);
  const [editEmail, setEditEmail] = useState(user.email);
  const [editRole, setEditRole] = useState(user.role);
  const [tab, setTab] = useState<'info' | 'password' | 'edit'>('info');

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
    }} onClick={onClose}>
      <div style={{
        background: '#1e1f24', border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 20, padding: 32, width: '100%', maxWidth: 520,
        boxShadow: '0 25px 60px rgba(0,0,0,0.6)'
      }} onClick={e => e.stopPropagation()}>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Avatar user={user} size={60} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>{user.username}</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>{user.email}</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
              <span style={{
                padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                background: user.role === 'admin' ? 'rgba(139,92,246,0.2)' : 'rgba(99,102,241,0.2)',
                color: user.role === 'admin' ? '#a78bfa' : '#818cf8', border: '1px solid currentColor'
              }}>{user.role === 'admin' ? 'Admin' : 'User'}</span>
              <span style={{
                padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                background: user.isActive ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                color: user.isActive ? '#34d399' : '#f87171', border: '1px solid currentColor'
              }}>{user.isActive ? 'Hoạt động' : 'Đã khoá'}</span>
            </div>
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff',
            width: 36, height: 36, borderRadius: 10, cursor: 'pointer', fontSize: 16
          }}>✕</button>
        </div>

        <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: 4 }}>
          {(['info', 'edit', 'password'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: '8px 0', borderRadius: 9, border: 'none', cursor: 'pointer',
              background: tab === t ? 'rgba(99,102,241,0.6)' : 'transparent',
              color: tab === t ? '#fff' : 'rgba(255,255,255,0.5)',
              fontWeight: 600, fontSize: 13, transition: 'all 0.2s'
            }}>
              {t === 'info' ? 'Thông tin' : t === 'edit' ? 'Chỉnh sửa' : 'Mật khẩu'}
            </button>
          ))}
        </div>

        {tab === 'info' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              ['ID', user._id],
              ['Tham gia', new Date(user.createdAt).toLocaleDateString('vi-VN')],
              ['Trạng thái', user.status],
              ['Xác thực Email', user.isVerified ? 'Đã xác thực' : 'Chưa xác thực'],
              ['Tin nhắn đã gửi', stats?.msgCount ?? '—'],
              ['Phòng chat tham gia', stats?.convCount ?? '—'],
              ['Bạn bè', user.friends?.length ?? 0],
            ].map(([label, val]) => (
              <div key={String(label)} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 10
              }}>
                <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>{label}</span>
                <span style={{ fontSize: 13, color: '#fff', fontWeight: 500 }}>{String(val)}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'edit' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>TÊN NGƯỜI DÙNG</label>
            <input value={editUsername} onChange={e => setEditUsername(e.target.value)} style={inputStyle} />
            <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>EMAIL</label>
            <input value={editEmail} onChange={e => setEditEmail(e.target.value)} style={inputStyle} />
            {user.role !== 'admin' && (
              <>
                <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>PHÂN QUYỀN</label>
                <select value={editRole} onChange={e => setEditRole(e.target.value as 'user' | 'admin')} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </>
            )}
            <button onClick={() => onUpdate({ username: editUsername, email: editEmail, role: editRole })} style={primaryBtnStyle}>
              Lưu thay đổi
            </button>
          </div>
        )}

        {tab === 'password' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, margin: 0 }}>
              Nhập mật khẩu mới để đặt lại cho tài khoản này.
            </p>
            <input
              type="password" placeholder="Mật khẩu mới..." value={newPassword}
              onChange={e => setNewPassword(e.target.value)} style={inputStyle}
            />
            <button onClick={() => { if (newPassword.length >= 4) onResetPassword(newPassword); else toast.error('Mật khẩu tối thiểu 4 ký tự!'); }} style={primaryBtnStyle}>
              Đặt lại mật khẩu
            </button>
          </div>
        )}

        {}
        {user.role !== 'admin' && (
          <div style={{ display: 'flex', gap: 8, marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <button onClick={onToggleActive} style={{
              flex: 1, padding: '10px 0', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 13,
              background: user.isActive ? 'rgba(251,191,36,0.15)' : 'rgba(16,185,129,0.15)',
              color: user.isActive ? '#fbbf24' : '#34d399', transition: 'all 0.2s'
            }}>
              {user.isActive ? 'Khoá tài khoản' : 'Mở khoá'}
            </button>
            <button onClick={onDelete} style={{
              flex: 1, padding: '10px 0', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 13,
              background: 'rgba(239,68,68,0.15)', color: '#f87171', transition: 'all 0.2s'
            }}>
              Xoá tài khoản
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 14, outline: 'none', width: '100%', boxSizing: 'border-box'
};

const primaryBtnStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
  border: 'none', borderRadius: 10, padding: '11px 0', color: '#fff',
  fontWeight: 700, fontSize: 14, cursor: 'pointer', width: '100%',
  boxShadow: '0 4px 15px rgba(99,102,241,0.35)'
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

  const [activeNav, setActiveNav] = useState<'dashboard' | 'users'>('dashboard');
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [searchQ, setSearchQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(false);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedUserStats, setSelectedUserStats] = useState<any>(null);

  const [confirmDelete, setConfirmDelete] = useState<User | null>(null);

  const loadStats = useCallback(async () => {
    try {
      const res = await adminService.getStats();
      if (res.success) setStats(res.stats);
    } catch (e: any) {
      toast.error('Lỗi tải thống kê: ' + e.message);
    }
  }, []);

  const loadUsers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await adminService.getAllUsers({ q: searchQ, page, limit, role: roleFilter });
      if (res.success) {
        setUsers(res.users);
        setPagination(res.pagination);
      }
    } catch (e: any) {
      toast.error('Lỗi tải danh sách: ' + e.message);
    } finally {
      setLoading(false);
    }
  }, [searchQ, roleFilter]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => {
    if (activeNav === 'users') loadUsers(1);
  }, [activeNav, searchQ, roleFilter, limit, loadUsers]);

  const openUserDetail = async (user: User) => {
    try {
      const res = await adminService.getUserDetail(user._id);
      if (res.success) {
        setSelectedUser(res.user);
        setSelectedUserStats(res.stats);
      }
    } catch {
      setSelectedUser(user);
      setSelectedUserStats(null);
    }
  };

  const handleToggleActive = async () => {
    if (!selectedUser) return;
    try {
      const res = await adminService.toggleUserActive(selectedUser._id);
      if (res.success) {
        toast.success(res.message);
        setSelectedUser(prev => prev ? { ...prev, isActive: res.isActive } : null);
        setUsers(prev => prev.map(u => u._id === selectedUser._id ? { ...u, isActive: res.isActive } : u));
        loadStats();
      }
    } catch (e: any) { toast.error(e.message); }
  };

  const handleDelete = async (user: User) => {
    try {
      const res = await adminService.deleteUser(user._id);
      if (res.success) {
        toast.success(res.message);
        setSelectedUser(null);
        setConfirmDelete(null);
        loadUsers(pagination.page);
        loadStats();
      }
    } catch (e: any) { toast.error(e.message); }
  };

  const handleResetPassword = async (pwd: string) => {
    if (!selectedUser) return;
    try {
      const res = await adminService.resetUserPassword(selectedUser._id, pwd);
      if (res.success) toast.success(res.message);
    } catch (e: any) { toast.error(e.message); }
  };

  const handleUpdateUser = async (data: any) => {
    if (!selectedUser) return;
    try {
      const res = await adminService.updateUser(selectedUser._id, data);
      if (res.success) {
        toast.success('Cập nhật thành công!');
        setSelectedUser(res.user);
        setUsers(prev => prev.map(u => u._id === selectedUser._id ? res.user : u));
      }
    } catch (e: any) { toast.error(e.message); }
  };

  const goToChat = () => navigate('/chat');

  return (
    <div style={{
      display: 'flex', height: '100vh', background: '#0f1117',
      fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif", overflow: 'hidden'
    }}>
      <Toaster theme="dark" position="top-center" />

      <aside style={{
        width: 220, background: 'rgba(255,255,255,0.03)',
        borderRight: '1px solid rgba(255,255,255,0.07)',
        display: 'flex', flexDirection: 'column', padding: '24px 0', flexShrink: 0
      }}>
        <div style={{ padding: '0 20px 24px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            borderRadius: 14, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10
          }}>
            <span style={{ fontSize: 20 }}></span>
            <div>
              <div style={{ fontWeight: 800, fontSize: 14, color: '#fff' }}>Admin Panel</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)' }}>ChatApp HQ</div>
            </div>
          </div>
        </div>

        <nav style={{ padding: '16px 12px', flex: 1 }}>
          {[
            { id: 'dashboard', icon: '', label: 'Tổng quan' },
            { id: 'users', icon: '', label: 'Người dùng' },
          ].map(item => (
            <button key={item.id} onClick={() => setActiveNav(item.id as any)} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 14px', borderRadius: 12, border: 'none', cursor: 'pointer',
              background: activeNav === item.id
                ? 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.3))'
                : 'transparent',
              color: activeNav === item.id ? '#fff' : 'rgba(255,255,255,0.45)',
              fontWeight: activeNav === item.id ? 700 : 500,
              fontSize: 14, textAlign: 'left',
              transition: 'all 0.2s', marginBottom: 4,
              borderLeft: activeNav === item.id ? '3px solid #818cf8' : '3px solid transparent'
            }}>
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <button onClick={goToChat} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 14px', borderRadius: 12, border: '1px solid rgba(99,102,241,0.4)',
            background: 'rgba(99,102,241,0.1)', color: '#818cf8',
            fontWeight: 600, fontSize: 13, cursor: 'pointer', marginBottom: 8,
            transition: 'all 0.2s'
          }}>
            <span></span> Vào Chat
          </button>
          <button onClick={() => {
            localStorage.removeItem('currentUser');
            localStorage.removeItem('token');
            window.location.href = '/';
          }} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 14px', borderRadius: 12, border: 'none',
            background: 'transparent', color: 'rgba(255,255,255,0.35)',
            fontWeight: 500, fontSize: 13, cursor: 'pointer', transition: 'all 0.2s'
          }}>
            <span></span> Đăng xuất
          </button>
          {}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
            marginTop: 8, background: 'rgba(255,255,255,0.03)', borderRadius: 12
          }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
              background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, color: '#fff'
            }}>
              {currentUser.username?.slice(0, 1).toUpperCase()}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentUser.username}
              </div>
              <div style={{ fontSize: 10, color: '#818cf8' }}>Administrator</div>
            </div>
          </div>
        </div>
      </aside>

      {}
      <main style={{ flex: 1, overflow: 'auto', padding: '28px 32px' }}>

        {}
        {activeNav === 'dashboard' && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', margin: 0 }}>Tổng quan hệ thống</h1>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, marginTop: 6 }}>
                Chào trở lại, <strong style={{ color: '#818cf8' }}>{currentUser.username}</strong>!
              </p>
            </div>

            {stats ? (
              <>
                {}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
                  <StatCard icon="" label="Tổng người dùng" value={stats.totalUsers} color="#6366f1" sub="Không tính admin" />
                  <StatCard icon="" label="Đang hoạt động" value={stats.activeUsers} color="#10b981" sub={`${stats.lockedUsers} tài khoản bị khoá`} />
                  <StatCard icon="" label="Đã khoá" value={stats.lockedUsers} color="#ef4444" />
                  <StatCard icon="" label="Online ngay" value={stats.onlineUsers} color="#f59e0b" sub="Kể cả admin" />
                  <StatCard icon="" label="Mới hôm nay" value={stats.newUsersToday} color="#06b6d4" sub="Đăng ký trong ngày" />
                  <StatCard icon="" label="Tổng tin nhắn" value={stats.totalMessages.toLocaleString()} color="#8b5cf6" />
                  <StatCard icon="" label="Phòng chat" value={stats.totalConversations} color="#3b82f6" sub={`Private + Group`} />
                  <StatCard icon="" label="Quản trị viên" value={stats.adminCount} color="#ec4899" />
                </div>

                {}
                <div style={{
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: 16, padding: 24
                }}>
                  <h2 style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginTop: 0, marginBottom: 16 }}>Thao tác nhanh</h2>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <button onClick={() => setActiveNav('users')} style={{
                      padding: '10px 20px', borderRadius: 10, border: '1px solid rgba(99,102,241,0.4)',
                      background: 'rgba(99,102,241,0.1)', color: '#818cf8', cursor: 'pointer', fontWeight: 600, fontSize: 13
                    }}>Xem danh sách người dùng</button>
                    <button onClick={loadStats} style={{
                      padding: '10px 20px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)',
                      background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontWeight: 600, fontSize: 13
                    }}>Làm mới thống kê</button>
                    <button onClick={goToChat} style={{
                      padding: '10px 20px', borderRadius: 10, border: '1px solid rgba(16,185,129,0.4)',
                      background: 'rgba(16,185,129,0.1)', color: '#34d399', cursor: 'pointer', fontWeight: 600, fontSize: 13
                    }}>Vào trang Chat</button>
                  </div>
                </div>
              </>
            ) : (
              <div style={{ color: 'rgba(255,255,255,0.4)', textAlign: 'center', paddingTop: 80, fontSize: 14 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}></div>
                Đang tải dữ liệu...
              </div>
            )}
          </div>
        )}

        {}
        {activeNav === 'users' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <div>
                <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', margin: 0 }}>Quản lý người dùng</h1>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, marginTop: 6 }}>
                  Tổng: <strong style={{ color: '#fff' }}>{pagination.total}</strong> tài khoản
                </p>
              </div>
            </div>

            {}
            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', fontSize: 14 }}></span>
                <input
                  placeholder="Tìm theo tên hoặc email..."
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  style={{ ...inputStyle, paddingLeft: 38, width: '100%', boxSizing: 'border-box' }}
                />
              </div>
              
              <div style={{ display: 'flex', gap: 8 }}>
                <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} style={{
                  ...inputStyle, width: 'auto', minWidth: 140, cursor: 'pointer'
                }}>
                  <option value="">Tất cả vai trò</option>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>

                <select value={limit} onChange={e => setLimit(Number(e.target.value))} style={{
                  ...inputStyle, width: 'auto', minWidth: 100, cursor: 'pointer'
                }}>
                  <option value="10">10 dòng</option>
                  <option value="20">20 dòng</option>
                  <option value="50">50 dòng</option>
                </select>
              </div>
            </div>

            {}
            <div style={{
              background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: 16, overflow: 'hidden'
            }}>
              {}
              <div style={{
                display: 'grid', gridTemplateColumns: '2fr 2fr 90px 90px 90px 100px',
                padding: '12px 20px', background: 'rgba(255,255,255,0.04)',
                borderBottom: '1px solid rgba(255,255,255,0.06)'
              }}>
                {['Người dùng', 'Email', 'Vai trò', 'Trạng thái', 'Khoá', 'Thao tác'].map(h => (
                  <div key={h} style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</div>
                ))}
              </div>

              {}
              {loading ? (
                <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 14 }}>
                  Đang tải...
                </div>
              ) : users.length === 0 ? (
                <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 14 }}>
                  Không tìm thấy người dùng nào
                </div>
              ) : users.map((user, idx) => (
                <div key={user._id} style={{
                  display: 'grid', gridTemplateColumns: '2fr 2fr 90px 90px 90px 100px',
                  padding: '14px 20px', alignItems: 'center',
                  borderBottom: idx < users.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                  transition: 'background 0.15s',
                  cursor: 'pointer'
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.03)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  {}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar user={user} size={34} />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{user.username}</div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>
                        {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                      </div>
                    </div>
                  </div>

                  {}
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.email}
                  </div>

                  {}
                  <div>
                    <span style={{
                      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                      background: user.role === 'admin' ? 'rgba(139,92,246,0.2)' : 'rgba(99,102,241,0.15)',
                      color: user.role === 'admin' ? '#a78bfa' : '#818cf8'
                    }}>
                      {user.role === 'admin' ? 'Admin' : 'User'}
                    </span>
                  </div>

                  {}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: user.status === 'online' ? '#22c55e' : user.status === 'busy' ? '#f59e0b' : '#6b7280'
                    }} />
                    <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
                      {user.status === 'online' ? 'Online' : user.status === 'busy' ? 'Bận' : 'Offline'}
                    </span>
                  </div>

                  {}
                  <div>
                    <span style={{
                      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                      background: user.isActive ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                      color: user.isActive ? '#34d399' : '#f87171'
                    }}>
                      {user.isActive ? 'Mở' : 'Khoá'}
                    </span>
                  </div>

                  {}
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => openUserDetail(user)} title="Chi tiết" style={{
                      width: 30, height: 30, borderRadius: 8, border: 'none', cursor: 'pointer',
                      background: 'rgba(99,102,241,0.2)', color: '#818cf8', fontSize: 13,
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>👁</button>
                    {user.role !== 'admin' && (
                      <button onClick={(e) => { e.stopPropagation(); setConfirmDelete(user); }} title="Xoá" style={{
                        width: 30, height: 30, borderRadius: 8, border: 'none', cursor: 'pointer',
                        background: 'rgba(239,68,68,0.15)', color: '#f87171', fontSize: 13,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>🗑</button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {}
            {pagination.totalPages > 1 && (
              <div style={{ 
                display: 'flex', justifyContent: 'center', alignItems: 'center', 
                gap: 8, marginTop: 24, padding: '16px 0' 
              }}>
                <button 
                  disabled={pagination.page === 1 || loading}
                  onClick={() => loadUsers(pagination.page - 1)}
                  style={{
                    padding: '8px 16px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.05)', color: pagination.page === 1 ? 'rgba(255,255,255,0.2)' : '#fff',
                    cursor: pagination.page === 1 ? 'not-allowed' : 'pointer', fontWeight: 600, fontSize: 13
                  }}
                >← Trước</button>

                <div style={{ display: 'flex', gap: 6 }}>
                  {(() => {
                    const pages = [];
                    const { page, totalPages } = pagination;
                    
                    if (totalPages <= 7) {
                      for (let i = 1; i <= totalPages; i++) pages.push(i);
                    } else {
                      if (page <= 3) {
                        pages.push(1, 2, 3, 4, '...', totalPages);
                      } else if (page >= totalPages - 2) {
                        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
                      } else {
                        pages.push(1, '...', page - 1, page, page + 1, '...', totalPages);
                      }
                    }

                    return pages.map((p, idx) => (
                      p === '...' ? (
                        <span key={`ell-${idx}`} style={{ color: 'rgba(255,255,255,0.3)', padding: '8px 4px' }}>...</span>
                      ) : (
                        <button
                          key={`page-${p}`}
                          onClick={() => loadUsers(Number(p))}
                          style={{
                            width: 36, height: 36, borderRadius: 10, border: 'none', cursor: 'pointer',
                            background: p === pagination.page ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'rgba(255,255,255,0.06)',
                            color: '#fff', fontWeight: p === pagination.page ? 700 : 500, fontSize: 13,
                            boxShadow: p === pagination.page ? '0 4px 12px rgba(99,102,241,0.3)' : 'none',
                            transition: 'all 0.2s'
                          }}
                        >{p}</button>
                      )
                    ));
                  })()}
                </div>

                <button 
                  disabled={pagination.page === pagination.totalPages || loading}
                  onClick={() => loadUsers(pagination.page + 1)}
                  style={{
                    padding: '8px 16px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.05)', color: pagination.page === pagination.totalPages ? 'rgba(255,255,255,0.2)' : '#fff',
                    cursor: pagination.page === pagination.totalPages ? 'not-allowed' : 'pointer', fontWeight: 600, fontSize: 13
                  }}
                >Sau →</button>
              </div>
            )}
          </div>
        )}
      </main>

      {}
      {selectedUser && (
        <UserDetailModal
          user={selectedUser}
          stats={selectedUserStats}
          onClose={() => setSelectedUser(null)}
          onToggleActive={handleToggleActive}
          onDelete={() => setConfirmDelete(selectedUser)}
          onResetPassword={handleResetPassword}
          onUpdate={handleUpdateUser}
        />
      )}

      {}
      {confirmDelete && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
        }} onClick={() => setConfirmDelete(null)}>
          <div style={{
            background: '#1e1f24', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 20,
            padding: 32, maxWidth: 400, width: '100%', textAlign: 'center',
            boxShadow: '0 25px 60px rgba(0,0,0,0.6)'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
            <h3 style={{ color: '#fff', fontWeight: 700, fontSize: 18, margin: '0 0 10px' }}>Xác nhận xoá tài khoản</h3>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, margin: '0 0 24px' }}>
              Bạn có chắc muốn xoá tài khoản <strong style={{ color: '#fff' }}>{confirmDelete.username}</strong>?<br />
              Hành động này không thể hoàn tác!
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setConfirmDelete(null)} style={{
                flex: 1, padding: '11px 0', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.06)', color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: 14
              }}>Huỷ bỏ</button>
              <button onClick={() => handleDelete(confirmDelete)} style={{
                flex: 1, padding: '11px 0', borderRadius: 10, border: 'none',
                background: 'linear-gradient(135deg,#ef4444,#dc2626)', color: '#fff',
                cursor: 'pointer', fontWeight: 700, fontSize: 14,
                boxShadow: '0 4px 15px rgba(239,68,68,0.35)'
              }}>Xoá ngay</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
