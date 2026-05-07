import { X, Search, UserPlus, Users, Loader2, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { toast } from 'sonner';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { useState, useEffect } from 'react';
import { userService } from "../../services/user.service";

interface User {
  _id: string;
  username: string;
  email: string;
  avatar: string;
  status: 'online' | 'offline' | 'busy';
  relationship?: 'none' | 'friend' | 'sent' | 'received';
}

interface AddFriendModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  socket?: any;
  defaultTab?: 'add-friend' | 'friend-requests' | 'create-group';
  onUpdateRequestsCount?: (count: number) => void;
}

export function AddFriendModal({ isOpen, onClose, onSuccess, socket, defaultTab = 'add-friend', onUpdateRequestsCount }: AddFriendModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [friends, setFriends] = useState<User[]>([]);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [addedUsers, setAddedUsers] = useState<string[]>([]);

  const [friendRequests, setFriendRequests] = useState<User[]>([]);

  const storedUser = localStorage.getItem('currentUser');
  const currentUser = storedUser ? JSON.parse(storedUser) : null;

  useEffect(() => {
  if (isOpen && currentUser) {
    const fetchData = async () => {
      try {
        const [friendsRes, requestsRes] = await Promise.all([
           userService.getFriends(),
           userService.getFriendRequests()
        ]);

        if (friendsRes.success) setFriends(friendsRes.friends);
        
        if (requestsRes.success) {
           setFriendRequests(requestsRes.requests);
           if (onUpdateRequestsCount) onUpdateRequestsCount(requestsRes.requests.length);
        }
      } catch (error) {
        console.error("Lỗi lấy dữ liệu bạn bè/lời mời:", error);
      }
    };

    fetchData();

    setSearchQuery('');
    setSearchResults([]);
    setSelectedFriends([]);
    setGroupName('');
    setAddedUsers([]);
  }
}, [isOpen, currentUser?._id, onUpdateRequestsCount]);

  useEffect(() => {
    const searchUsers = async () => {
      if (!searchQuery.trim() || !currentUser?._id) {
        setSearchResults([]);
        return;
      }
      try {
        const res = await userService.searchUsers(searchQuery);
        if (res.success) setSearchResults(res.users);
      } catch (error) {
        console.error("Lỗi tìm kiếm:", error);
      }
    };

    const delayDebounceFn = setTimeout(() => {
      searchUsers();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, currentUser?._id]);

  const handleSendRequest = async (targetId: string) => {
    try {
      const res = await userService.sendFriendRequest(targetId);
      
      if (res.success) {
        setSearchResults(prev => prev.map(u => u._id === targetId ? { ...u, relationship: 'sent' } : u));
        
        socket?.emit('send_friend_request', { to: targetId, from: currentUser._id });
        
        toast.success("Đã gửi lời mời kết bạn!");
      }
    } catch (error) {
      console.error("Lỗi gửi lời mời:", error);
      toast.error("Không thể gửi lời mời lúc này.");
    }
  };

  const handleAcceptRequest = async (senderId: string) => {
    try {
      const res = await userService.acceptFriendRequest(senderId);
      
      if (res.success) {
        const newReqs = friendRequests.filter(req => req._id !== senderId);
        setFriendRequests(newReqs);
        
        if (onUpdateRequestsCount) onUpdateRequestsCount(newReqs.length);
        
        socket?.emit('accept_friend_request', { to: senderId, from: currentUser._id });
        
        if (onSuccess) onSuccess();
        toast.success("Các bạn đã trở thành bạn bè!");
      }
    } catch (error) {
      console.error("Lỗi chấp nhận lời mời:", error);
    }
  };

  const handleRejectRequest = async (senderId: string) => {
    try {
      const res = await userService.rejectFriendRequest(senderId);
      
      if (res.success) {
        const newReqs = friendRequests.filter(req => req._id !== senderId);
        setFriendRequests(newReqs);
        
        if (onUpdateRequestsCount) onUpdateRequestsCount(newReqs.length);
        toast.info("Đã xóa lời mời kết bạn.");
      }
    } catch (error) {
      console.error("Lỗi từ chối lời mời:", error);
    }
  };

  const toggleFriendSelection = (userId: string) => {
    setSelectedFriends(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedFriends.length < 1) return;
    
    setIsLoading(true);
    try {
      const res = await userService.createGroup(groupName, selectedFriends);

      if (res.success) {
        if (socket) {
          socket.emit('new_group_created', res.group);
        }
        
        if (onSuccess) onSuccess();
        
        onClose();
      }
    } catch (error: any) {
      console.error('Lỗi tạo nhóm:', error);
    } finally {
      setIsLoading(false);
    }
};

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#2b2d31] border-none text-[#dbdee1] max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-[#f2f3f5]">
            Add Friends & Create Groups
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue={defaultTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-[#1e1f22]">
            <TabsTrigger value="add-friend" className="data-[state=active]:bg-[#5865f2] data-[state=active]:text-white">
              <Search className="w-4 h-4 mr-2" /> Tìm Bạn
            </TabsTrigger>
            <TabsTrigger value="friend-requests" className="data-[state=active]:bg-[#5865f2] data-[state=active]:text-white relative">
              <UserPlus className="w-4 h-4 mr-2" /> Lời Mời
              {friendRequests.length > 0 && (
                <span className="absolute top-1 right-2 bg-[#f23f43] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {friendRequests.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="create-group" className="data-[state=active]:bg-[#5865f2] data-[state=active]:text-white">
              <Users className="w-4 h-4 mr-2" /> Tạo Nhóm
            </TabsTrigger>
          </TabsList>

          <TabsContent value="add-friend" className="space-y-4 mt-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#87898c]" />
              <Input
                placeholder="Tìm kiếm bằng tên..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-[#1e1f22] border-none text-[#dbdee1] placeholder:text-[#87898c]"
              />
            </div>

            <ScrollArea className="h-[300px]">
              <div className="space-y-2">
                {searchResults.length === 0 && searchQuery.length > 0 && (
                  <div className="text-center text-[#87898c] mt-4">Không tìm thấy người dùng nào.</div>
                )}

                {searchResults.map(user => {
                  return (
                    <div key={user._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-[#35373c] transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Avatar className="w-10 h-10">
                            <AvatarImage src={user.avatar} />
                            <AvatarFallback className="bg-[#5865f2] text-white text-sm">
                              {user.username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        </div>
                        <div>
                          <div className="font-medium text-[#f2f3f5]">{user.username}</div>
                          <div className="text-xs text-[#87898c]">{user.email}</div>
                        </div>
                      </div>

                      {user.relationship === 'friend' ? (
                          <Button size="sm" disabled className="bg-transparent text-[#3ba55d] border border-[#3ba55d]">
                             <Check className="w-4 h-4 mr-1" /> Bạn bè
                          </Button>
                      ) : user.relationship === 'sent' ? (
                          <Button size="sm" disabled className="bg-[#4e5058] text-[#dbdee1]">
                             Đã yêu cầu
                          </Button>
                      ) : user.relationship === 'received' ? (
                          <Button size="sm" onClick={() => handleAcceptRequest(user._id)} className="bg-[#5865f2] hover:bg-[#4752c4] text-white">
                             Chấp nhận
                          </Button>
                      ) : (
                          <Button size="sm" onClick={() => handleSendRequest(user._id)} className="bg-[#3ba55d] hover:bg-[#2d7d46] text-white">
                            <UserPlus className="w-4 h-4 mr-1" /> Thêm bạn
                          </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="friend-requests" className="space-y-4 mt-4">
            <ScrollArea className="h-[340px]">
              <div className="space-y-2">
                {friendRequests.length === 0 && (
                  <div className="text-center text-[#87898c] mt-10">Không có lời mời kết bạn nào.</div>
                )}

                {friendRequests.map(user => (
                  <div key={user._id} className="flex flex-col gap-3 p-3 rounded-lg bg-[#35373c]">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="bg-[#5865f2] text-white text-sm">
                          {user.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-[#f2f3f5]">{user.username}</div>
                        <div className="text-xs text-[#87898c]">Muốn kết bạn với bạn</div>
                      </div>
                    </div>
                    <div className="flex gap-2 w-full">
                      <Button onClick={() => handleAcceptRequest(user._id)} className="flex-1 bg-[#5865f2] hover:bg-[#4752c4] text-white h-8 text-sm">
                        Chấp nhận
                      </Button>
                      <Button onClick={() => handleRejectRequest(user._id)} variant="ghost" className="flex-1 bg-transparent hover:bg-[#4e5058] text-[#dbdee1] h-8 text-sm">
                        Bỏ qua
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="create-group" className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium text-[#b5bac1] mb-2 block">Tên Nhóm</label>
              <Input
                placeholder="Nhập tên nhóm..."
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="bg-[#1e1f22] border-none text-[#dbdee1] placeholder:text-[#87898c]"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-[#b5bac1] mb-2 block">
                Chọn thành viên ({selectedFriends.length})
              </label>

              {selectedFriends.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {selectedFriends.map(friendId => {
                    const friend = friends.find(f => f._id === friendId);
                    return friend ? (
                      <Badge key={friend._id} className="bg-[#5865f2] text-white px-3 py-1 flex items-center gap-1 font-normal">
                        {friend.username}
                        <button onClick={() => toggleFriendSelection(friend._id)} className="ml-1 hover:bg-white/20 rounded-full p-0.5">
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ) : null;
                  })}
                </div>
              )}

              <ScrollArea className="h-[200px] border border-[#3f4248] rounded-lg bg-[#2b2d31]">
                <div className="p-2 space-y-1">
                  {friends.length === 0 && (
                    <div className="text-center text-[#87898c] text-sm mt-4">Bạn chưa có người bạn nào.</div>
                  )}
                  {friends.map(friend => (
                    <button
                      key={friend._id}
                      onClick={() => toggleFriendSelection(friend._id)}
                      className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors ${
                        selectedFriends.includes(friend._id) ? 'bg-[#5865f2]/20 hover:bg-[#5865f2]/30' : 'hover:bg-[#35373c]'
                      }`}
                    >
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={friend.avatar} />
                        <AvatarFallback className="bg-[#5865f2] text-white text-xs">
                          {friend.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 text-left">
                        <div className="text-sm font-medium text-[#f2f3f5]">{friend.username}</div>
                      </div>
                      {selectedFriends.includes(friend._id) && (
                        <div className="w-5 h-5 bg-[#5865f2] rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </div>

            <Button
              onClick={handleCreateGroup}
              disabled={!groupName.trim() || selectedFriends.length < 1 || isLoading}
              className="w-full bg-[#5865f2] hover:bg-[#4752c4] text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Tạo nhóm mới"}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
