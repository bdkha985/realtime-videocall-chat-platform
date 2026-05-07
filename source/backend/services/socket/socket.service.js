const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const redisClient = require('../../config/redis');

const initializeSocket = (server) => {

  const io = new Server(server, {
    cors: {
      origin: ["http://localhost:5173", "http://localhost"],
      methods: ["GET", "POST"]
    }
  });

  const pubClient = redisClient.duplicate();
  const subClient = redisClient.duplicate();

  Promise.all([pubClient.connect(), subClient.connect()]).then(() => {
    io.adapter(createAdapter(pubClient, subClient));
    console.log('Đã nạp Redis Adapter cho Socket.IO');
  });

  const connectedUsers = new Map();

  io.on('connection', (socket) => {
    console.log('Một người dùng vừa kết nối Socket:', socket.id);

    socket.on('setup', (userData) => {

      if (userData && userData._id) {
        connectedUsers.set(userData._id, socket.id);
        socket.join(userData._id);

        socket.broadcast.emit('user_online', userData._id);

        socket.emit('online_users_list', Array.from(connectedUsers.keys()));
        console.log(`User Online setup xong: ${userData.username || userData._id}. Tổng số đang online: ${connectedUsers.size}`);
      }
    });

    socket.on('join_chat', (conversationId) => {
      socket.join(conversationId);
      console.log(`User đã tham gia phòng chat: ${conversationId}`);
    });

    socket.on('new_message', (newMessage) => {

      socket.in(newMessage.conversationId).emit('message_received', newMessage);
    });

    socket.on('member_added', ({ groupId, newMemberId, systemMessage }) => {

      io.to(newMemberId).emit('added_to_group', { groupId, systemMessage });

      if (systemMessage) {
        io.in(groupId).emit('message_received', systemMessage);
      }
    });

    socket.on('kick_member', ({ groupId, kickedUserId, systemMessage }) => {

      if (kickedUserId) io.to(kickedUserId).emit('kicked_from_group', { groupId });

      if (systemMessage) {
        io.in(groupId).emit('message_received', systemMessage);
      }
    });

    socket.on('group_name_updated', ({ groupId, systemMessage }) => {
      if (systemMessage) {
        io.in(groupId).emit('message_received', systemMessage);
      }
    });

    socket.on('group_avatar_updated', ({ groupId, avatar }) => {
      io.in(groupId).emit('group_avatar_changed', { groupId, avatar });
    });

    socket.on('typing', ({ conversationId, userId, username }) => {
      socket.in(conversationId).emit('typing', { conversationId, userId, username });
    });

    socket.on('new_group_created', (newGroup) => {
      if (newGroup && newGroup.participants) {
        newGroup.participants.forEach((user) => {

           if (user._id !== socket.id) {

               io.to(user._id).emit('group_added', newGroup);
           }
        });
      }
    });

    socket.on('stop_typing', ({ conversationId, username }) => {
      socket.in(conversationId).emit('stop_typing', { conversationId, username });
    });

    socket.on('mark_messages_read', ({ conversationId, userId, user }) => {

      socket.in(conversationId).emit('messages_read', { conversationId, userId, user });
    });

    socket.on('call_user', (data) => {

      const recipientSocketId = connectedUsers.get(data.userToCall);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('call_incoming', {
          signal: data.signalData,
          from: data.from,
          name: data.name,
          avatar: data.avatar,
          withVideo: data.withVideo ?? true
        });
      }
    });

    socket.on('answer_call', (data) => {

      const callerSocketId = connectedUsers.get(data.to);
      if (callerSocketId) {
        io.to(callerSocketId).emit('call_accepted', data.signal);
      }
    });

    socket.on('ice_candidate', (data) => {

        const opponentSocketId = connectedUsers.get(data.to);
        if (opponentSocketId) {
            io.to(opponentSocketId).emit('ice_candidate', data.candidate);
        }
    });

    socket.on('renegotiate_offer', (data) => {

      const partnerSocketId = connectedUsers.get(data.to);
      if (partnerSocketId) {
        io.to(partnerSocketId).emit('renegotiate_offer', data.offer);
      }
    });

    socket.on('renegotiate_answer', (data) => {

      const callerSocketId = connectedUsers.get(data.to);
      if (callerSocketId) {
        io.to(callerSocketId).emit('renegotiate_answer', data.answer);
      }
    });

    socket.on('end_call', (data) => {

      const opponentSocketId = connectedUsers.get(data.to);
      if (opponentSocketId) {
        io.to(opponentSocketId).emit('call_ended');
      }
    });

    socket.on('send_friend_request', (data) => {
        const opponentSocketId = connectedUsers.get(data.to);
        if (opponentSocketId) {
            io.to(opponentSocketId).emit('friend_request_received', { from: data.from });
        }
    });

    socket.on('accept_friend_request', (data) => {
        const opponentSocketId = connectedUsers.get(data.to);
        if (opponentSocketId) {
            io.to(opponentSocketId).emit('friend_request_accepted', { from: data.from });
        }
    });

    socket.on('disconnect', () => {
      console.log('Người dùng đã ngắt kết nối:', socket.id);

      let disconnectedUserId = null;
      for (const [userId, sId] of connectedUsers.entries()) {
        if (sId === socket.id) {
          disconnectedUserId = userId;
          connectedUsers.delete(userId);
          break;
        }
      }

      if (disconnectedUserId) {

         socket.broadcast.emit('user_offline', disconnectedUserId);
      }
    });
  });

  return io;
};

module.exports = initializeSocket;
