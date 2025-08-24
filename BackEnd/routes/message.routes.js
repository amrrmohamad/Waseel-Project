import { Router } from "express";
import { verifyToken } from "../src/middleware/verifytoken.js";
import {
    createConversation,
    getUserConversations,
    sendMessage,
    getMessages,
    markAsRead
} from "../src/controllers/message.controllers.js";

export const messageRouter = Router();

// Conversations
messageRouter.post("/", verifyToken, createConversation);
messageRouter.get("/", verifyToken, getUserConversations);

// Messages
messageRouter.post("/:id", verifyToken, sendMessage);
messageRouter.get("/:id", verifyToken, getMessages);
messageRouter.patch("/:id", verifyToken, markAsRead);
