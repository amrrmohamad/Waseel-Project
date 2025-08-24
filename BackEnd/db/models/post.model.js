import mongoose from "mongoose";

//=============================== post schema ==================================

const postSchema = mongoose.Schema({
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'userModel',
    },
    content: {
        text: {
            type: String,
            maxlength: 2000
        },
        media: {
            url: String,
            mediaType: {
                type: String,
                enum: ['image', 'video']
            }
        }
    },
    privacy: {
        type: String,
        enum: ['Public', 'Friends', 'OnlyMe'],
        default: 'Public'
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'userModel'
    }],
    likesCount: {
        type: Number,
        default: 0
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
        },
        text: String
    }],
    commentsCount: {
        type: Number,
        default: 0
    },
    share: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'userModel'
    }],
    shareCount: {
        type: Number,
        default: 0
    },
    sharedFrom: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "postModel"
    },
    mentions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'userModel'
    }]
}, {
    timestamps: true
})

export const postModel = mongoose.model('postModel', postSchema);