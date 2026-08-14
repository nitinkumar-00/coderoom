const roomStore = require('../services/roomStore');

// In-memory socket session registry: socket.id -> { roomId, userId, name }
const socketUserMap = new Map();

function setupSocketIO(io) {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Helper to get active room members with online status
    const broadcastRoomUsers = async (roomId) => {
      const room = await roomStore.getRoom(roomId);
      if (!room) return;

      // Find all sockets currently in this socket.io room
      const roomSockets = io.sockets.adapter.rooms.get(roomId) || new Set();
      const onlineUserIds = new Set();
      
      for (const socketId of roomSockets) {
        const user = socketUserMap.get(socketId);
        if (user && user.roomId === roomId) {
          onlineUserIds.add(user.userId);
        }
      }

      const membersWithStatus = room.members.map(member => ({
        ...member,
        isOnline: onlineUserIds.has(member.userId)
      }));

      io.to(roomId).emit('users-update', {
        members: membersWithStatus,
        owner: room.owner
      });
    };

    // 1. JOIN ROOM
    socket.on('join-room', async ({ roomId, userId, name }) => {
      try {
        if (!roomId || !userId || !name) return;

        let room = await roomStore.getRoom(roomId);
        if (!room) {
          socket.emit('error-event', { message: 'Room does not exist' });
          return;
        }

        // Add user to room members if not present
        room = await roomStore.addMember(roomId, { userId, name });
        
        socket.join(roomId);
        socketUserMap.set(socket.id, { roomId, userId, name });

        // Get user's permission
        const userMember = room.members.find(m => m.userId === userId);
        const permission = userMember ? userMember.permission : 'EDIT';

        // Send current room state to joining socket
        socket.emit('room-state', {
          roomId: room.roomId,
          name: room.name,
          owner: room.owner,
          language: room.language,
          code: room.code,
          permission,
          members: room.members
        });

        // Save system message
        const sysMsg = await roomStore.saveMessage({
          roomId,
          senderId: 'system',
          senderName: 'System',
          message: `${name} joined the room.`,
          isSystem: true
        });

        // Broadcast to existing room users
        socket.to(roomId).emit('user-joined', { userId, name });
        io.to(roomId).emit('receive-message', sysMsg);

        // Update online users list for everyone in room
        await broadcastRoomUsers(roomId);

      } catch (err) {
        console.error('Error in socket join-room:', err);
        socket.emit('error-event', { message: 'Failed to join socket room' });
      }
    });

    // 2. REAL-TIME CODE EDIT
    socket.on('code-change', async ({ roomId, code }) => {
      try {
        const userInfo = socketUserMap.get(socket.id);
        if (!userInfo || userInfo.roomId !== roomId) return;

        const room = await roomStore.getRoom(roomId);
        if (!room) return;

        const member = room.members.find(m => m.userId === userInfo.userId);
        if (!member || member.permission === 'VIEW') {
          socket.emit('permission-error', { message: 'View-only members cannot edit code.' });
          return;
        }

        // Update code store
        await roomStore.updateRoomCode(roomId, code);

        // Broadcast to all other users in room (sender already has local Monaco changes)
        socket.to(roomId).emit('code-update', { code, updatedBy: userInfo.name });
      } catch (err) {
        console.error('Error in socket code-change:', err);
      }
    });

    // 3. CLEAR CODE
    socket.on('code-clear', async ({ roomId }) => {
      try {
        const userInfo = socketUserMap.get(socket.id);
        if (!userInfo || userInfo.roomId !== roomId) return;

        const room = await roomStore.getRoom(roomId);
        if (!room) return;

        const member = room.members.find(m => m.userId === userInfo.userId);
        if (!member || member.permission === 'VIEW') {
          socket.emit('permission-error', { message: 'View-only members cannot clear code.' });
          return;
        }

        await roomStore.updateRoomCode(roomId, '');
        io.to(roomId).emit('code-clear');
        
        const sysMsg = await roomStore.saveMessage({
          roomId,
          senderId: 'system',
          senderName: 'System',
          message: `${userInfo.name} cleared the code editor.`,
          isSystem: true
        });
        io.to(roomId).emit('receive-message', sysMsg);
      } catch (err) {
        console.error('Error in socket code-clear:', err);
      }
    });

    // 4. LANGUAGE CHANGE
    socket.on('language-change', async ({ roomId, language }) => {
      try {
        const userInfo = socketUserMap.get(socket.id);
        if (!userInfo || userInfo.roomId !== roomId) return;

        const room = await roomStore.getRoom(roomId);
        if (!room) return;

        const member = room.members.find(m => m.userId === userInfo.userId);
        if (!member || member.permission === 'VIEW') {
          socket.emit('permission-error', { message: 'View-only members cannot change language.' });
          return;
        }

        await roomStore.updateRoomLanguage(roomId, language);
        io.to(roomId).emit('language-update', { language });

        const sysMsg = await roomStore.saveMessage({
          roomId,
          senderId: 'system',
          senderName: 'System',
          message: `${userInfo.name} changed language to ${language.toUpperCase()}.`,
          isSystem: true
        });
        io.to(roomId).emit('receive-message', sysMsg);
      } catch (err) {
        console.error('Error in socket language-change:', err);
      }
    });

    // 5. PERMISSION CHANGE (Owner only)
    socket.on('permission-change', async ({ roomId, targetUserId, newPermission }) => {
      try {
        const userInfo = socketUserMap.get(socket.id);
        if (!userInfo || userInfo.roomId !== roomId) return;

        const room = await roomStore.getRoom(roomId);
        if (!room) return;

        if (room.owner !== userInfo.userId) {
          socket.emit('permission-error', { message: 'Only room owner can change permissions.' });
          return;
        }

        const updatedRoom = await roomStore.updateMemberPermission(roomId, targetUserId, newPermission);
        if (!updatedRoom) return;

        const targetMember = updatedRoom.members.find(m => m.userId === targetUserId);

        io.to(roomId).emit('permission-updated', {
          targetUserId,
          newPermission,
          members: updatedRoom.members
        });

        if (targetMember) {
          const sysMsg = await roomStore.saveMessage({
            roomId,
            senderId: 'system',
            senderName: 'System',
            message: `${targetMember.name}'s permission was changed to ${newPermission}.`,
            isSystem: true
          });
          io.to(roomId).emit('receive-message', sysMsg);
        }

        await broadcastRoomUsers(roomId);
      } catch (err) {
        console.error('Error in socket permission-change:', err);
      }
    });

    // 6. REMOVE MEMBER (Owner only)
    socket.on('remove-member', async ({ roomId, targetUserId }) => {
      try {
        const userInfo = socketUserMap.get(socket.id);
        if (!userInfo || userInfo.roomId !== roomId) return;

        const room = await roomStore.getRoom(roomId);
        if (!room || room.owner !== userInfo.userId) {
          socket.emit('permission-error', { message: 'Only room owner can remove members.' });
          return;
        }

        const targetMember = room.members.find(m => m.userId === targetUserId);
        const updatedRoom = await roomStore.removeMember(roomId, targetUserId);

        // Find target sockets and emit member-removed
        for (const [sId, uData] of socketUserMap.entries()) {
          if (uData.roomId === roomId && uData.userId === targetUserId) {
            const targetSocket = io.sockets.sockets.get(sId);
            if (targetSocket) {
              targetSocket.emit('member-removed', { message: 'You have been removed from this room by the owner.' });
              targetSocket.leave(roomId);
            }
            socketUserMap.delete(sId);
          }
        }

        if (targetMember) {
          const sysMsg = await roomStore.saveMessage({
            roomId,
            senderId: 'system',
            senderName: 'System',
            message: `${targetMember.name} was removed from the room by the owner.`,
            isSystem: true
          });
          io.to(roomId).emit('receive-message', sysMsg);
        }

        await broadcastRoomUsers(roomId);
      } catch (err) {
        console.error('Error in socket remove-member:', err);
      }
    });

    // 7. REAL-TIME CHAT
    socket.on('send-message', async ({ roomId, message }) => {
      try {
        const userInfo = socketUserMap.get(socket.id);
        if (!userInfo || userInfo.roomId !== roomId || !message.trim()) return;

        const msgObj = await roomStore.saveMessage({
          roomId,
          senderId: userInfo.userId,
          senderName: userInfo.name,
          message: message.trim(),
          isSystem: false
        });

        io.to(roomId).emit('receive-message', msgObj);
      } catch (err) {
        console.error('Error in socket send-message:', err);
      }
    });

    // 8. RUN CODE
    socket.on('run-code', async ({ roomId, code, language }) => {
      try {
        const userInfo = socketUserMap.get(socket.id);
        if (!userInfo || userInfo.roomId !== roomId) return;

        const { runCode } = require('../utils/codeRunner');
        
        // Broadcast running state
        io.to(roomId).emit('code-running', { ranBy: userInfo.name });

        const result = await runCode(code, language);

        io.to(roomId).emit('code-executed', {
          ranBy: userInfo.name,
          result
        });
      } catch (err) {
        console.error('Error in socket run-code:', err);
        io.to(roomId).emit('code-executed', {
          ranBy: 'System',
          result: { stdout: '', stderr: 'Execution error: ' + err.message, executionTime: '0ms', error: true }
        });
      }
    });

    // 8. LEAVE ROOM / DISCONNECT
    const handleUserLeave = async () => {
      const userInfo = socketUserMap.get(socket.id);
      if (!userInfo) return;

      const { roomId, userId, name } = userInfo;
      socketUserMap.delete(socket.id);
      socket.leave(roomId);

      let room = await roomStore.getRoom(roomId);
      if (!room) return;

      // Check if user has other active sockets in room
      let stillConnectedInRoom = false;
      for (const [sId, uData] of socketUserMap.entries()) {
        if (uData.roomId === roomId && uData.userId === userId) {
          stillConnectedInRoom = true;
          break;
        }
      }

      if (!stillConnectedInRoom) {
        // If owner left, transfer ownership to next available member if any
        if (room.owner === userId) {
          const remainingMembers = room.members.filter(m => m.userId !== userId);
          if (remainingMembers.length > 0) {
            const newOwner = remainingMembers[0];
            room.owner = newOwner.userId;
            await roomStore.updateMemberPermission(roomId, newOwner.userId, 'OWNER');

            const transferMsg = await roomStore.saveMessage({
              roomId,
              senderId: 'system',
              senderName: 'System',
              message: `${name} (Owner) left. Ownership transferred to ${newOwner.name}.`,
              isSystem: true
            });
            io.to(roomId).emit('receive-message', transferMsg);
          }
        } else {
          const sysMsg = await roomStore.saveMessage({
            roomId,
            senderId: 'system',
            senderName: 'System',
            message: `${name} left the room.`,
            isSystem: true
          });
          io.to(roomId).emit('receive-message', sysMsg);
        }

        socket.to(roomId).emit('user-left', { userId, name });
        await broadcastRoomUsers(roomId);
      }
    };

    socket.on('leave-room', handleUserLeave);
    socket.on('disconnect', handleUserLeave);
  });
}

module.exports = { setupSocketIO };
