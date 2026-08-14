const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  permission: { 
    type: String, 
    enum: ['OWNER', 'EDIT', 'VIEW'], 
    default: 'EDIT' 
  }
}, { _id: false });

const roomSchema = new mongoose.Schema({
  roomId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  owner: { type: String, required: true },
  language: { type: String, default: 'javascript' },
  code: { type: String, default: '' },
  members: [memberSchema]
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);
