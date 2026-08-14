const express = require('express');
const router = express.Router();
const roomController = require('../controllers/room.controller');

router.post('/', roomController.createRoom);
router.post('/run', roomController.executeCode);
router.get('/:roomId', roomController.getRoom);
router.put('/:roomId', roomController.saveRoomState);
router.post('/:roomId/join', roomController.joinRoom);
router.patch('/:roomId/members/:userId/permission', roomController.updateMemberPermission);
router.delete('/:roomId/members/:userId', roomController.removeMember);
router.get('/:roomId/messages', roomController.getMessages);

module.exports = router;
