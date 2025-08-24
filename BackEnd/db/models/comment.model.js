import mongoose from "mongoose";

//=============================== comment schema ==================================

const commentSchema = new mongoose.Schema({
    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'postModel',
        required: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'userModel',
        required: true
    },
    content: {
        text: {
            type: String,
            required: true,
            maxlength: 1000
        },
        media: {
            url: String,
            mediaType: {
                type: String,
                enum: ['image', 'video']
            }
        }
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'userModel'
    }],
    likesCount: {
        type: Number,
        default: 0
    },
    replies: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'commentModel'
    }],
    parentComment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'commentModel'
    },
    isEdited: {
        type: Boolean,
        default: false
    },
    editedAt: Date
}, {
    timestamps: true
});

export const commentModel = mongoose.model('commentModel', commentSchema);