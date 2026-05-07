import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Calendar, Mail, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { userService } from "../../services/user.service";

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string | null;
  isOnline: boolean;
}

export function UserProfileModal({ isOpen, onClose, userId, isOnline }: UserProfileModalProps) {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && userId) {
      fetchUserDetails();
    }
  }, [isOpen, userId]);

  const fetchUserDetails = async () => {
    if (!userId) return;
    try {
      setIsLoading(true);
      const res = await userService.getUserById(userId);
      if (res.success) {
        setUser(res.user);
      }
    } catch (error) {
      console.error("Lỗi khi lấy thông tin người dùng:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#1e1f22] border-none text-[#dbdee1] max-w-[400px] p-0 overflow-hidden shadow-2xl">
        {}
        <div className="h-24 bg-[#5865f2] w-full relative">
            <div className="absolute -bottom-12 left-4 p-1 bg-[#1e1f22] rounded-full">
                <Avatar className="w-24 h-24 border-4 border-[#1e1f22]">
                    <AvatarImage src={user?.avatar} />
                    <AvatarFallback className="bg-[#5865f2] text-white text-2xl font-bold">
                        {user?.username?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                </Avatar>
            </div>
        </div>

        <div className="pt-14 pb-6 px-4 space-y-6">
            {}
            <div className="space-y-1">
                <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-[#f2f3f5]">{user?.username}</h2>
                    {user?.isVerified && (
                        <span title="Đã xác thực">
                            <ShieldCheck className="w-4 h-4 text-[#23a54a]" />
                        </span>
                    )}
                    <Badge variant="outline" className={`ml-auto border-none ${
                        isOnline ? 'bg-[#23a54a]/10 text-[#23a54a]' : 'bg-gray-500/10 text-gray-400'
                    }`}>
                        {isOnline ? 'Trực tuyến' : 'Ngoại tuyến'}
                    </Badge>
                </div>
            </div>

            {}
            <div className="bg-[#2b2d31] rounded-lg p-4 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#1e1f22] flex items-center justify-center text-[#b5bac1]">
                        <Mail className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-[#949ba4] uppercase">Email</p>
                        <p className="text-sm text-[#f2f3f5]">{user?.email}</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#1e1f22] flex items-center justify-center text-[#b5bac1]">
                        <UserIcon className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-[#949ba4] uppercase">Tên hiển thị</p>
                        <p className="text-sm text-[#f2f3f5]">{user?.username}</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#1e1f22] flex items-center justify-center text-[#b5bac1]">
                        <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-[#949ba4] uppercase">Thành viên từ</p>
                        <p className="text-sm text-[#f2f3f5]">{formatDate(user?.createdAt)}</p>
                    </div>
                </div>
            </div>

            {}
            <div className="flex gap-2">
                <Button variant="outline" className="flex-1 bg-transparent border-[#4e5058] text-[#f2f3f5] hover:bg-[#35373c] hover:text-white" onClick={onClose}>
                    Đóng
                </Button>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
