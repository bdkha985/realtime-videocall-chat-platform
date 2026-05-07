import { Search, Plus } from 'lucide-react';
import { Input } from './ui/input';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { useState } from 'react';

export interface FriendConversation {
  _id: string;
  friendId?: string;
  friendName: string;
  friendAvatar: string;
  lastMessage?: string;
  timestamp?: string;
  unreadCount?: number;
  isOnline?: boolean;
}

interface ConversationListProps {
  conversations?: FriendConversation[];
  selectedConversation: string | null;
  onSelectConversation: (id: string | null) => void;
  onlineUsers?: string[];
  onOpenProfile?: (userId: string) => void;
  pendingRequestsCount?: number;
  onOpenFriendRequests?: () => void;
}

export function ConversationList({
  conversations = [],
  selectedConversation,
  onSelectConversation,
  onlineUsers = [],
  onOpenProfile,
  pendingRequestsCount = 0,
  onOpenFriendRequests
}: ConversationListProps) {

  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = conversations.filter(conv =>
    conv && conv.friendName ? conv.friendName.toLowerCase().includes(searchQuery.toLowerCase()) : false
  );

  return (
    <div className="w-[280px] bg-[#2b2d31] flex flex-col h-screen">
      {}
      <div className="p-3 shadow-sm z-10 border-b border-[#1e1f22]">
        <div className="relative mb-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#87898c]" />
          <Input
            placeholder="Tìm kiếm bạn bè..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-[#1e1f22] border-none text-[#dbdee1] placeholder:text-[#87898c] h-8 rounded-md text-sm focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>

        {pendingRequestsCount > 0 && (
          <div className="mt-2">
            <button
               onClick={onOpenFriendRequests}
               className="w-full flex items-center justify-between px-2 py-2 rounded-md hover:bg-[#35373c] text-[#dbdee1] transition-colors group"
            >
               <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-full bg-[#1e1f22] flex items-center justify-center text-[#dbdee1] group-hover:text-white transition-colors">
                       <Plus className="w-4 h-4" />
                   </div>
                   <span className="font-medium text-[15px] group-hover:text-white transition-colors">Lời mời kết bạn</span>
               </div>
               <Badge className="bg-[#f23f43] hover:bg-[#d83639] text-white text-[11px] font-bold px-1.5 py-0 h-[18px] min-w-[18px] flex items-center justify-center rounded-full border-none shadow-sm transition-transform hover:scale-110">
                   {pendingRequestsCount > 99 ? '99+' : pendingRequestsCount}
               </Badge>
            </button>
          </div>
        )}
      </div>

      {}
      <ScrollArea className="flex-1 overflow-y-auto hidden-scrollbar">
        <div className="px-2 pb-4">
          {}
          <div className="px-2 pt-4 pb-2 flex items-center justify-between group">
            <span className="text-[11px] font-bold text-[#949ba4] uppercase tracking-wider hover:text-[#dbdee1] transition-colors cursor-default">
              Tin nhắn trực tiếp
            </span>
            <button className="text-[#949ba4] hover:text-[#dbdee1] opacity-0 group-hover:opacity-100 transition-opacity" title="Tạo tin nhắn mới">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {}
          {conversations.length === 0 && (
            <div className="text-center px-4 py-8 text-[#949ba4] text-sm">
              Chưa có cuộc trò chuyện nào. Hãy kết bạn để bắt đầu!
            </div>
          )}

          {}
          {filteredConversations.map((conversation) => {

            const isUnread = conversation.unreadCount && conversation.unreadCount > 0;
            const isSelected = selectedConversation === conversation._id;

            return (
              <button
                key={conversation._id}
                onClick={() => onSelectConversation(conversation._id)}
                className={`w-full px-2 py-2.5 rounded-md mb-[2px] flex items-center gap-3 transition-colors group ${
                  isSelected
                    ? 'bg-[#404249] text-white'
                    : 'hover:bg-[#35373c] text-[#949ba4] hover:text-[#dbdee1]'
                }`}
              >
                {}
                <div
                  className="relative flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onOpenProfile && conversation.friendId) onOpenProfile(conversation.friendId);
                  }}
                >
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={conversation.friendAvatar} />
                    <AvatarFallback className={`text-white text-xs font-medium ${
                      isSelected ? 'bg-[#5865f2]' : 'bg-[#4e5058] group-hover:bg-[#5865f2]'
                    } transition-colors`}>
                      {conversation.friendName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  {}
                  {(conversation.friendId && onlineUsers.includes(conversation.friendId)) && (
                     <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 border-[2.5px] border-[#2b2d31] rounded-full bg-[#23a559]" title="Trực tuyến"/>
                  )}
                  {(!conversation.friendId || !onlineUsers.includes(conversation.friendId)) && (
                     <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 border-[2.5px] border-[#2b2d31] rounded-full bg-[#80848e]" title="Ngoại tuyến"/>
                  )}
                </div>

                {}
                <div className="flex-1 min-w-0 text-left flex flex-col justify-center">
                  <div className="flex items-center justify-between">
                    {}
                    <span className={`font-medium text-[15px] truncate ${
                      isSelected || isUnread ? 'text-[#f2f3f5]' : 'text-[#dbdee1]'
                    }`}>
                      {conversation.friendName}
                    </span>
                  </div>

                  {}
                  {conversation.lastMessage && (
                    <span className={`text-[13px] truncate mt-0.5 transition-colors ${
                      isUnread
                        ? 'text-[#f2f3f5] font-bold'
                        : 'text-[#949ba4] font-normal group-hover:text-[#b5bac1]'
                    }`}>
                      {conversation.lastMessage}
                    </span>
                  )}
                </div>

                {}
                {isUnread ? (
                  <span className="bg-[#f23f43] text-white text-[10px] font-bold px-1.5 py-0 h-4 min-w-[16px] flex items-center justify-center rounded-full flex-shrink-0">
                    {(conversation.unreadCount || 0) > 99 ? '99+' : conversation.unreadCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
