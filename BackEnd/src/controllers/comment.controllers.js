// controllers/comment.controllers.js
import { commentModel } from "../../db/models/comment.model.js";
import { postModel } from "../../db/models/post.model.js";
import { userModel } from "../../db/models/user.model.js";

// Create a comment
export const createComment = async (req, res) => {
    try {
        const { postId } = req.params;
        const { text, media, parentComment } = req.body;

        // Ensure the post exists
        const post = await postModel.findById(postId);
        if (!post) return res.status(404).json({ message: "Post not found" });

        // Create comment directly
        const comment = await commentModel.create({
            post: postId,
            author: req.user.id,
            content: { text, media },
            parentComment: parentComment || null
        });

        // If it's a reply, push into parent replies
        if (parentComment) {
            await commentModel.findByIdAndUpdate(parentComment, {
                $push: { replies: comment._id }
            });
        }

        // Update the post's comment count
        await postModel.findByIdAndUpdate(postId, {
            $inc: { commentsCount: 1 }
        });

        res.status(201).json(comment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get comments for a post
export const getCommentsByPost = async (req, res) => {
    try {
        const { postId } = req.params;

        const comments = await commentModel.find({ post: postId })
            .populate("author", "Uname email profileImage")
            .populate({
                path: "replies",
                populate: {
                    path: "author",
                    select: "Uname email profileImage"
                }
            })
            .exec();

        res.status(200).json(comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update a comment
export const updateComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { text, media } = req.body;

        const comment = await commentModel.findById(id);
        if (!comment) return res.status(404).json({ message: "Comment not found" });

        // Ensure author is the owner
        if (comment.author.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized" });
        }

        const updatedComment = await commentModel.findByIdAndUpdate(
            id,
            {
                $set: {
                    "content.text": text || comment.content.text,
                    "content.media": media || comment.content.media,
                    isEdited: true,
                    editedAt: new Date()
                }
            },
            { new: true }
        );

        res.status(200).json(updatedComment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete a comment
export const deleteComment = async (req, res) => {
    try {
        const { id } = req.params;

        const comment = await commentModel.findById(id);
        if (!comment) return res.status(404).json({ message: "Comment not found" });

        if (comment.author.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized" });
        }

        // Store the post ID before deleting the comment
        const postId = comment.post;

        await commentModel.findByIdAndDelete(id);

        // Update the post's comment count (decrement by 1)
        await postModel.findByIdAndUpdate(postId, {
            $inc: { commentsCount: -1 }
        });

        res.status(200).json({ message: "Comment deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Like or unlike a comment
export const toggleLikeComment = async (req, res) => {
    try {
        const { id } = req.params;

        const comment = await commentModel.findById(id);
        if (!comment) return res.status(404).json({ message: "Comment not found" });

        const isLiked = comment.likes.includes(req.user.id);

        if (isLiked) {
            await commentModel.findByIdAndUpdate(id, {
                $pull: { likes: req.user.id },
                $inc: { likesCount: -1 }
            });
            res.status(200).json({ message: "Comment unliked" });
        } else {
            await commentModel.findByIdAndUpdate(id, {
                $addToSet: { likes: req.user.id },
                $inc: { likesCount: 1 }
            });
            res.status(200).json({ message: "Comment liked" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Reply to a comment
export const replyToComment = async (req, res) => {
    try {
        const { id } = req.params; // parent comment ID
        const { text } = req.body;

        const parentComment = await commentModel.findById(id);
        if (!parentComment) {
            return res.status(404).json({ message: "Parent comment not found" });
        }

        // create reply comment
        const reply = await commentModel.create({
            text,
            author: req.user.id, // from verifyToken
            post: parentComment.post,
            parent: parentComment._id
        });

        res.status(201).json({ message: "Reply added successfully", reply });
    } catch (err) {
        res.status(500).json({ message: "Error replying to comment", error: err.message });
    }
};
