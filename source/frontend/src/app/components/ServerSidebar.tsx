import { useState, useEffect } from 'react';
import { Plus, Users } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface GroupConversation {
  _id: string;
  name: string;
  type: string;
  avatar?: string;
  unreadCount?: number;
}

interface ServerSidebarProps {
  groups: GroupConversation[];
  activeGroupId?: string | null;
  onSelectGroup: (groupId: string | null) => void;
  onCreateGroup: () => void;
  onOpenMyProfile: () => void;
}

export function ServerSidebar({ groups = [], activeGroupId, onSelectGroup, onCreateGroup, onOpenMyProfile }: ServerSidebarProps) {
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser");
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  const getGroupInitials = (name: string) => {
    if (!name) return '#';
    const words = name.split(' ');
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const getUserInitials = (name: string) => {
    return name ? name.charAt(0).toUpperCase() : 'U';
  };

  return (
    <div className="w-[72px] bg-[#1e1f22] flex flex-col items-center py-3 gap-2 h-screen overflow-y-auto hidden-scrollbar relative z-20">

      {}
      <div className="relative flex items-center justify-center w-full group">
        <button
          onClick={() => onSelectGroup(null)}
          className={`w-12 h-12 bg-[#313338] text-[#dbdee1] hover:bg-[#5865f2] hover:text-white transition-all duration-200 flex items-center justify-center relative ${
            activeGroupId === null ? 'rounded-[16px] bg-[#5865f2] text-white' : 'rounded-[24px] hover:rounded-[16px]'
          }`}
          title="Direct Messages"
        >
          <Users className="w-6 h-6" />
        </button>
        {}
        <div className={`absolute left-0 w-2 bg-white rounded-r-full transition-all duration-300 ${
          activeGroupId === null ? 'h-10' : 'h-0 group-hover:h-5 opacity-0 group-hover:opacity-100'
        }`} />
      </div>

      <div className="w-8 h-[2px] bg-[#35363c] rounded-full shrink-0 my-1" />

      {}
      {groups.map((group) => {
        const isActive = activeGroupId === group._id;

        const unreadCount = group.unreadCount || 0;
        const isUnread = unreadCount > 0;

        return (
          <div key={group._id} className="relative flex items-center justify-center w-full group">
            <button
              onClick={() => onSelectGroup(group._id)}
              className={`w-12 h-12 bg-[#313338] hover:bg-[#5865f2] text-[#dbdee1] hover:text-white transition-all duration-200 flex items-center justify-center text-[15px] font-medium relative shrink-0 ${
                isActive ? 'rounded-[16px] bg-[#5865f2] text-white' : 'rounded-[24px] hover:rounded-[16px]'
              }`}
              title={group.name}
            >
              {group.avatar ? (
                <img src={group.avatar} alt={group.name} className="w-full h-full object-cover rounded-[inherit]" />
              ) : (
                getGroupInitials(group.name)
              )}
            </button>

            {}
            <div className={`absolute left-0 w-2 bg-white rounded-r-full transition-all duration-300 ${
              isActive
                ? 'h-10'
                : 'h-0 group-hover:h-5 opacity-0 group-hover:opacity-100'
            }`} />

            {}
            {isUnread ? (
              <div className="absolute -top-1 right-0 z-10 bg-[#f23f43] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full border-[2.5px] border-[#1e1f22] pointer-events-none shadow-sm">
                {unreadCount > 99 ? '99+' : unreadCount}
              </div>
            ) : null}
          </div>
        );
      })}

      {}
      <div className="relative flex items-center justify-center w-full group mt-1">
        <button
          onClick={onCreateGroup}
          className="w-12 h-12 bg-[#313338] hover:bg-[#23a559] text-[#23a559] hover:text-white rounded-[24px] hover:rounded-[16px] transition-all duration-200 flex items-center justify-center shrink-0"
          title="Tạo nhóm mới"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 min-h-[20px]" />

      {}
      <div className="relative mt-auto shrink-0 pb-3">
        <Avatar
          onClick={onOpenMyProfile}
          className="w-12 h-12 cursor-pointer rounded-[24px] hover:rounded-[16px] transition-all duration-200 bg-[#313338]"
          title={`${currentUser?.username || "Đang tải..."} - Xem hồ sơ`}
        >
          <AvatarImage src={currentUser?.avatar || ""} />
          <AvatarFallback className="bg-[#5865f2] text-white font-bold text-lg">
            {currentUser ? getUserInitials(currentUser.username) : "..."}
          </AvatarFallback>
        </Avatar>
        <div className="absolute bottom-3 right-[-4px] w-[14px] h-[14px] border-[3px] border-[#1e1f22] rounded-full z-10 bg-[#23a559]" />
      </div>
    </div>
  );
}
