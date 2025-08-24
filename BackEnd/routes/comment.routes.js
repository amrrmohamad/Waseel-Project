import { Router } from "express";
import { verifyToken } from "../src/middleware/verifytoken.js";
import { isCommentOwner } from "../src/middleware/isOwner.js";
import {
    createComment,
    updateComment,
    deleteComment,
    getCommentsByPost,
    toggleLikeComment,
    replyToComment
} from "../src/controllers/comment.controllers.js";

export const commentRouter = Router();

// create a comment on a post
commentRouter.post("/:postId", verifyToken, createComment);

// get all comments for a post
commentRouter.get("/:postId", getCommentsByPost);

// update comment ( owner)
commentRouter.put("/:id", verifyToken, isCommentOwner, updateComment);

// delete comment ( owner)
commentRouter.delete("/:id", verifyToken, isCommentOwner, deleteComment);

// like-unlike comment
commentRouter.patch("/:id/like", verifyToken, toggleLikeComment);

// reply to a comment
commentRouter.post("/:id/reply", verifyToken, replyToComment);
