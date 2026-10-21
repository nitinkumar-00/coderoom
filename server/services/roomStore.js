const Room = require('../models/Room');
const Message = require('../models/Message');
const { getIsConnected } = require('../config/db');

// In-memory fallback cache
const memoryRooms = new Map();
const memoryMessages = new Map();

const initialSnippets = {
  javascript: `// Welcome to CodeRoom!\n// Start coding together in real time.\n\nfunction greet(name) {\n  console.log("Hello, " + name + "!");\n}\n\ngreet("Developer");\n`,
  python: `# Welcome to CodeRoom!\n# Start coding together in real time.\n\ndef greet(name):\n    print(f"Hello, {name}!")\n\ngreet("Developer")\n`,
  java: `// Welcome to CodeRoom!\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Developer!");\n    }\n}\n`,
  cpp: `// Welcome to CodeRoom!\n\n#include <iostream>\n\nint main() {\n    std::cout << "Hello, Developer!" << std::endl;\n    return 0;\n}\n`
};

const createRoom = async ({ roomId, name, ownerId, ownerName, language = 'javascript' }) => {
  const code = initialSnippets[language.toLowerCase()] || initialSnippets.javascript;
  const initialMembers = [
    { userId: ownerId, name: ownerName, permission: 'OWNER' }
  ];

  const roomData = {
    roomId,
    name,
    owner: ownerId,
    language: language.toLowerCase(),
    code,
    members: initialMembers
  };

  memoryRooms.set(roomId, { ...roomData, updatedAt: new Date(), createdAt: new Date() });
  memoryMessages.set(roomId, []);

  if (getIsConnected()) {
    try {
      await Room.create(roomData);
    } catch (err) {
      console.error('Error saving room to MongoDB:', err.message);
    }
  }

  return memoryRooms.get(roomId);
};

const getRoom = async (roomId) => {
  if (memoryRooms.has(roomId)) {
    return memoryRooms.get(roomId);
  }

  if (getIsConnected()) {
    try {
      const room = await Room.findOne({ roomId }).lean();
      if (room) {
        memoryRooms.set(roomId, room);
        return room;
      }
    } catch (err) {
      console.error('Error fetching room from Mongo:', err.message);
    }
  }

  return null;
};

const updateRoomCode = async (roomId, code) => {
  let room = await getRoom(roomId);
  if (!room) return null;

  room.code = code;
  room.updatedAt = new Date();
  memoryRooms.set(roomId, room);

  if (getIsConnected()) {
    try {
      await Room.updateOne({ roomId }, { $set: { code, updatedAt: new Date() } });
    } catch (err) {
      console.error('Error updating Mongo code:', err.message);
    }
  }

  return room;
};

const updateRoomLanguage = async (roomId, language) => {
  let room = await getRoom(roomId);
  if (!room) return null;

  room.language = language;
  room.updatedAt = new Date();
  memoryRooms.set(roomId, room);

  if (getIsConnected()) {
    try {
      await Room.updateOne({ roomId }, { $set: { language, updatedAt: new Date() } });
    } catch (err) {
      console.error('Error updating Mongo language:', err.message);
    }
  }

  return room;
};

const addMember = async (roomId, { userId, name }) => {
  let room = await getRoom(roomId);
  if (!room) return null;

  const existingMember = room.members.find(m => m.userId === userId);
  if (!existingMember) {
    const permission = (room.owner === userId) ? 'OWNER' : 'EDIT';
    const newMember = {
      userId,
      name,
      permission
    };
    room.members.push(newMember);
    memoryRooms.set(roomId, room);

    if (getIsConnected()) {
      try {
        await Room.updateOne({ roomId }, { $set: { members: room.members } });
      } catch (err) {
        console.error('Error adding Mongo member:', err.message);
      }
    }
  }

  return room;
};

const updateMemberPermission = async (roomId, userId, permission) => {
  let room = await getRoom(roomId);
  if (!room) return null;

  const member = room.members.find(m => m.userId === userId);
  if (member) {
    // Prevent changing owner's permission to non-owner
    if (room.owner === userId && permission !== 'OWNER') {
      return null;
    }

    member.permission = permission;
    memoryRooms.set(roomId, room);

    if (getIsConnected()) {
      try {
        await Room.updateOne({ roomId }, { $set: { members: room.members } });
      } catch (err) {
        console.error('Error updating Mongo permission:', err.message);
      }
    }
  }

  return room;
};

const removeMember = async (roomId, userId) => {
  let room = await getRoom(roomId);
  if (!room) return null;

  room.members = room.members.filter(m => m.userId !== userId);
  memoryRooms.set(roomId, room);

  if (getIsConnected()) {
    try {
      await Room.updateOne({ roomId }, { $set: { members: room.members } });
    } catch (err) {
      console.error('Error removing Mongo member:', err.message);
    }
  }

  return room;
};

const saveMessage = async ({ roomId, senderId, senderName, message, isSystem = false }) => {
  const msgObj = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 4),
    roomId,
    senderId,
    senderName,
    message,
    isSystem,
    createdAt: new Date()
  };

  const msgs = memoryMessages.get(roomId) || [];
  msgs.push(msgObj);
  memoryMessages.set(roomId, msgs);

  if (getIsConnected()) {
    try {
      await Message.create({ roomId, senderId, senderName, message, isSystem });
    } catch (err) {
      console.error('Error saving Mongo message:', err.message);
    }
  }

  return msgObj;
};

const getMessages = async (roomId) => {
  if (memoryMessages.has(roomId)) {
    return memoryMessages.get(roomId);
  }

  if (getIsConnected()) {
    try {
      const msgs = await Message.find({ roomId }).sort({ createdAt: 1 }).lean();
      memoryMessages.set(roomId, msgs);
      return msgs;
    } catch (err) {
      console.error('Error getting Mongo messages:', err.message);
    }
  }

  return [];
};

module.exports = {
  createRoom,
  getRoom,
  updateRoomCode,
  updateRoomLanguage,
  addMember,
  updateMemberPermission,
  removeMember,
  saveMessage,
  getMessages,
  initialSnippets
};
