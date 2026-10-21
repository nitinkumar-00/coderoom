const roomStore = require('../services/roomStore');
const { generateRoomId } = require('../utils/generateRoomId');

const createRoom = async (req, res) => {
  try {
    const { name, language, userName, userId: bodyUserId } = req.body;
    if (!name || !userName) {
      return res.status(400).json({ error: 'Room name and creator name are required' });
    }

    const roomId = generateRoomId();
    const userId = bodyUserId || ('usr_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5));

    const room = await roomStore.createRoom({
      roomId,
      name,
      ownerId: userId,
      ownerName: userName,
      language: language || 'javascript'
    });

    return res.status(201).json({
      success: true,
      roomId: room.roomId,
      userId,
      userName,
      room
    });
  } catch (error) {
    console.error('Error in createRoom:', error);
    return res.status(500).json({ error: 'Failed to create room' });
  }
};

const getRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const room = await roomStore.getRoom(roomId);

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    return res.json({ success: true, room });
  } catch (error) {
    console.error('Error in getRoom:', error);
    return res.status(500).json({ error: 'Failed to fetch room' });
  }
};

const joinRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { userName, userId: existingUserId } = req.body;

    if (!userName) {
      return res.status(400).json({ error: 'User name is required to join' });
    }

    const room = await roomStore.getRoom(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const userId = existingUserId || ('usr_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5));
    const updatedRoom = await roomStore.addMember(roomId, { userId, name: userName });

    return res.json({
      success: true,
      roomId,
      userId,
      userName,
      room: updatedRoom
    });
  } catch (error) {
    console.error('Error in joinRoom:', error);
    return res.status(500).json({ error: 'Failed to join room' });
  }
};

const updateMemberPermission = async (req, res) => {
  try {
    const { roomId, userId } = req.params;
    const { permission, requesterId } = req.body;

    if (!['OWNER', 'EDIT', 'VIEW'].includes(permission)) {
      return res.status(400).json({ error: 'Invalid permission value' });
    }

    const room = await roomStore.getRoom(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    if (room.owner !== requesterId) {
      return res.status(403).json({ error: 'Only room owner can update permissions' });
    }

    const updatedRoom = await roomStore.updateMemberPermission(roomId, userId, permission);
    if (!updatedRoom) {
      return res.status(400).json({ error: 'Failed to update permission' });
    }

    return res.json({ success: true, room: updatedRoom });
  } catch (error) {
    console.error('Error in updateMemberPermission:', error);
    return res.status(500).json({ error: 'Failed to update permission' });
  }
};

const removeMember = async (req, res) => {
  try {
    const { roomId, userId } = req.params;
    const { requesterId } = req.body;

    const room = await roomStore.getRoom(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    if (room.owner !== requesterId) {
      return res.status(403).json({ error: 'Only room owner can remove members' });
    }

    if (userId === room.owner) {
      return res.status(400).json({ error: 'Cannot remove room owner' });
    }

    const updatedRoom = await roomStore.removeMember(roomId, userId);
    return res.json({ success: true, room: updatedRoom });
  } catch (error) {
    console.error('Error in removeMember:', error);
    return res.status(500).json({ error: 'Failed to remove member' });
  }
};

const saveRoomState = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { code, language, requesterId } = req.body;

    const room = await roomStore.getRoom(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const member = room.members.find(m => m.userId === requesterId);
    if (!member || (member.permission !== 'OWNER' && member.permission !== 'EDIT')) {
      return res.status(403).json({ error: 'Permission denied: View-only users cannot save code' });
    }

    if (code !== undefined) {
      await roomStore.updateRoomCode(roomId, code);
    }
    if (language !== undefined) {
      await roomStore.updateRoomLanguage(roomId, language);
    }

    const updatedRoom = await roomStore.getRoom(roomId);
    return res.json({ success: true, message: 'Code saved successfully', room: updatedRoom });
  } catch (error) {
    console.error('Error in saveRoomState:', error);
    return res.status(500).json({ error: 'Failed to save room state' });
  }
};

const getMessages = async (req, res) => {
  try {
    const { roomId } = req.params;
    const messages = await roomStore.getMessages(roomId);
    return res.json({ success: true, messages });
  } catch (error) {
    console.error('Error in getMessages:', error);
    return res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

const executeCode = async (req, res) => {
  try {
    const { code, language } = req.body;
    const { runCode } = require('../utils/codeRunner');
    const result = await runCode(code, language);
    return res.json({ success: true, result });
  } catch (error) {
    console.error('Error in executeCode:', error);
    return res.status(500).json({
      error: 'Code execution failed',
      result: { stdout: '', stderr: error.message, executionTime: '0ms', error: true }
    });
  }
};

module.exports = {
  createRoom,
  getRoom,
  joinRoom,
  updateMemberPermission,
  removeMember,
  saveRoomState,
  getMessages,
  executeCode
};
