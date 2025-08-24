import { Router } from "express";
import { verifyToken } from "../src/middleware/verifytoken.js";
import { isPostOwner } from "../src/middleware/isOwner.js";

import {
    addPost, getPost, deletePost, updatePost, getPostById
    , likePost, unlikePost, sharePost
} from "../src/controllers/post.controllers.js";

export const postRoutes = Router();

// add post
postRoutes.post("/", verifyToken, addPost);

// get all posts
postRoutes.get("/", verifyToken, getPost);

// get posts by id
postRoutes.get("/:id", verifyToken, isPostOwner, getPostById);

// delete post
postRoutes.delete("/:id", verifyToken, isPostOwner, deletePost);

// update post
postRoutes.put("/:id", verifyToken, isPostOwner, updatePost);

// like
postRoutes.put("/:id/like", verifyToken, likePost);

// Unlike
postRoutes.put("/:id/unlike", verifyToken, unlikePost);

// Share
postRoutes.put("/:id/share", verifyToken, sharePost);