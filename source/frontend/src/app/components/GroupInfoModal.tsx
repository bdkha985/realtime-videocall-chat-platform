import { Users, UserMinus, LogOut, AlertTriangle, ShieldAlert, ArrowUpCircle, UserPlus, Camera, Pencil, Check, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import Swal from 'sweetalert2';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';
import { useState, useEffect, useRef } from 'react';
import { groupService } from "../../services/group.service";
import { userService } from "../../services/user.service";
import { messageService } from "../../services/message.service";

interface GroupInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  onSuccess?: () => void;
  socket?: any;
}

export function GroupInfoModal({ isOpen, onClose, groupId, onSuccess, socket }: GroupInfoModalProps) {
  const [group, setGroup] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [friends, setFriends] = useState<any[]>([]);
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const storedUser = localStorage.getItem('currentUser');
  const currentUser = storedUser ? JSON.parse(storedUser) : null;

  useEffect(() => {
    if (isOpen && groupId) {
      fetchGroupDetails();
    }
  }, [isOpen, groupId]);

  const fetchGroupDetails = async () => {
      try {
          setIsLoading(true);
          const res = await groupService.getGroupDetails(groupId);
          if (res.success) {
              setGroup(res.group);
          }
      } catch (error) {
          console.error("Lỗi lấy thông tin nhóm", error);
      } finally {
          setIsLoading(false);
      }
  };


    const handleRemoveMember = async (memberId: string) => {
    const result = await Swal.fire({
        title: "Đuổi thành viên?",
        text: "Bạn có chắc chắn muốn đuổi thành viên này?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Đuổi",
        cancelButtonText: "Hủy",
        target: document.body,
        customClass: { container: 'my-super-swal' },
        didOpen: () => {
            const swalContainer = document.querySelector('.my-super-swal');
            if (swalContainer instanceof HTMLElement) {
                swalContainer.style.pointerEvents = 'auto';
            }
        }
    });

    if (!result.isConfirmed) return;

    try {
        const res = await groupService.removeMember(groupId, memberId);
        
        if (res.success) {
            if (socket) {
                socket.emit('kick_member', {
                    groupId,
                    kickedUserId: memberId,
                    systemMessage: res.systemMessage
                });
            }

            await Swal.fire({
                title: "Thành công",
                text: "Đã đuổi thành viên khỏi nhóm.",
                icon: "success",
                target: document.body,
                customClass: { container: 'my-super-swal' },
                didOpen: () => {
                    const swalContainer = document.querySelector('.my-super-swal');
                    if (swalContainer instanceof HTMLElement) {
                        swalContainer.style.pointerEvents = 'auto';
                    }
                }
            });

            fetchGroupDetails();
            onSuccess?.();
        }
    } catch (error) {
        console.error("Lỗi xóa thành viên", error);
        Swal.fire({
            title: "Lỗi",
            text: "Bạn không có quyền thực hiện hành động này hoặc đã có lỗi xảy ra.",
            icon: "error",
            target: document.body,
            customClass: { container: 'my-super-swal' },
            didOpen: () => {
                const swalContainer = document.querySelector('.my-super-swal');
                if (swalContainer instanceof HTMLElement) {
                    swalContainer.style.pointerEvents = 'auto';
                }
            }
        });
    }
}

 const loadFriendsAndOpenAdd = async () => {
    setIsAdding(true);
    try {
        const res = await userService.getFriends();
        
        if (res.success) {
            setFriends(res.friends);
        }
    } catch (e) {
        console.error("Lỗi lấy bạn bè", e);
    } finally {
    }
};

 const handleAddMember = async (friendId: string) => {
    try {
        const res = await groupService.addMember(groupId, friendId);

        if (res.success) {
            if (socket) {
                socket.emit('member_added', {
                    groupId,
                    newMemberId: friendId,
                    systemMessage: res.systemMessage
                });
            }

            fetchGroupDetails();
            
            if (onSuccess) onSuccess();
            
            setIsAdding(false);

        }
    } catch (error: any) {
        console.error("Lỗi thêm thành viên", error);
    }
};
    const handlePromoteAdmin = async (memberId: string) => {
    const result = await Swal.fire({
        title: "Nhường quyền trưởng nhóm?",
        text: "Sau khi chuyển, bạn sẽ trở thành thành viên thường và không thể quay lại. Tiếp tục?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Đồng ý",
        cancelButtonText: "Hủy",
        target: document.body,
        customClass: { container: 'my-super-swal' },
        didOpen: () => {
            const swalContainer = document.querySelector('.my-super-swal');
            if (swalContainer instanceof HTMLElement) {
                swalContainer.style.pointerEvents = 'auto';
            }
        }
    });

    if (!result.isConfirmed) return;

    try {
        const res = await groupService.promoteAdmin(groupId, memberId);

        if (res.success) {
            await Swal.fire({
                title: "Thành công",
                text: "Bạn đã nhường quyền trưởng nhóm thành công.",
                icon: "success",
                target: document.body,
                customClass: { container: 'my-super-swal' },
                didOpen: () => {
                    const swalContainer = document.querySelector('.my-super-swal');
                    if (swalContainer instanceof HTMLElement) {
                        swalContainer.style.pointerEvents = 'auto';
                    }
                }
            });
            
            fetchGroupDetails();
        }
    } catch (error: any) {
        console.error("Lỗi nhường quyền", error);
        const errorMsg = error.response?.data?.message || "Không thể thực hiện nhường quyền.";
        Swal.fire({
            title: "Lỗi",
            text: errorMsg,
            icon: "error",
            target: document.body,
            customClass: { container: 'my-super-swal' },
            didOpen: () => {
                const swalContainer = document.querySelector('.my-super-swal');
                if (swalContainer instanceof HTMLElement) {
                    swalContainer.style.pointerEvents = 'auto';
                }
            }
        }); 
    }
};

  const handleLeaveGroup = async () => {
  const result = await Swal.fire({
    title: "Rời nhóm?",
    text: "Bạn có chắc chắn muốn rời khỏi nhóm này không?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Rời",
    cancelButtonText: "Hủy",
    target: document.body,
    customClass: { container: 'my-super-swal' },
    didOpen: () => {
      const swalContainer = document.querySelector('.my-super-swal');
      if (swalContainer instanceof HTMLElement) {
        swalContainer.style.pointerEvents = 'auto';
      }
    }
  });

  if (!result.isConfirmed) return;

  try {
    const res = await groupService.leaveGroup(groupId);

    if (res.success) {
      if (socket && res.systemMessage) {
        socket.emit('new_message', res.systemMessage);
      }

      await Swal.fire({
        title: "Đã rời nhóm",
        text: "Hy vọng sớm gặp lại bạn ở các nhóm khác!",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
        target: document.body
      });

      window.location.reload(); 
    }
  } catch (error: any) {
    console.error("Lỗi rời nhóm", error);
    const errorMsg = error.response?.data?.message || "Không thể rời nhóm lúc này.";
    
    Swal.fire({
      title: "Lỗi",
      text: errorMsg,
      icon: "error",
      target: document.body
    });
  }
};

  const handleDisbandGroup = async () => {
  const result = await Swal.fire({
    title: "Giải tán nhóm?",
    text: "Hành động này sẽ xóa toàn bộ dữ liệu và tin nhắn. Không thể hoàn tác!",
    icon: "error",
    showCancelButton: true,
    confirmButtonText: "Giải tán",
    cancelButtonText: "Hủy",
    confirmButtonColor: "#d33",
    target: document.body
  });

  if (!result.isConfirmed) return;

  try {
    const res = await groupService.disbandGroup(groupId);
    if (res.success) {
      await Swal.fire({
        title: "Đã giải tán",
        text: "Nhóm đã ngừng hoạt động.",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
        target: document.body
      });
      window.location.href = '/';
    }
  } catch (error: any) {
    console.error("Lỗi giải tán nhóm", error);
    Swal.fire({
      title: "Lỗi",
      text: error.response?.data?.message || "Không thể giải tán nhóm lúc này.",
      icon: "error",
      target: document.body
    });
  }
};

  const handleSaveName = async () => {
    if (!newName.trim() || newName === group.name) { 
        setEditingName(false); 
        return; 
    }
    try {
        const res = await groupService.updateGroup(groupId, { name: newName.trim() });
        if (res.success) {
            setGroup(res.group);
            setEditingName(false);

            if (socket && res.systemMessage) {
                socket.emit('group_name_updated', { 
                    groupId, 
                    newName: newName.trim(), 
                    systemMessage: res.systemMessage 
                });
            }
            if (onSuccess) onSuccess();
        }
    } catch (error) {
        console.error("Lỗi đổi tên nhóm", error);
    }
};

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    e.target.value = ''; 

    try {
        setIsUploadingAvatar(true);
        const uploadRes = await messageService.uploadFile(file);
        
        if (uploadRes.success) {
            const res = await groupService.updateGroup(groupId, { avatar: uploadRes.url });
            
            if (res.success) {
                setGroup(res.group);

                if (socket) {
                    socket.emit('group_avatar_updated', { groupId, avatar: uploadRes.url });
                }
                if (onSuccess) onSuccess();
            }
        }
    } catch (error) {
        console.error("Lỗi upload avatar nhóm", error);
    } finally {
        setIsUploadingAvatar(false);
    }
};

  if (!group || isLoading) {
      return (
          <Dialog open={isOpen} onOpenChange={onClose}>
             <DialogContent className="bg-[#2b2d31] border-none text-[#dbdee1] max-w-sm flex justify-center p-8">
                <span className="text-[#87898c]">Đang tải thông tin...</span>
             </DialogContent>
          </Dialog>
      );
  }

  const isAdmin = group.admin && group.admin._id === currentUser._id;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#2b2d31] border-none text-[#dbdee1] max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-[#f2f3f5] flex items-center gap-2">
            {}
            <div className="relative group/avatar cursor-pointer" onClick={() => isAdmin && avatarInputRef.current?.click()}>
              <Avatar className="w-10 h-10">
                <AvatarImage src={group.avatar} />
                <AvatarFallback className="bg-[#5865f2] text-white text-sm">{group.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              {isAdmin && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 bg-black/50 rounded-full transition-opacity">
                  {isUploadingAvatar ? <span className="text-[9px] text-white">...</span> : <Camera className="w-4 h-4 text-white" />}
                </div>
              )}
              {isAdmin && <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={handleAvatarChange} />}
            </div>
            {}
            {editingName ? (
              <div className="flex items-center gap-1 flex-1">
                <Input
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleSaveName(); if (e.key === 'Escape') setEditingName(false); }}
                  className="h-7 bg-[#1e1f22] border-[#5865f2] text-white text-sm py-0 px-2"
                  autoFocus
                />
                <Button variant="ghost" size="icon" className="w-6 h-6 text-green-400" onClick={handleSaveName}><Check className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" className="w-6 h-6 text-red-400" onClick={() => setEditingName(false)}><X className="w-4 h-4" /></Button>
              </div>
            ) : (
              <span
                className={`flex-1 ${isAdmin ? 'cursor-pointer hover:text-[#5865f2]' : ''} transition-colors`}
                onClick={() => { if (isAdmin) { setNewName(group.name); setEditingName(true); } }}
                title={isAdmin ? 'Đổi tên nhóm' : ''}
              >
                {group.name}
                {isAdmin && <Pencil className="w-3 h-3 inline-block ml-1 opacity-40" />}
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="mt-2 space-y-4">
            <div>
               <h3 className="text-sm font-medium text-[#b5bac1] uppercase tracking-wide mb-2 flex justify-between items-center">
                   <span>Thành viên ({group.participants?.length || 0})</span>
                   {isAdmin && !isAdding && (
                       <Button variant="ghost" size="sm" className="h-6 text-xs bg-[#23a559] text-white hover:bg-[#1a8044]" onClick={loadFriendsAndOpenAdd}>
                           Thêm
                       </Button>
                   )}
                   {isAdmin && isAdding && (
                       <Button variant="ghost" size="sm" className="h-6 text-xs bg-[#4e5058] text-[#dbdee1] hover:bg-[#35373c]" onClick={() => setIsAdding(false)}>
                           Đóng
                       </Button>
                   )}
               </h3>

               {isAdding ? (
                   <ScrollArea className="h-[250px] p-2 bg-[#1e1f22] rounded-lg border border-[#3f4248]">
                       {friends.filter(f => !group.participants?.find((p:any) => p._id === f._id)).length === 0 && (
                           <div className="text-center text-[#87898c] mt-4 text-sm">Không còn bạn bè nào để thêm.</div>
                       )}
                       {friends.filter(f => !group.participants?.find((p:any) => p._id === f._id)).map(friend => (
                           <div key={friend._id} className="flex items-center justify-between p-2 hover:bg-[#2b2d31] rounded-md transition-colors">
                               <div className="flex items-center gap-3">
                                   <Avatar className="w-8 h-8">
                                       <AvatarImage src={friend.avatar} />
                                       <AvatarFallback className="bg-[#5865f2] text-white text-xs">
                                          {friend.username.charAt(0)}
                                       </AvatarFallback>
                                   </Avatar>
                                   <div>
                                       <div className="flex items-center gap-2">
                                           <span className="text-sm font-medium text-white">{friend.username}</span>
                                       </div>
                                   </div>
                               </div>
                               <Button size="sm" onClick={() => handleAddMember(friend._id)} className="w-7 h-7 bg-[#23a559] hover:bg-[#1a8044] text-white p-0">
                                   <UserPlus className="w-4 h-4" />
                               </Button>
                           </div>
                       ))}
                   </ScrollArea>
               ) : (
                   <ScrollArea className="h-[250px] p-2 bg-[#1e1f22] rounded-lg border border-[#3f4248]">
                   {group.participants?.map((user: any) => {
                       const isGroupAdmin = group.admin && group.admin._id === user._id;
                       const isMe = user._id === currentUser._id;

                       return (
                           <div key={user._id} className="flex items-center justify-between p-2 hover:bg-[#2b2d31] rounded-md transition-colors group">
                               <div className="flex items-center gap-3">
                                   <Avatar className="w-8 h-8">
                                       <AvatarImage src={user.avatar} />
                                       <AvatarFallback className="bg-[#5865f2] text-white text-xs">
                                          {user.username.charAt(0)}
                                       </AvatarFallback>
                                   </Avatar>
                                   <div>
                                       <div className="flex items-center gap-2">
                                           <span className="text-sm font-medium text-white">{user.username}</span>
                                           {isGroupAdmin && <span title="Trưởng nhóm"><ShieldAlert className="w-3 h-3 text-yellow-500"/></span>}
                                           {isMe && <span className="text-[10px] bg-[#5865f2] text-white px-1.5 rounded-sm">Bạn</span>}
                                       </div>
                                       <div className="text-[10px] text-gray-400">{user.email}</div>
                                   </div>
                               </div>

                               {}
                               {isAdmin && !isMe && (
                                   <div className="hidden group-hover:flex items-center gap-1">
                                      <Button
                                         variant="ghost"
                                         size="icon"
                                         onClick={() => handlePromoteAdmin(user._id)}
                                         className="w-7 h-7 text-green-400 hover:bg-green-500/10 hover:text-green-500"
                                         title="Nhường quyền"
                                       >
                                          <ArrowUpCircle className="w-4 h-4" />
                                      </Button>
                                      <Button
                                         variant="ghost"
                                         size="icon"
                                         onClick={() => handleRemoveMember(user._id)}
                                         className="w-7 h-7 text-red-400 hover:bg-red-500/10 hover:text-red-500"
                                         title="Đuổi khỏi nhóm"
                                       >
                                          <UserMinus className="w-4 h-4" />
                                      </Button>
                                   </div>
                               )}
                           </div>
                       );
                   })}
                   </ScrollArea>
               )}
            </div>

            <div className="border-t border-[#3f4248] pt-4 flex gap-3 flex-col sm:flex-row">
               {!isAdmin && (
                   <Button variant="destructive" className="flex-1 bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white" onClick={handleLeaveGroup}>
                       <LogOut className="w-4 h-4 mr-2"/> Rời nhóm
                   </Button>
               )}
               {isAdmin && (
                   <Button variant="destructive" className="flex-1 bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white" onClick={handleDisbandGroup}>
                       <AlertTriangle className="w-4 h-4 mr-2"/> Giải tán nhóm
                   </Button>
               )}
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
