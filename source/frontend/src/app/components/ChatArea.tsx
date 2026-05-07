import { Phone, Video, MoreVertical, Send, Plus, Smile, Paperclip, Check, CheckCheck, Maximize2, PhoneMissed, Download, FileText } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { useState, useRef, useEffect, useMemo } from 'react';
import EmojiPicker, { EmojiClickData, Theme } from 'emoji-picker-react';
import { messageService } from "../../services/message.service";
import { GroupInfoModal } from "./GroupInfoModal";
import { MediaViewerModal, MediaItem } from "./MediaViewerModal";
import { DMInfoModal } from "./DMInfoModal";

interface Conversation {
  _id: string;
  name: string;
  avatar: string;
  type: 'dm' | 'group';
  relationship?: 'friend' | 'blocked_by_me' | 'blocked_by_them' | 'none';
  isOnline?: boolean;
  friendId?: string;
}

interface ChatAreaProps {
  conversation: Conversation | null;
  messages: any[];
  setMessages: React.Dispatch<React.SetStateAction<any[]>>;
  setPrivateChats: React.Dispatch<React.SetStateAction<any[]>>;
  socket: any;
  onStartVideoCall: () => void;
  onStartVoiceCall?: () => void;
  onOpenProfile?: (userId: string) => void;
  onUpdateUser: (user: any) => void;
  onRemoveChat?: (chatId: string) => void;
}

export function ChatArea({ conversation, messages = [], setMessages, setPrivateChats, socket, onStartVideoCall, onStartVoiceCall, onOpenProfile, onUpdateUser, onRemoveChat }: ChatAreaProps) {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [typingUsers, setTypingUsers] = useState<any[]>([]);
  const [isGroupInfoOpen, setIsGroupInfoOpen] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const [isDMInfoOpen, setIsDMInfoOpen] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  const scrollRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, typingUsers]);

  useEffect(() => {
    if (!socket) return;

    const handleTyping = ({ conversationId, username }: any) => {
      if (conversation && conversation._id === conversationId && username !== currentUser.username) {
        setTypingUsers(prev => {
           if (!prev.includes(username)) return [...prev, username];
           return prev;
        });
      }
    };

    const handleStopTyping = ({ conversationId, username }: any) => {
      if (conversation && conversation._id === conversationId) {
        setTypingUsers(prev => prev.filter(u => u !== username));
      }
    };

    const handleMessagesRead = ({ conversationId, userId, user }: any) => {
        if (conversation && conversation._id === conversationId) {
           setMessages(prev => prev.map(msg => ({
               ...msg,
               seenBy: msg.seenBy
                   ? [...msg.seenBy.filter((u: any) => u._id !== userId), user || { _id: userId, username: 'Ai đó', avatar: '' }]
                   : [user || { _id: userId, username: 'Ai đó', avatar: '' }]
           })));
        }
    };

    socket.on('typing', handleTyping);
    socket.on('stop_typing', handleStopTyping);
    socket.on('messages_read', handleMessagesRead);

    return () => {
      socket.off('typing', handleTyping);
      socket.off('stop_typing', handleStopTyping);
      socket.off('messages_read', handleMessagesRead);
    };
  }, [socket, conversation, currentUser.username, setMessages]);

  const handleSendMessage = async () => {
    if (!message.trim() || !conversation) return;
    
    if (message.length > 2000) {
      toast.error("Tin nhắn không được quá 2000 ký tự!");
      return;
    }

    try {
      setIsSending(true);

      const res = await messageService.sendMessage({
        conversationId: conversation._id,
        content: message.trim()
      });

      if (res.success) {
        if (socket) socket.emit('new_message', res.message);
        
        setMessages(prev => [...prev, res.message]);
        
        setMessage('');

        if (socket) {
          socket.emit('stop_typing', { 
            conversationId: conversation._id, 
            username: currentUser.username 
          });
        }
      }
    } catch (error: any) {
      console.error("Lỗi khi gửi tin nhắn:", error);
      const errorMsg = error.response?.data?.message || "Không thể gửi tin nhắn. Vui lòng thử lại!";
      toast.error(errorMsg);
    } finally {
      setIsSending(false);
    }
};

  const handleTypingInput = (e: React.ChangeEvent<HTMLInputElement>) => {
      setMessage(e.target.value);
      if (socket && conversation) {
         socket.emit('typing', { conversationId: conversation._id, userId: currentUser._id, username: currentUser.username });

         if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
         typingTimeoutRef.current = setTimeout(() => {
            socket.emit('stop_typing', { conversationId: conversation._id, username: currentUser.username });
         }, 2000);
      }
  };

const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !conversation) return;

    e.target.value = '';

    const isImage = file.type.startsWith('image');
    const isVideo = file.type.startsWith('video');
    const isDoc = !isImage && !isVideo;

    try {
      setIsSending(true);

      const uploadRes = await messageService.uploadFile(file);

      if (uploadRes.success) {
        const res = await messageService.sendMessage({
          conversationId: conversation._id,
          content: isDoc ? `${file.name}||${uploadRes.url}` : uploadRes.url,
          messageType: isVideo ? 'video' : isImage ? 'image' : 'file'
        });

        if (res.success && socket) {
          socket.emit('new_message', res.message);
          
          setMessages(prev => [...prev, res.message]);
        }
      }
    } catch (error: any) {
      console.error("Lỗi tải file:", error);
      const errorMsg = error.response?.data?.message || "Không thể tải file lên. Vui lòng thử lại!";
      toast.error(errorMsg);
    } finally {
      setIsSending(false);
    }
};
  useEffect(() => {
    if (conversation?._id && currentUser?._id && messages.length > 0) {
       
       messageService.markAsRead(conversation._id)
        .then(() => {
           if (socket) {
             socket.emit('mark_messages_read', {
                conversationId: conversation._id,
                user: { 
                  _id: currentUser._id, 
                  username: currentUser.username, 
                  avatar: currentUser.avatar 
                }
             });
           }
        })
        .catch((err: any) => console.error("Lỗi đánh dấu đã xem:", err));
    }
}, [conversation?._id, messages.length, currentUser?._id, socket]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const mediaMessages = useMemo<MediaItem[]>(() => {
    return messages
      .filter(m => m.messageType === 'image' || m.messageType === 'video')
      .map(m => ({
        _id: m._id,
        type: m.messageType as 'image' | 'video',
        url: m.content
      }));
  }, [messages]);

  const handleOpenMedia = (msgId: string) => {
      const idx = mediaMessages.findIndex(m => m._id === msgId);
      if (idx !== -1) setViewerIndex(idx);
  };

  if (!conversation) {
    return (
      <div className="flex-1 bg-[#313338] flex items-center justify-center">
        <div className="text-center">
          <div className="text-[#87898c] text-lg mb-2">Chưa chọn cuộc trò chuyện</div>
          <div className="text-[#6d6f78] text-sm">Hãy chọn một người bạn để bắt đầu nhắn tin</div>
        </div>
      </div>
    );
  }

  const isCannotChat = conversation.type === 'dm' && conversation.relationship !== 'friend';
  const getBlockedMessage = () => {
     if (conversation.relationship === 'blocked_by_me') return "Bạn đã chặn người dùng này.";
     if (conversation.relationship === 'blocked_by_them') return "Người dùng này đã chặn bạn.";
     if (conversation.relationship === 'none') return "Không thể nhắn tin. Các bạn không còn là bạn bè.";
     return "Bạn không thể gửi tin nhắn đến cuộc trò chuyện này.";
  }

  return (
    <div className="flex-1 bg-[#313338] flex flex-col h-screen">
      {}
      <div className="h-16 border-b border-[#26282c] px-4 flex items-center justify-between shrink-0 shadow-sm z-10 w-full">
        <div
          className="flex items-center gap-3 truncate cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => {
            if (onOpenProfile && conversation.type === 'dm' && conversation.friendId) {
              onOpenProfile(conversation.friendId);
            }
          }}
        >
          <div className="relative flex-shrink-0">
            <Avatar className="w-10 h-10">
              <AvatarImage src={conversation.avatar} />
              <AvatarFallback className="bg-[#5865f2] text-white">
                {conversation.name ? conversation.name.charAt(0).toUpperCase() : '#'}
              </AvatarFallback>
            </Avatar>
            {conversation.type === 'dm' && (
              <div className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-[#313338] rounded-full ${conversation.isOnline ? 'bg-[#3ba55d]' : 'bg-[#80848e]'}`} />
            )}
          </div>
          <div className="truncate">
            <h2 className="font-semibold text-[#f2f3f5] truncate max-w-[200px]">{conversation.name}</h2>
            <p className="text-xs text-[#87898c]">
              {conversation.type === 'dm' ? (conversation.isOnline ? <span className="text-[#3ba55d]">Online</span> : 'Offline') : 'Trò chuyện nhóm'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="text-[#b5bac1] hover:text-[#dbdee1] hover:bg-[#3f4248]"
            onClick={onStartVideoCall}
            disabled={isCannotChat}
          >
            <Video className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-[#b5bac1] hover:text-[#dbdee1] hover:bg-[#3f4248]"
            onClick={onStartVoiceCall}
            disabled={isCannotChat}
            title="Gọi thoại"
          >
            <Phone className="w-5 h-5" />
          </Button>
          {conversation.type === 'group' && (
            <Button variant="ghost" size="icon" className="text-[#b5bac1] hover:text-[#dbdee1] hover:bg-[#3f4248]" onClick={() => setIsGroupInfoOpen(true)}>
              <MoreVertical className="w-5 h-5" />
            </Button>
          )}
          {conversation.type === 'dm' && (
            <Button variant="ghost" size="icon" className="text-[#b5bac1] hover:text-[#dbdee1] hover:bg-[#3f4248]" onClick={() => setIsDMInfoOpen(true)}>
              <MoreVertical className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>

      {conversation.type === 'dm' && conversation.friendId && (
         <DMInfoModal
            isOpen={isDMInfoOpen}
            onClose={() => setIsDMInfoOpen(false)}
            conversationId={conversation._id}
            friendId={conversation.friendId}
            friendName={conversation.name}
            friendAvatar={conversation.avatar}
            mediaFiles={mediaMessages}
            onViewMedia={handleOpenMedia}
            currentUser={currentUser}
            onUpdateUser={onUpdateUser}
            onRemoveChat={() => {
              if (onRemoveChat) onRemoveChat(conversation._id);
              setIsDMInfoOpen(false);
            }}
            onClearHistory={() => {
              setMessages([]);
              setIsDMInfoOpen(false);
            }}
         />
      )}

      <GroupInfoModal
         isOpen={isGroupInfoOpen}
         onClose={() => setIsGroupInfoOpen(false)}
         groupId={conversation._id}
         onSuccess={() => setIsGroupInfoOpen(false)}
         socket={socket}
      />

      {/* Chat Messages */}
      <ScrollArea className="flex-1 p-4 overflow-y-auto overflow-x-hidden hidden-scrollbar">
        <div className="space-y-4 pb-4 w-full">
          {messages.map((msg, index) => {
            const isMe = msg.sender?._id === currentUser._id;
            const senderName = msg.sender?.username || "Người dùng ẩn";
            const senderAvatar = msg.sender?.avatar || "";
            const seenUsers = msg.seenBy?.filter((u: any) => u._id !== currentUser._id && u._id !== msg.sender?._id) || [];
            const hasSeen = seenUsers.length > 0;

            if (msg.messageType === 'system') {
               return (
                   <div key={msg._id || index} className="w-full flex justify-center my-4 px-4 text-center">
                       <span className="text-[11px] font-medium px-3 py-1 bg-[#2b2d31] text-[#949ba4] rounded-full border border-[#1e1f22] shadow-sm select-none break-all">
                           {msg.content}
                       </span>
                   </div>
               );
            }

            return (
              <div key={msg._id || index} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>

                {}
                {!isMe && (
                  <Avatar
                    className="w-10 h-10 flex-shrink-0 mt-auto cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => {
                      if (onOpenProfile && msg.sender?._id) onOpenProfile(msg.sender._id);
                    }}
                  >
                    <AvatarImage src={senderAvatar} />
                    <AvatarFallback className="bg-[#5865f2] text-white text-sm">
                      {senderName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                )}

                <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col relative`}>

                  {/* Text Message */}
                  {(!msg.messageType || msg.messageType === 'text') && (
                    <div className={`px-4 py-2 ${
                      isMe ? 'bg-[#5865f2] text-white rounded-2xl rounded-tr-md' : 'bg-[#3f4248] text-[#dbdee1] rounded-2xl rounded-tl-md'
                    } break-words break-all whitespace-pre-wrap overflow-hidden`}>
                      {msg.content}
                    </div>
                  )}

                  {}
                  {msg.messageType === 'image' && (
                    <div className="rounded-lg overflow-hidden my-1 cursor-pointer" onClick={() => handleOpenMedia(msg._id)}>
                      <img src={msg.content} alt="Shared" className="max-w-[200px] md:max-w-[400px] max-h-[300px] object-cover bg-gray-900 border border-gray-700 hover:opacity-90 transition-opacity" loading="lazy" />
                    </div>
                  )}
                  {msg.messageType === 'video' && (
                    <div className="rounded-lg overflow-hidden my-1 relative group/video">
                       <video src={msg.content} controls className="max-w-[200px] md:max-w-[400px] max-h-[300px] bg-gray-900 border border-gray-700 outline-none w-full" />
                       <button
                          className="absolute top-2 right-2 bg-black/60 text-white rounded p-1.5 opacity-0 group-hover/video:opacity-100 transition-opacity hover:bg-black/80"
                          onClick={() => handleOpenMedia(msg._id)}
                          title="Xem toàn màn hình"
                       >
                           <Maximize2 className="w-4 h-4"/>
                       </button>
                    </div>
                  )}

                  {}
                  {msg.messageType === 'file' && (() => {
                    const parts = msg.content?.split('||');
                    const fileName = parts?.[0] || 'file';
                    const fileUrl = parts?.[1] || msg.content;
                    return (
                      <div className={`px-4 py-3 border flex items-center gap-3 max-w-[260px] ${
                        isMe
                          ? 'bg-[#5865f2] border-[#4752c4] text-white rounded-2xl rounded-tr-md'
                          : 'bg-[#2b2d31] border-[#1e1f22] text-[#dbdee1] rounded-2xl rounded-tl-md'
                      }`}>
                        <div className={`p-2 rounded-full flex-shrink-0 ${isMe ? 'bg-white/20' : 'bg-[#5865f2]/20'}`}>
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="text-sm font-medium truncate">{fileName}</span>
                          <a
                            href={fileUrl}
                            download={fileName}
                            target="_blank"
                            rel="noreferrer"
                            className={`text-xs mt-1 flex items-center gap-1 hover:underline ${
                              isMe ? 'text-white/80' : 'text-[#5865f2]'
                            }`}
                          >
                            <Download className="w-3 h-3" /> Tải xuống
                          </a>
                        </div>
                      </div>
                    );
                  })()}

                  {}
                  {msg.messageType === 'video_call' && (
                    <div className={`px-4 py-3 border flex items-center gap-3 w-64 ${
                      isMe
                        ? 'bg-[#5865f2] border-[#4752c4] text-white rounded-2xl rounded-tr-md shadow-md'
                        : 'bg-[#2b2d31] border-[#1e1f22] text-[#dbdee1] rounded-2xl rounded-tl-md shadow-sm'
                    }`}>
                       <div className={`p-2.5 rounded-full flex-shrink-0 ${
                          msg.callDetails?.status === 'missed' || msg.callDetails?.status === 'declined'
                            ? (isMe ? 'bg-red-400/20 text-red-100' : 'bg-red-500/10 text-red-400')
                            : (isMe ? 'bg-white/20 text-white' : 'bg-green-500/10 text-green-400')
                       }`}>
                           {(msg.callDetails?.status === 'missed' || msg.callDetails?.status === 'declined')
                               ? <PhoneMissed className="w-5 h-5 drop-shadow" />
                               : <Video className="w-5 h-5 drop-shadow" />}
                       </div>
                       <div className="flex flex-col">
                           <span className="font-semibold text-[15px]">
                               {msg.callDetails?.status === 'missed' ? 'Cuộc gọi nhỡ'
                                : msg.callDetails?.status === 'declined' ? 'Bị từ chối'
                                : 'Cuộc gọi Video'}
                           </span>
                           <span className="text-xs mt-0.5 opacity-90 font-medium">
                               {msg.callDetails?.duration > 0
                                  ? `${Math.floor(msg.callDetails.duration / 60)} phút ${msg.callDetails.duration % 60} giây`
                                  : 'Không nhận cuộc gọi'}
                           </span>
                       </div>
                    </div>
                  )}

                  {}
                  <div className={`flex items-center gap-1 mt-1 px-1 ${isMe ? "flex-row" : "flex-row-reverse"}`}>
                      <span className="text-[10px] text-[#87898c] opacity-80">{formatTime(msg.createdAt)}</span>
                      {isMe && (
                        <div className="group relative flex items-center cursor-pointer">
                            <CheckCheck className={`w-[14px] h-[14px] ${hasSeen ? 'text-[#00b0ff]' : 'text-gray-500'}`} />

                            {}
                            {hasSeen && (
                                <div className="absolute right-0 bottom-full mb-2 hidden group-hover:flex flex-col gap-1 w-[200px] bg-[#1e1f22] p-2 rounded shadow-2xl z-50 animate-in fade-in zoom-in duration-200">
                                   <p className="text-xs font-semibold text-gray-300 mb-1 border-b border-gray-700 pb-1">Đã xem</p>
                                   {seenUsers.map((user: any, idx: number) => (
                                     <div key={idx} className="flex items-center gap-2 text-white">
                                        <Avatar className="w-5 h-5 flex-shrink-0">
                                            <AvatarImage src={user.avatar}/>
                                            <AvatarFallback className="text-[10px] bg-[#5865f2]">{user.username?.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <span className="text-xs truncate">{user.username}</span>
                                     </div>
                                   ))}
                                </div>
                            )}
                        </div>
                      )}

                      {!isMe && conversation.type === 'group' && (
                          <span className="text-[10px] text-gray-400 font-medium"> • {senderName}</span>
                      )}
                  </div>

                </div>
              </div>
            );
          })}

          {}
          {typingUsers.length > 0 && (
            <div className="flex gap-3 flex-row animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Avatar className="w-8 h-8 flex-shrink-0 border-2 border-[#1e1f22]">
                 <AvatarFallback className="bg-[#5865f2] text-xs">...</AvatarFallback>
              </Avatar>
              <div className="bg-[#3f4248] text-[#dbdee1] flex items-center px-4 py-2 rounded-2xl rounded-tl-md">
                 <div className="flex space-x-1">
                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                 </div>
                 <span className="ml-2 text-xs italic opacity-80">{typingUsers.join(', ')} đang gõ...</span>
              </div>
            </div>
          )}

          <div ref={scrollRef} className="h-2 w-full" />
        </div>
      </ScrollArea>

      {}
      <div className="p-4 border-t border-[#26282c] shrink-0 bg-[#313338]">
        <div className="bg-[#383a40] rounded-lg px-4 py-3 flex flex-col relative">

          <div className="flex-1 flex flex-col max-h-[150px] overflow-y-auto">
             {isCannotChat ? (
               <div className="py-2 text-[#f23f43] text-sm text-center font-medium bg-transparent border-none">
                 {getBlockedMessage()}
               </div>
             ) : (
               <Input
                  value={message}
                  onChange={handleTypingInput}
                  onKeyPress={handleKeyPress}
                  disabled={isSending}
                  placeholder={`Nhắn cho ${conversation.name}`}
                  className="bg-transparent border-none text-[#dbdee1] placeholder:text-[#6d6f78] focus-visible:ring-0 focus-visible:ring-offset-0 px-0 shadow-none text-base disabled:opacity-50"
               />
             )}
          </div>

          {!isCannotChat && (
            <div className="flex items-center justify-between mt-2 flex-shrink-0">
              <div className="flex items-center gap-1">
                {}

                {}
                <input type="file" id="upload-media" className="hidden" accept="image/*,video/*" onChange={handleFileUpload} />
                <label htmlFor="upload-media" className="cursor-pointer">
                  <Button variant="ghost" size="icon" className="w-8 h-8 text-[#b5bac1] hover:text-[#dbdee1] hover:bg-[#4e5058]" asChild>
                    <div><Paperclip className="w-5 h-5" /></div>
                  </Button>
                </label>

                {}
                <input type="file" id="upload-file" className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.txt,.csv" onChange={handleFileUpload} />
                <label htmlFor="upload-file" className="cursor-pointer">
                  <Button variant="ghost" size="icon" className="w-8 h-8 text-[#b5bac1] hover:text-[#dbdee1] hover:bg-[#4e5058]" asChild>
                    <div><FileText className="w-5 h-5" /></div>
                  </Button>
                </label>

                {}
                <div className="relative">
                  <Button
                    variant="ghost" size="icon"
                    className="w-8 h-8 text-[#b5bac1] hover:text-[#dbdee1] hover:bg-[#4e5058]"
                    onClick={() => setShowEmojiPicker(prev => !prev)}
                  >
                    <Smile className="w-5 h-5" />
                  </Button>
                  {showEmojiPicker && (
                    <div className="absolute bottom-10 left-0 z-50 shadow-2xl">
                      <EmojiPicker
                        theme={Theme.DARK}
                        onEmojiClick={(emojiData: EmojiClickData) => {
                          setMessage(prev => prev + emojiData.emoji);
                          setShowEmojiPicker(false);
                        }}
                        height={350}
                        width={300}
                        lazyLoadEmojis
                      />
                    </div>
                  )}
                </div>
                
                {message.length > 1500 && (
                  <div className={`text-[10px] font-bold self-end mb-1 mr-2 ${message.length > 2000 ? 'text-[#f23f43]' : 'text-[#b5bac1]'}`}>
                    {message.length}/2000
                  </div>
                )}
              </div>

            <Button
              onClick={handleSendMessage}
              disabled={!message.trim() || isSending || message.length > 2000}
              size="icon"
              className="w-8 h-8 bg-[#5865f2] hover:bg-[#4752c4] text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Send className="w-4 h-4 ml-[-2px]" />
            </Button>
            </div>
          )}
        </div>
      </div>

      <MediaViewerModal
         isOpen={viewerIndex !== null}
         onClose={() => setViewerIndex(null)}
         items={mediaMessages}
         currentIndex={viewerIndex || 0}
         onNavigate={setViewerIndex}
      />
    </div>
  );
}
