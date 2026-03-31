const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
exports.sendMessage = async (req, res) => {
    try {
        const { receiverId, content, jobId } = req.body;
        const senderId = req.user._id;

        if (!receiverId || !content) {
            return res.status(400).json({ message: 'Receiver and content are required' });
        }

        const message = await Message.create({
            sender: senderId,
            receiver: receiverId,
            content,
            job: jobId
        });

        const populatedMessage = await Message.findById(message._id)
            .populate('sender', 'name role companyName')
            .populate('receiver', 'name role companyName');

        res.status(201).json(populatedMessage);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all conversations for the current user
// @route   GET /api/messages/conversations
// @access  Private
exports.getConversations = async (req, res) => {
    try {
        const userId = req.user._id;

        // Find all unique users the current user has chatted with
        const messages = await Message.find({
            $or: [{ sender: userId }, { receiver: userId }]
        })
            .sort({ createdAt: -1 })
            .populate('sender', 'name role companyName')
            .populate('receiver', 'name role companyName');

        const conversationsMap = new Map();

        messages.forEach(msg => {
            const otherUser = msg.sender._id.toString() === userId.toString() ? msg.receiver : msg.sender;
            const otherUserId = otherUser._id.toString();

            if (!conversationsMap.has(otherUserId)) {
                conversationsMap.set(otherUserId, {
                    user: otherUser,
                    lastMessage: msg.content,
                    timestamp: msg.createdAt,
                    unread: !msg.read && msg.receiver._id.toString() === userId.toString()
                });
            }
        });

        res.json(Array.from(conversationsMap.values()));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get message history with a specific user
// @route   GET /api/messages/:userId
// @access  Private
exports.getMessages = async (req, res) => {
    try {
        const myId = req.user._id;
        const otherId = req.params.userId;

        const messages = await Message.find({
            $or: [
                { sender: myId, receiver: otherId },
                { sender: otherId, receiver: myId }
            ]
        })
            .sort({ createdAt: 1 })
            .populate('sender', 'name role companyName')
            .populate('receiver', 'name role companyName');

        // Mark messages as read
        await Message.updateMany(
            { sender: otherId, receiver: myId, read: false },
            { $set: { read: true } }
        );

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete conversation with a specific user
// @route   DELETE /api/messages/:userId
// @access  Private
exports.deleteConversation = async (req, res) => {
    try {
        const myId = req.user._id;
        const otherId = req.params.userId;

        await Message.deleteMany({
            $or: [
                { sender: myId, receiver: otherId },
                { sender: otherId, receiver: myId }
            ]
        });

        res.json({ message: 'Conversation deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
