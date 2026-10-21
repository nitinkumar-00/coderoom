const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getIsConnected } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'coderoom_jwt_secret_key_2026';

// In-memory fallback user map: email -> user object
const memoryUsers = new Map();

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '30d' });
};

const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (e) {
    return null;
  }
};

const signupUser = async ({ name, email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  // Check if user exists
  if (memoryUsers.has(normalizedEmail)) {
    throw new Error('User with this email already exists.');
  }

  if (getIsConnected()) {
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new Error('User with this email already exists.');
    }
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const userId = 'usr_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);

  const userData = {
    _id: userId,
    userId,
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    createdAt: new Date()
  };

  memoryUsers.set(normalizedEmail, userData);

  if (getIsConnected()) {
    try {
      const newUser = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword
      });
      userData._id = newUser._id.toString();
      userData.userId = newUser._id.toString();
    } catch (err) {
      console.error('Mongo User create error:', err.message);
    }
  }

  const token = generateToken(userData.userId);

  return {
    token,
    user: {
      id: userData.userId,
      userId: userData.userId,
      name: userData.name,
      email: userData.email
    }
  };
};

const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  let user = memoryUsers.get(normalizedEmail);

  if (!user && getIsConnected()) {
    try {
      const mongoUser = await User.findOne({ email: normalizedEmail }).lean();
      if (mongoUser) {
        user = {
          ...mongoUser,
          id: mongoUser._id.toString(),
          userId: mongoUser._id.toString()
        };
        memoryUsers.set(normalizedEmail, user);
      }
    } catch (err) {
      console.error('Mongo User find error:', err.message);
    }
  }

  if (!user) {
    throw new Error('Invalid email or password.');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid email or password.');
  }

  const token = generateToken(user.userId || user.id);

  return {
    token,
    user: {
      id: user.userId || user.id,
      userId: user.userId || user.id,
      name: user.name,
      email: user.email
    }
  };
};

const getUserById = async (userId) => {
  for (const user of memoryUsers.values()) {
    if (user.userId === userId || user.id === userId || user._id === userId) {
      return {
        id: user.userId || user.id,
        userId: user.userId || user.id,
        name: user.name,
        email: user.email
      };
    }
  }

  if (getIsConnected()) {
    try {
      const mongoUser = await User.findById(userId).lean();
      if (mongoUser) {
        return {
          id: mongoUser._id.toString(),
          userId: mongoUser._id.toString(),
          name: mongoUser.name,
          email: mongoUser.email
        };
      }
    } catch (err) {}
  }

  return null;
};

module.exports = {
  signupUser,
  loginUser,
  getUserById,
  verifyToken
};
