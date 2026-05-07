import { useState, useEffect } from 'react';
import { userService } from '../services/user.service';
import { messageService } from '../services/message.service';
import { useSocket } from '../hooks/useSocket';
import Swal from 'sweetalert2';
import { ServerSidebar } from './components/ServerSidebar';
import { ConversationList } from './components/ConversationList';
import { ChatArea } from './components/ChatArea';
import { VideoCallOverlay } from './components/VideoCallOverlay';
import { IncomingCallModal } from './components/IncomingCallModal';
import { AddFriendModal } from './components/AddFriendModal';
import { Toaster, toast } from 'sonner';
import { UserProfileModal } from './components/UserProfileModal';
import { MyProfileModal } from './components/MyProfileModal';
import { authService } from '../services/auth.service';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const storedUser = localStorage.getItem("currentUser");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  if (!currentUser) {
      return <div className="bg-[#313338] size-full flex items-center justify-center text-white">Loading...</div>;
  }

  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [privateChats, setPrivateChats] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [incomingCall, setIncomingCall] = useState<any>(null);
  const [callData, setCallData] = useState<{
    isCaller: boolean;
    conversationId: string;
    partnerId: string;
    partnerName: string;
    partnerAvatar: string;
    signal?: any;
    withVideo?: boolean;
  } | null>(null);

  const [isAddFriendModalOpen, setIsAddFriendModalOpen] = useState(false);
  const [addFriendTab, setAddFriendTab] = useState<'add-friend' | 'friend-requests' | 'create-group'>('add-friend');

  const [profileUserId, setProfileUserId] = useState<string | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isMyProfileOpen, setIsMyProfileOpen] = useState(false);

  const handleOpenProfile = (userId: string) => {
    setProfileUserId(userId);
    setIsProfileModalOpen(true);
  };

const handleLogout = async () => {
  if (socket) {
    socket.disconnect();
  }
  await authService.logout(); 
};

  const handleUpdateCurrentUser = (updatedUser: any) => {
    setCurrentUser(updatedUser);
  };

  const socket = useSocket(currentUser);

  const activeChatId = selectedConversation || activeGroupId;

useEffect(() => {
  const fetchData = async () => {
    if (!currentUser) return;
    try {
      const [userRes, groupRes, privateRes, reqRes] = await Promise.all([
        userService.getUserById(currentUser._id),
        userService.getGroups(),
        userService.getPrivateChats(),
        userService.getFriendRequests()
      ]);

      if (userRes.success) {
        setCurrentUser(userRes.user);
        localStorage.setItem('currentUser', JSON.stringify(userRes.user));
      }

      if (groupRes.success) {
        setGroups(groupRes.groups);
        if (socket) {
          groupRes.groups.forEach((group: any) => {
            socket.emit('join_chat', group._id);
          });
        }
      }

      if (privateRes.success) {
        setPrivateChats(privateRes.conversations); 
        if (socket) {
          privateRes.conversations.forEach((chat: any) => {
            if (chat._id) socket.emit('join_chat', chat._id);
          });
        }
      }

      if (reqRes.success) {
        setPendingRequestsCount(reqRes.requests.length);
      }

    } catch (error) {
      console.error("Lỗi tải dữ liệu toàn cục:", error);
    }
  };

  fetchData();
}, [socket, currentUser?._id]);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!activeChatId) return;
      try {
        const response = await messageService.getMessages(activeChatId);
        if (response.success) {
          setMessages(response.messages);
        }
      } catch (error) {
        console.error("Lỗi khi tải tin nhắn:", error);
      }
    };
    fetchMessages();
  }, [activeChatId]);

  useEffect(() => {
    if (socket && activeChatId) {
      socket.emit('join_chat', activeChatId);
      console.log("Đã tham gia phòng chat ID:", activeChatId);
    }
  }, [socket, activeChatId]); 

  useEffect(() => {
    if (!socket || !currentUser) return;

    const handleReceiveMessage = (newMessage: any) => {

      if (newMessage.messageType !== 'system' &&
         (newMessage.sender === currentUser._id || newMessage.sender?._id === currentUser._id)) return;

      let displayMessage = newMessage.content;
      if (newMessage.messageType === 'image') displayMessage = "Đã gửi một ảnh";
      if (newMessage.messageType === 'video') displayMessage = "Đã gửi một video";

      setPrivateChats((prevChats) => {
        return prevChats.map((chat) => {
          if (chat._id === newMessage.conversationId) {
            return {
              ...chat,
              lastMessage: displayMessage,
              unreadCount: selectedConversation !== chat._id ? (chat.unreadCount || 0) + 1 : 0
            };
          }
          return chat;
        });
      });

      setGroups((prevGroups) => {
        return prevGroups.map((group) => {
          if (group._id === newMessage.conversationId) {
            return {
              ...group,
              lastMessage: displayMessage,
              unreadCount: activeGroupId !== group._id ? (group.unreadCount || 0) + 1 : 0
            };
          }
          return group;
        });
      });

      if (newMessage.conversationId === activeChatId) {
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    socket.on('message_received', handleReceiveMessage);

    socket.emit('setup', currentUser);

    socket.on('online_users_list', (usersList: string[]) => {
      setOnlineUsers(usersList);
    });

    socket.on('user_online', (userId: string) => {
      setOnlineUsers(prev => {
        if (!prev.includes(userId)) return [...prev, userId];
        return prev;
      });
    });

    socket.on('user_offline', (userId: string) => {
      setOnlineUsers(prev => prev.filter(id => id !== userId));
    });

    socket.on('call_incoming', (data: any) => {
      setIncomingCall({
        partnerId: data.from,
        partnerName: data.name,
        partnerAvatar: data.avatar,
        signal: data.signal,
        withVideo: data.withVideo
      });
    });

    socket.on('call_ended', () => {

      setIncomingCall(null);

    });

    socket.on('friend_request_received', (data: any) => {
        setPendingRequestsCount(prev => prev + 1);
        toast.info("Ai đó vừa gửi cho bạn một lời mời kết bạn!", {
            icon: "👋",
            duration: 4000
        });
    });

    socket.on('friend_request_accepted', (data: any) => {
        toast.success("Có người vừa chấp nhận lời mời kết bạn của bạn!", {
            icon: "🎉",
            duration: 3000
        });
        setTimeout(() => window.location.reload(), 1500);
    });

    socket.on('group_added', (newGroup: any) => {
        setGroups(prev => {

            if (prev.find(g => g._id === newGroup._id)) return prev;
            return [newGroup, ...prev];
        });
        socket.emit('join_chat', newGroup._id);
        toast.success(`Bạn đã được thêm vào nhóm: ${newGroup.name}`, { duration: 3000 });
    });

    socket.on('kicked_from_group', ({ groupId }: { groupId: string }) => {
        setGroups(prev => prev.filter(g => g._id !== groupId));
        setActiveGroupId(prev => prev === groupId ? null : prev);
    });

    socket.on('added_to_group', ({ groupId, systemMessage }: { groupId: string; systemMessage: any }) => {
      socket.emit('join_chat', groupId);

      userService.getGroups().then((res: any) => {
          if (res.success) {
              setGroups(res.groups);
          }
      });

      if (systemMessage && groupId === activeChatId) {
          setMessages(prev => [...prev, systemMessage]);
      }
  });

    socket.on('group_avatar_changed', ({ groupId, avatar }: { groupId: string; avatar: string }) => {
        setGroups(prev => prev.map(g => g._id === groupId ? { ...g, avatar } : g));
    });

    return () => {
      socket.off('message_received', handleReceiveMessage);
      socket.off('online_users_list');
      socket.off('user_online');
      socket.off('user_offline');
      socket.off('call_incoming');
      socket.off('call_ended');
      socket.off('friend_request_received');
      socket.off('friend_request_accepted');
      socket.off('group_added');
      socket.off('kicked_from_group');
      socket.off('added_to_group');
      socket.off('group_avatar_changed');
    };
  }, [socket, activeChatId, selectedConversation, activeGroupId, currentUser?._id]);

  const handleSelectPrivateChat = (id: string | null) => {
    setSelectedConversation(id);
    setActiveGroupId(null);
    if (id) {
      setPrivateChats(prev => prev.map(chat => chat._id === id ? { ...chat, unreadCount: 0 } : chat));
    }
  };

  const handleStartCall = (partnerInfo: any, withVideo = true) => {
  if (partnerInfo && partnerInfo.type === 'dm') {
    setCallData({
      isCaller: true,
      conversationId: partnerInfo._id,
      partnerId: partnerInfo.friendId,
      partnerName: partnerInfo.name,
      partnerAvatar: partnerInfo.avatar,
      withVideo
    });
    setIsVideoCallActive(true);
  } else {
    
  Swal.fire({
          icon: 'info',
          title: 'Không hỗ trợ',
          text: 'Hiện tại chỉ hỗ trợ gọi 1-1 cho bạn bè.',
          confirmButtonText: 'OK',
          target: document.body,
          customClass: {
            container: 'my-super-swal'
          },
        didOpen: () => {
          const swalContainer = document.querySelector('.my-super-swal') as HTMLElement | null;
          
          if (swalContainer) {
            swalContainer.style.pointerEvents = 'auto';
          }
      }
      });
  }
};

  const handleAcceptCall = () => {
    setCallData({
      isCaller: false,
      conversationId: '',
      partnerId: incomingCall.partnerId,
      partnerName: incomingCall.partnerName,
      partnerAvatar: incomingCall.partnerAvatar,
      signal: incomingCall.signal,
      withVideo: incomingCall.withVideo ?? true
    });
    setIsVideoCallActive(true);
    setIncomingCall(null);
  };

  const handleDeclineCall = () => {
    socket?.emit('end_call', { to: incomingCall.partnerId });
    setIncomingCall(null);
  };

  const handleSelectGroup = (id: string | null) => {
    setActiveGroupId(id);
    setSelectedConversation(null);
    if (id) {
      setGroups(prev => prev.map(group => group._id === id ? { ...group, unreadCount: 0 } : group));
    }
  };

  let currentConversation: any = null;

  if (selectedConversation) {
    const c = privateChats.find(x => x._id === selectedConversation);
    if (c) {
      currentConversation = {
        _id: c._id,
        friendId: c.friendId,
        name: c.friendName,
        avatar: c.friendAvatar,
        type: 'dm',
        relationship: c.relationship,
        isOnline: onlineUsers.includes(c.friendId)
      };
    }
  } else if (activeGroupId) {
    const g = groups.find(x => x._id === activeGroupId);
    if (g) {
      currentConversation = {
        _id: g._id,
        name: g.name || g.groupName,
        avatar: g.avatar || g.groupAvatar || '',
        type: 'group'
      };
    }
  }

  return (
    <div className="size-full flex bg-[#313338]">
      <Toaster theme="dark" position="top-center" />
      <ServerSidebar
        groups={groups}
        activeGroupId={activeGroupId}
        onSelectGroup={handleSelectGroup}
        onCreateGroup={() => {
           setAddFriendTab('add-friend');
           setIsAddFriendModalOpen(true);
        }}
        onOpenMyProfile={() => setIsMyProfileOpen(true)}
      />

      <ConversationList
        conversations={privateChats}
        selectedConversation={selectedConversation}
        onSelectConversation={handleSelectPrivateChat}
        onlineUsers={onlineUsers}
        onOpenProfile={handleOpenProfile}
        pendingRequestsCount={pendingRequestsCount}
        onOpenFriendRequests={() => {
            setAddFriendTab('friend-requests');
            setIsAddFriendModalOpen(true);
        }}
      />

      <ChatArea
        conversation={currentConversation}
        messages={messages}
        setMessages={setMessages}
        setPrivateChats={setPrivateChats}
        socket={socket}
        onStartVideoCall={() => handleStartCall(currentConversation, true)}
        onStartVoiceCall={() => handleStartCall(currentConversation, false)}
        onOpenProfile={handleOpenProfile}
        onRemoveChat={(chatId: string) => {
           setPrivateChats(prev => prev.filter(c => c._id !== chatId));
           if (selectedConversation === chatId) {
             setSelectedConversation(null);
             setMessages([]);
           }
        }}
        onUpdateUser={handleUpdateCurrentUser}
      />

      {callData && (
        <VideoCallOverlay
          isOpen={isVideoCallActive}
          onClose={() => {
            setIsVideoCallActive(false);
            setCallData(null);
          }}
          currentUser={currentUser}
          callData={callData}
          socket={socket}
          onCallLogged={(msg) => {
            if (selectedConversation === callData.conversationId || activeGroupId === callData.conversationId) {
              setMessages(prev => [...prev, msg]);
            }
          }}
        />
      )}

      {}
      <IncomingCallModal
        isOpen={!!incomingCall}
        callerName={incomingCall?.partnerName || 'Unknown'}
        callerAvatar={incomingCall?.partnerAvatar || ''}
        onAccept={handleAcceptCall}
        onDecline={handleDeclineCall}
      />

      <AddFriendModal
        isOpen={isAddFriendModalOpen}
        onClose={() => setIsAddFriendModalOpen(false)}
        onSuccess={() => window.location.reload()}
        socket={socket}
        defaultTab={addFriendTab}
        onUpdateRequestsCount={(count: number) => setPendingRequestsCount(count)}
      />

      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        userId={profileUserId}
        isOnline={profileUserId ? onlineUsers.includes(profileUserId) : false}
      />

      <MyProfileModal
        isOpen={isMyProfileOpen}
        onClose={() => setIsMyProfileOpen(false)}
        currentUser={currentUser}
        onLogout={handleLogout}
        onUpdateUser={handleUpdateCurrentUser}
      />
    </div>
  );
}
