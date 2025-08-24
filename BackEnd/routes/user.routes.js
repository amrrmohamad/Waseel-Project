import {
    getUser,
    registerUser,
    updateUser,
    deleteUser,
    updatePassword,
    logInUser,
    getUserById,
    followUser,
    unfollowUser,
    getFollowers,
    getFollowings
} from '../src/controllers/user.controllers.js';

import { verifyToken } from "../src/middleware/verifytoken.js";
import { isUserOwner } from "../src/middleware/isOwner.js";
import { Router } from 'express';

export const userRoutes = Router();

// Public routes
userRoutes.post('/register', registerUser);
userRoutes.post('/login', logInUser);

// Protected routes
userRoutes.get('/', verifyToken, getUser);

// Get specific user
userRoutes.get('/:id', verifyToken, isUserOwner, getUserById);

// Update user info
userRoutes.patch('/:id', verifyToken, isUserOwner, updateUser);

// Update password
userRoutes.patch('/password/:id', verifyToken, isUserOwner, updatePassword);

// Delete user
userRoutes.delete('/:id', verifyToken, isUserOwner, deleteUser);

// Follow a user
userRoutes.post("/:id/follow", verifyToken, followUser);

// Unfollow a user
userRoutes.post("/:id/unfollow", verifyToken, unfollowUser);

// Get followers of a user
userRoutes.get("/:id/followers", verifyToken, getFollowers);

// Get followings of a user
userRoutes.get("/:id/followings", verifyToken, getFollowings);