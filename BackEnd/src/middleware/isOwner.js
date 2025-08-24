import { postModel } from "../../db/models/post.model.js";
import { commentModel } from "../../db/models/comment.model.js";
import { messageModel } from "../../db/models/message.model.js";

export const isUserOwner = (req, res, next) => {

    // Check if the user matches the :id in URL
    if (req.user.id !== req.params.id) {
        return res.status(403).json({ error: "Not allowed you are not the user" });
    }

    next();
};


export const isPostOwner = async (req, res, next) => {
    try {
        const post = await postModel.findById(req.params.id);// post id
        if (!post) return res.status(404).json({ error: "Post not found" });

        if (post.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ error: "Not allowed you are not the user" });
        }

        next();
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
};


export const isCommentOwner = async (req, res, next) => {
    try {
        const { id } = req.params; // comment id
        const userId = req.user.id;

        const comment = await commentModel.findById(id);
        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }

        if (comment.author.toString() !== userId) {
            return res.status(403).json({ message: "Not allowed you are not the user" });
        }

        next();
    } catch (error) {
        res.status(500).json({ message: "Error checking comment ownership", error });
    }
};




export const isMessageOwner = async (req, res, next) => {
    try {
        const { id } = req.params; // message id
        const userId = req.user.id;

        const message = await messageModel.findById(id);
        if (!message) {
            return res.status(404).json({ message: "Message not found" });
        }

        if (message.sender.toString() !== userId) {
            return res.status(403).json({ message: "Not allowed you are not the user" });
        }

        next(); // allowed
    } catch (error) {
        res.status(500).json({ message: "Error checking message ownership", error });
    }
};
