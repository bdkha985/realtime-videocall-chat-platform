import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import {
  Loader2, Camera, Mail, User, ShieldCheck, KeyRound, LogOut,
  Pencil, Check, X, Ban, ShieldX, UserX
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import { userService } from "../../services/user.service";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

interface MyProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
  onLogout: () => void;
  onUpdateUser: (updatedUser: any) => void;
}

export function MyProfileModal({ isOpen, onClose, currentUser, onLogout, onUpdateUser }: MyProfileModalProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'blocked'>('profile');
  const [isUnblocking, setIsUnblocking] = useState<string | null>(null);

  const handleStartEdit = () => {
    setEditUsername(currentUser.username ?? '');
    setEditEmail(currentUser.email ?? '');
    setEditError('');
    setEditSuccess('');
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditError('');
  };

  const handleUnblock = async (targetId: string) => {
  try {
    setIsUnblocking(targetId);

    const res = await userService.unblockUser(targetId);

    if (res.success) {
      const updatedUserRes = await userService.getUserById(currentUser._id);

      if (updatedUserRes.success) {
        onUpdateUser(updatedUserRes.user);
        
        localStorage.setItem('currentUser', JSON.stringify(updatedUserRes.user));

        Swal.fire({
          icon: 'success',
          title: 'Đã bỏ chặn',
          text: 'Bạn hiện có thể gửi tin nhắn cho người dùng này.',
          timer: 2000,
          showConfirmButton: false,
          ...swalConfig
        });
      }
    }
  } catch (error) {
    Swal.fire({
      icon: 'error',
      title: 'Lỗi',
      text: 'Không thể bỏ chặn người dùng này. Vui lòng thử lại!',
      ...swalConfig
    });
  } finally {
    setIsUnblocking(null);
  }
};

  const handleSaveEdit = async () => {
    setEditError('');
    setEditSuccess('');

    const trimUsername = editUsername.trim();
    const trimEmail = editEmail.trim().toLowerCase();

    if (!trimUsername) {
      setEditError('Tên người dùng không được để trống!');
      return;
    }
    if (trimUsername.length < 3) {
      setEditError('Tên người dùng phải có ít nhất 3 ký tự!');
      return;
    }
    if (!trimEmail) {
      setEditError('Email không được để trống!');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimEmail)) {
      setEditError('Email không đúng định dạng!');
      return;
    }

    if (trimUsername === currentUser.username && trimEmail === currentUser.email) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      const res = await userService.updateUser({
        username: trimUsername,
        email: trimEmail,
      });

      if (res.success) {
        const updatedUser = { ...currentUser, ...res.user };
        
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        
        onUpdateUser(updatedUser);
        setIsEditing(false);
        setEditSuccess('Cập nhật thành công!');
        setTimeout(() => setEditSuccess(''), 3000);
      } else {
        setEditError(res.message || 'Cập nhật thất bại. Vui lòng thử lại!');
      }
    } catch (err: any) {
      setEditError(err.response?.data?.message || 'Lỗi kết nối. Vui lòng thử lại!');
    } finally {
      setIsSaving(false);
    }
};

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const swalConfig = {
    target: document.body,
    customClass: { container: 'my-super-swal' },
    didOpen: () => {
      const swalContainer = document.querySelector('.my-super-swal');
      if (swalContainer instanceof HTMLElement) {
        swalContainer.style.pointerEvents = 'auto';
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    Swal.fire({
      icon: 'warning',
      title: 'File quá lớn',
      text: 'Vui lòng chọn ảnh có dung lượng dưới 5MB!',
      ...swalConfig
    });
    return;
  }

  try {
    setIsUploading(true);

    const uploadRes = await userService.uploadAvatar(file);

    if (uploadRes.success) {
      const updateRes = await userService.updateUser({ avatar: uploadRes.url });

      if (updateRes.success) {
        onUpdateUser(updateRes.user);
        localStorage.setItem('currentUser', JSON.stringify(updateRes.user));

        Swal.fire({
          icon: 'success',
          title: 'Thành công',
          text: 'Ảnh đại diện đã được cập nhật!',
          timer: 2000,
          showConfirmButton: false,
          ...swalConfig
        });
      }
    }
  } catch (error) {
    console.error('Lỗi khi cập nhật avatar:', error);

    Swal.fire({
      icon: 'error',
      title: 'Lỗi cập nhật',
      text: 'Không thể cập nhật ảnh đại diện. Vui lòng thử lại!',
      confirmButtonText: 'OK',
      ...swalConfig
    });
  } finally {
    setIsUploading(false);
    e.target.value = '';
  }
};

  if (!currentUser) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) { handleCancelEdit(); onClose(); } }}>
      <DialogContent className="bg-[#1e1f22] border-none text-[#dbdee1] max-w-[400px] p-0 overflow-hidden shadow-2xl">
        {}
        <div className="h-24 bg-[#5865f2] w-full relative">
          <div className="absolute -bottom-12 left-4 p-1 bg-[#1e1f22] rounded-full group">
            <div className="relative cursor-pointer" onClick={handleAvatarClick}>
              <Avatar className="w-24 h-24 border-4 border-[#1e1f22] group-hover:opacity-80 transition-all">
                <AvatarImage src={currentUser.avatar} />
                <AvatarFallback className="bg-[#1e1f22] text-[#f2f3f5] text-2xl font-bold">
                  {currentUser.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 rounded-full">
                {isUploading ? <Loader2 className="w-8 h-8 text-white animate-spin" /> : <Camera className="w-8 h-8 text-white" />}
              </div>
            </div>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/*"
            disabled={isUploading}
          />
        </div>

        <div className="pt-14 pb-6 px-4 space-y-5">
          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-[#111214] rounded-md">
            <button 
              onClick={() => setActiveTab('profile')}
              className={`flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-bold rounded transition-all ${activeTab === 'profile' ? 'bg-[#35373c] text-white shadow-sm' : 'text-[#949ba4] hover:text-[#dbdee1]'}`}
            >
              <User className="w-3.5 h-3.5" /> Hồ sơ
            </button>
            <button 
              onClick={() => setActiveTab('blocked')}
              className={`flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-bold rounded transition-all ${activeTab === 'blocked' ? 'bg-[#35373c] text-white shadow-sm' : 'text-[#949ba4] hover:text-[#dbdee1]'}`}
            >
              <Ban className="w-3.5 h-3.5" /> Đã chặn
            </button>
          </div>

          {activeTab === 'profile' ? (
            <>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-[#f2f3f5]">{currentUser.username}</h2>
              {currentUser.isVerified && (
                <span title="Xác minh chính chủ">
                  <ShieldCheck className="w-4 h-4 text-[#23a54a]" />
                </span>
              )}
            </div>
            <p className="text-sm text-[#b5bac1]">Status: <span className="text-[#f2f3f5]">Online</span></p>
          </div>

          {}
          <div className="bg-[#2b2d31] rounded-lg p-4 space-y-4">

            {}
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#949ba4] uppercase tracking-wider">Thông tin cá nhân</span>
              {!isEditing ? (
                <button
                  onClick={handleStartEdit}
                  title="Chỉnh sửa thông tin"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[#949ba4] hover:text-[#f2f3f5] hover:bg-white/10 transition-all text-xs font-medium group"
                >
                  <Pencil className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                  Chỉnh sửa
                </button>
              ) : (
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleCancelEdit}
                    title="Huỷ"
                    className="p-1.5 rounded-md text-[#949ba4] hover:text-[#f2f3f5] hover:bg-white/10 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    disabled={isSaving}
                    title="Lưu thay đổi"
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#5865f2] hover:bg-[#4752c4] text-white text-xs font-medium transition-all disabled:opacity-60"
                  >
                    {isSaving
                      ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      : <Check className="w-3.5 h-3.5" />
                    }
                    {isSaving ? 'Đang lưu...' : 'Lưu'}
                  </button>
                </div>
              )}
            </div>

            {}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#1e1f22] flex items-center justify-center text-[#b5bac1] flex-shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-[#949ba4] uppercase mb-1">Email</p>
                {isEditing ? (
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    placeholder="Nhập email..."
                    className="w-full bg-[#1e1f22] border border-[#5865f2]/50 focus:border-[#5865f2] rounded-md px-3 py-1.5 text-sm text-[#f2f3f5] outline-none transition-colors placeholder:text-[#949ba4]"
                  />
                ) : (
                  <p className="text-sm text-[#f2f3f5] truncate">{currentUser.email}</p>
                )}
              </div>
            </div>

            {}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#1e1f22] flex items-center justify-center text-[#b5bac1] flex-shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-[#949ba4] uppercase mb-1">Tên hiển thị</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    placeholder="Nhập tên người dùng..."
                    className="w-full bg-[#1e1f22] border border-[#5865f2]/50 focus:border-[#5865f2] rounded-md px-3 py-1.5 text-sm text-[#f2f3f5] outline-none transition-colors placeholder:text-[#949ba4]"
                  />
                ) : (
                  <p className="text-sm text-[#f2f3f5]">{currentUser.username}</p>
                )}
              </div>
            </div>

            {}
            {editError && (
              <div className="flex items-center gap-2 text-red-400 text-xs bg-red-400/10 px-3 py-2 rounded-md border border-red-400/20">
                <X className="w-3.5 h-3.5 flex-shrink-0" />
                {editError}
              </div>
            )}
            {editSuccess && !isEditing && (
              <div className="flex items-center gap-2 text-green-400 text-xs bg-green-400/10 px-3 py-2 rounded-md border border-green-400/20">
                <Check className="w-3.5 h-3.5 flex-shrink-0" />
                {editSuccess}
              </div>
            )}
          </div>

          {}
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-[#949ba4] uppercase px-1">Tài khoản</div>

            <Button
              variant="outline"
              className="w-full bg-white/5 border-white/10 text-white hover:bg-white/10 transition-all mb-2"
              onClick={() => {
                onClose();
                navigate("/change-password");
              }}
            >
              <KeyRound className="w-4 h-4 mr-2" /> Đổi mật khẩu
            </Button>

            <Button
              variant="destructive"
              className="w-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
              onClick={() => setShowLogoutConfirm(true)}
            >
              <LogOut className="w-4 h-4 mr-2" /> Đăng xuất
            </Button>
          </div>
          </>
          ) : (
            <div className="space-y-4 min-h-[300px]">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-bold text-[#949ba4] uppercase tracking-wider">Danh sách đã chặn ({currentUser.blockedUsers?.length || 0})</span>
              </div>
              
              <div className="bg-[#2b2d31] rounded-lg overflow-hidden border border-white/5">
                {(!currentUser.blockedUsers || currentUser.blockedUsers.length === 0) ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center opacity-40">
                    <ShieldCheck className="w-12 h-12 mb-3" />
                    <p className="text-sm font-medium">Danh sách trống</p>
                    <p className="text-xs">Bạn chưa chặn người dùng nào</p>
                  </div>
                ) : (
                  <div className="max-h-[320px] overflow-y-auto custom-scrollbar">
                    {currentUser.blockedUsers.map((blocked: any) => (
                      <div key={blocked._id} className="flex items-center justify-between p-3 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={blocked.avatar} />
                            <AvatarFallback className="bg-[#1e1f22] text-xs font-bold">
                              {blocked.username?.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-bold text-[#f2f3f5] leading-tight">{blocked.username}</p>
                            <p className="text-[10px] text-[#949ba4]">{blocked.email}</p>
                          </div>
                        </div>
                        <Button 
                          size="sm"
                          variant="ghost"
                          onClick={() => handleUnblock(blocked._id)}
                          disabled={isUnblocking === blocked._id}
                          className="h-8 px-3 text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-md transition-all"
                        >
                          {isUnblocking === blocked._id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            'Bỏ chặn'
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="bg-red-400/5 p-3 rounded-lg border border-red-400/10">
                <div className="flex gap-2">
                  <UserX className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-[11px] text-[#b5bac1] leading-relaxed">
                    Khi bạn bỏ chặn người dùng, họ sẽ có thể gửi tin nhắn cho bạn trở lại. Cả hai sẽ cần kết bạn lại nếu đã bị huỷ kết bạn trước đó.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>

      <AlertDialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <AlertDialogContent className="bg-[#2b2d31] border-none text-[#dbdee1] max-w-sm rounded-lg shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#f2f3f5] text-lg font-bold">Đăng xuất tài khoản</AlertDialogTitle>
            <AlertDialogDescription className="text-[#b5bac1]">
              Bạn có chắc chắn muốn đăng xuất khỏi ứng dụng không?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4">
            <AlertDialogCancel className="bg-transparent text-[#f2f3f5] hover:bg-[#35373c] hover:text-white border-none">
              Hủy
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-[#da373c] text-white hover:bg-[#a12828]"
              onClick={() => {
                setShowLogoutConfirm(false);
                onLogout();
              }}
            >
              Đăng xuất
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
