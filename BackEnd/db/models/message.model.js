import mongoose from "mongoose";

// ================================ Message Schema ==================================
const messageSchema = new mongoose.Schema({
    conversation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'conversationModel', // updated ref
        required: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'userModel', // updated ref
        required: true
    },
    content: {
        text: {
            type: String,
            maxlength: 2000
        },
        media: [{
            url: String,
            mediaType: {
                type: String,
                enum: ['image', 'video', 'audio', 'file']
            }
        }]
    },
    readBy: [{
        reader: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'userModel'
        },
        readAt: {
            type: Date,
            default: Date.now
        }
    }],
    isEdited: {
        type: Boolean,
        default: false
    },
    editedAt: Date
}, {
    timestamps: true
});

// ================================ Conversation Schema ==================================
const conversationSchema = new mongoose.Schema({
    participants: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'userModel' // updated ref
    }],
    isGroup: {
        type: Boolean,
        default: false
    },
    groupName: String,
    groupPhoto: String,
    lastMessage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'messageModel'
    },
    admin: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'userModel'
    }
}, {
    timestamps: true
});

// ================================ Models ==================================
export const messageModel = mongoose.model('messageModel', messageSchema);
export const conversationModel = mongoose.model('conversationModel', conversationSchema);
