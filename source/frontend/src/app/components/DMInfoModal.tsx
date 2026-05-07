import { Trash2, UserMinus, ShieldAlert, AlertTriangle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import Swal from 'sweetalert2';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { ScrollArea } from './ui/scroll-area';
import { useState } from 'react';
import { userService } from "../../services/user.service";
import { messageService } from "../../services/message.service";

interface DMInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  conversationId: string;
  friendId: string;
  friendName: string;
  friendAvatar: string;
  mediaFiles: any[];
  onViewMedia: (msgId: string) => void;
  currentUser: any;
  onUpdateUser: (user: any) => void;
  onRemoveChat: () => void;
  onClearHistory: () => void;
}

export function DMInfoModal({
  isOpen,
  onClose,
  conversationId,
  friendId,
  friendName,
  friendAvatar,
  mediaFiles,
  onViewMedia,
  currentUser,
  onUpdateUser,
  onRemoveChat,
  onClearHistory
}: DMInfoModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleClearHistory = async () => {
    const result = await Swal.fire({
      title: 'Xóa lịch sử?',
      text: `Bạn có chắc chắn muốn xóa toàn bộ lịch sử với ${friendName}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
      target: document.body,
      customClass: {
        container: 'my-super-swal'
      },
      didOpen: () => {
        const swalContainer = document.querySelector('.my-super-swal');
        if (swalContainer instanceof HTMLElement) {
          swalContainer.style.pointerEvents = 'auto';
        }
      }
    });

    if (!result.isConfirmed) return;

    try {
      setIsProcessing(true);
      const res = await messageService.clearConversationHistory(conversationId);
      if (res.success) {
        await Swal.fire({
          title: 'Đã xóa!',
          text: 'Lịch sử đã được xóa.',
          icon: 'success',
          target: document.body,
          customClass: {
            container: 'my-super-swal'
          },
          didOpen: () => {
            const swalContainer = document.querySelector('.my-super-swal');
            if (swalContainer instanceof HTMLElement) {
              swalContainer.style.pointerEvents = 'auto';
            }
          }
        });
        onClearHistory();
      }
    } catch (error) {
      console.error("Lỗi xóa lịch sử:", error);
      Swal.fire({
        title: 'Lỗi',
        text: 'Không thể xóa lịch sử',
        icon: 'error',
        target: document.body,
        customClass: {
          container: 'my-super-swal'
        },
        didOpen: () => {
          const swalContainer = document.querySelector('.my-super-swal');
          if (swalContainer instanceof HTMLElement) {
            swalContainer.style.pointerEvents = 'auto';
          }
        }
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUnfriend = async () => {
    const result = await Swal.fire({
      title: 'Xóa bạn?',
      text: `Bạn có muốn xóa ${friendName} khỏi danh sách bạn bè?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
      target: document.body,
      customClass: {
        container: 'my-super-swal'
      },
      didOpen: () => {
        const swalContainer = document.querySelector('.my-super-swal');
        if (swalContainer instanceof HTMLElement) {
          swalContainer.style.pointerEvents = 'auto';
        }
      }
    });

    if (!result.isConfirmed) return;

    try {
      setIsProcessing(true);
      
      const res = await userService.unfriendUser(friendId);
      
      if (res.success) {
        await Swal.fire({
          title: 'Đã xóa',
          text: 'Đã xóa bạn bè thành công.',
          icon: 'success',
          target: document.body,
          customClass: { container: 'my-super-swal' },
          didOpen: () => {
            const swalContainer = document.querySelector('.my-super-swal') as HTMLElement;
            if (swalContainer) swalContainer.style.pointerEvents = 'auto';
          }
        });
        onRemoveChat();
      }
    }catch (error) {
      console.error("Lỗi xóa bạn bè:", error);
      Swal.fire({
        title: 'Lỗi',
        text: 'Không thể xóa bạn',
        icon: 'error',
        target: document.body,
        customClass: {
          container: 'my-super-swal'
        },
        didOpen: () => {
          const swalContainer = document.querySelector('.my-super-swal');
          if (swalContainer instanceof HTMLElement) {
            swalContainer.style.pointerEvents = 'auto';
          }
        }
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBlock = async () => {
    const result = await Swal.fire({
      title: 'Chặn người dùng?',
      text: `Chặn ${friendName} sẽ ngắt hoàn toàn liên lạc!`,
      icon: 'error',
      showCancelButton: true,
      confirmButtonText: 'Chặn',
      cancelButtonText: 'Hủy',
      target: document.body,
      customClass: {
        container: 'my-super-swal'
      },
      didOpen: () => {
        const swalContainer = document.querySelector('.my-super-swal');
        if (swalContainer instanceof HTMLElement) {
          swalContainer.style.pointerEvents = 'auto';
        }
      }
    });

    if (!result.isConfirmed) return;

    try {
      setIsProcessing(true);
      
      const res = await userService.blockUser(friendId);
      
      if (res.success) {
        await Swal.fire({
          title: 'Đã chặn',
          text: 'Người dùng đã bị chặn thành công.',
          icon: 'success',
          target: document.body,
          customClass: { container: 'my-super-swal' },
          didOpen: () => {
            const swalContainer = document.querySelector('.my-super-swal') as HTMLElement;
            if (swalContainer) swalContainer.style.pointerEvents = 'auto';
          }
        });

        onRemoveChat();
        
        const updatedUserRes = await userService.getUserById(currentUser._id);
        if (updatedUserRes.success) {
          onUpdateUser(updatedUserRes.user);
          localStorage.setItem('currentUser', JSON.stringify(updatedUserRes.user));
        }
      }
    } catch (error) {
      console.error("Lỗi block user:", error);
      Swal.fire({
        title: 'Lỗi',
        text: 'Không thể chặn user',
        icon: 'error',
        target: document.body,
        customClass: {
          container: 'my-super-swal'
        },
        didOpen: () => {
          const swalContainer = document.querySelector('.my-super-swal');
          if (swalContainer instanceof HTMLElement) {
            swalContainer.style.pointerEvents = 'auto';
          }
        }
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#2b2d31] border-none text-[#dbdee1] max-w-sm flex flex-col gap-0 p-0 overflow-hidden">

        {}
        <div className="h-24 bg-gradient-to-r from-[#5865f2] to-[#4752c4] w-full relative">
           <div className="absolute -bottom-10 left-1/2 -translate-x-1/2">
             <Avatar className="w-24 h-24 border-4 border-[#2b2d31] shadow-xl">
               <AvatarImage src={friendAvatar} />
               <AvatarFallback className="bg-[#1e1f22] text-3xl font-bold text-white">
                 {friendName ? friendName.charAt(0).toUpperCase() : '?'}
               </AvatarFallback>
             </Avatar>
           </div>
        </div>

        <DialogHeader className="pt-14 pb-4 px-6 flex flex-col items-center border-b border-[#1e1f22]">
          <DialogTitle className="text-xl font-bold text-[#f2f3f5]">
            {friendName}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto hidden-scrollbar px-5 py-4 space-y-6">

          {}
          <section>
            <h3 className="text-xs font-bold text-[#b5bac1] uppercase tracking-wider mb-3">
              Phương tiện đã gửi ({mediaFiles.length})
            </h3>

            {mediaFiles.length === 0 ? (
              <div className="text-sm text-[#87898c] bg-[#1e1f22] p-3 rounded-md text-center italic">
                Chưa có ảnh hoặc video nào được cung cấp.
              </div>
            ) : (
              <ScrollArea className="h-[140px] pr-2">
                <div className="grid grid-cols-3 gap-1.5">
                  {mediaFiles.map((media) => (
                    <div
                      key={media._id}
                      className="aspect-square bg-[#1e1f22] rounded-md overflow-hidden cursor-pointer hover:opacity-80 transition-opacity relative group"
                      onClick={() => {
                        onClose();
                        onViewMedia(media._id);
                      }}
                    >
                      {media.type === 'video' ? (
                        <>
                           <video src={media.url} className="w-full h-full object-cover" />
                           <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <span className="text-[10px] bg-black/60 text-white rounded px-1 group-hover:scale-110 transition-transform">VIDEO</span>
                           </div>
                        </>
                      ) : (
                        <img src={media.url} alt="media" className="w-full h-full object-cover" loading="lazy" />
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </section>

          {}
          <section className="bg-red-500/5 border border-red-500/20 rounded-xl p-3">
             <h3 className="text-[11px] font-bold text-red-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> Thao tác nguy hiểm
             </h3>
             <div className="flex flex-col gap-1.5">
                <Button
                   variant="ghost"
                   disabled={isProcessing}
                   onClick={handleClearHistory}
                   className="w-full bg-transparent hover:bg-red-500/10 text-red-400 hover:text-red-500 justify-start h-9 px-3"
                >
                   <Trash2 className="w-4 h-4 mr-2" /> Xóa lịch sử trò chuyện
                </Button>

                <Button
                   variant="ghost"
                   disabled={isProcessing}
                   onClick={handleUnfriend}
                   className="w-full bg-transparent hover:bg-red-500/10 text-red-400 hover:text-red-500 justify-start h-9 px-3"
                >
                   <UserMinus className="w-4 h-4 mr-2" /> Xóa bạn bè
                </Button>

                <Button
                   variant="ghost"
                   disabled={isProcessing}
                   onClick={handleBlock}
                   className="w-full bg-red-500/10 hover:bg-red-500 hover:text-white text-red-500 justify-start h-9 px-3 font-semibold"
                >
                   <ShieldAlert className="w-4 h-4 mr-2" /> Chặn
                </Button>
             </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
