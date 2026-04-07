import mongoose, { Types } from "mongoose";

// =============================== story schema ==================================

const storySchema = new mongoose.Schema({
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'userModel',
        required: true
    },
    content: {
        media: {
            url: String,
            required: true,
            mediaType: {
                type: String,
                enum: ['image', 'video'],
                required: true
            }
        },
        caption: {
            type: String,
            maxlength: 200
        }
    },
    views: [{
        viewer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'userModel'
        },
        viewedAt: {
            type: Date,
            default: Date.now
        }
    }],
    viewsCount: {
        type: Number,
        default: 0
    },
    expiresAt: {
        type: Date,
        default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    },
    privacy: {
        type: String,
        enum: ['Public', 'Friends'],
        default: 'Public'
    },
    comments: [{
        content: String,
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'userModel'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    commentsCount: {
        type: Number,
        default: 0
    },
}, {
    timestamps: true
});


export const storyModel = mongoose.model('storyModel', storySchema);