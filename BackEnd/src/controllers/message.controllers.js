import { messageModel, conversationModel } from "../../db/models/message.model.js";

// ========================= Conversation Controllers =========================

// Create a new conversation
export const createConversation = async (req, res) => {
    try {
        const { participants, isGroup, groupName, groupPhoto } = req.body;

        // Ensure user is included in participants
        if (!participants.includes(req.user.id)) participants.push(req.user.id);

        const conversation = await conversationModel.create({
            participants,
            isGroup: isGroup || false,
            groupName: groupName || "group",
            groupPhoto: groupPhoto || null,
            admin: req.user.id
        });

        res.status(201).json({ message: "Conversation created", data: conversation });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all conversations of user
export const getUserConversations = async (req, res) => {
    try {
        const conversations = await conversationModel.find({ participants: req.user.id })
            .populate("participants", "Uname profileImage")
            .populate("lastMessage");

        res.status(200).json({ message: "Conversations fetched", data: conversations });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ========================= Message controllers =========================

// Send message
export const sendMessage = async (req, res) => {
    try {
        const { conversationId } = req.params;
        const { text, media } = req.body;

        // sure conversation exists
        const conversation = await conversationModel.findById(conversationId);
        if (!conversation) return res.status(404).json({ message: "Conversation not found" });

        // sure sender is participant
        if (!conversation.participants.includes(req.user.id)) {
            return res.status(403).json({ message: "Not allowed to send message in this conversation" });
        }

        const message = await messageModel.create({
            conversation: conversationId,
            sender,
            content: { text, media }
        });

        // Update last message in conversation
        conversation.lastMessage = message._id;
        await conversation.save();

        res.status(201).json({ message: "Message sent", data: message });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all messages in a conversation
export const getMessages = async (req, res) => {
    try {
        const { conversationId } = req.params;

        const conversation = await conversationModel.findById(conversationId);
        if (!conversation) return res.status(404).json({ message: "Conversation not found" });
        if (!conversation.participants.includes(req.user.id)) return res.status(403).json({ message: "Not allowed" });

        const messages = await messageModel.find({ conversation: conversationId })
            .populate("sender", "Uname profileImage")
            .populate("readBy.reader", "Uname");

        res.status(200).json({ message: "Messages fetched", data: messages });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mark message as read
export const markAsRead = async (req, res) => {
    try {
        const { messageId } = req.params;

        const message = await messageModel.findById(messageId);
        if (!message) return res.status(404).json({ message: "Message not found" });

        const alreadyRead = message.readBy.some(r => r.reader.toString() === req.user.id);
        if (!alreadyRead) {
            message.readBy.push({ reader: req.user.id });
            await message.save();
        }

        res.status(200).json({ message: "Message marked as read", data: message });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
