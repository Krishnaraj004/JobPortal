const express = require('express');
const router = express.Router();
const { sendMessage, getConversations, getMessages, deleteConversation } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.post('/', protect, sendMessage);
router.get('/conversations', protect, getConversations);
router.get('/:userId', protect, getMessages);
router.delete('/:userId', protect, deleteConversation);

module.exports = router;
