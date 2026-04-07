import mongoose from "mongoose";

// ========================= notification schema =============================

const notificationSchema = mongoose.Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'userModel',
        required: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'userModel'
    },
    type: {
        type: String,
        enum: [
            'like', 'comment', 'share', 'follow',
            'mention', 'message', 'request'
        ],
        required: true
    },
    relatedPost: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'postModel'
    },
    relatedComment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'commentModel'
    },
    isRead: {
        type: Boolean,
        default: false
    },
    readAt: Date
}, {
    timestamps: true
})

export const notificationModel = mongoose.model('notificationModel', notificationSchema);