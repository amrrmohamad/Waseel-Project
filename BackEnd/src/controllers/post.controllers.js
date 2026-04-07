import { postModel } from '../../db/models/post.model.js';
import { userModel } from '../../db/models/user.model.js';
import { commentModel } from '../../db/models/comment.model.js';

// =======================  add post=====================
export const addPost = async (req, res) => {
    try {
        req.body.createdBy = req.user.id;

        // Handle content parsing
        if (typeof req.body.content === 'string') {
            try {
                req.body.content = JSON.parse(req.body.content);
            } catch {
                req.body.content = { text: req.body.content };
            }
        } else if (!req.body.content || !req.body.content.text) {
            req.body.content = { text: req.body.text || '' };
        }

        // Handle file upload if present
        if (req.file) {
            req.body.content.media = {
                url: req.file.path, // Multer provides the file path
                mediaType: req.file.mimetype.startsWith('image') ? 'image' : 'video'
            };
        }

        console.log('Creating post with data:', req.body);
        console.log('File info:', req.file);

        const added = await postModel.create(req.body);
        res.status(201).json({ message: "Post added", data: added });
    } catch (error) {
        console.error('Error adding post:', error);
        res.status(500).json({ message: "Error adding post", error });
    }
};

// ======================= get all post=====================
export const getPost = async (req, res) => {
    try {
        const userId = req.user.id;

        const user = await userModel.findById(userId)
            .populate('followings')
            .populate('followers')
            .populate("Uname", "Uname email")

        // Get all user IDs that should be able to see "Friends" posts
        const friendUserIds = [
            userId, // Include the user themselves for their own Friends posts
            ...user.followings.map(u => u._id), // Users this user follows
            ...user.followers.map(u => u._id)   // Users that follow this user
        ];

        const posts = await postModel.find({
            $or: [
                { privacy: "Public" },
                { privacy: "Friends", createdBy: { $in: friendUserIds } },
                { privacy: "OnlyMe", createdBy: userId }
            ]
        }).populate("createdBy", "Uname profileImage")
            .populate("comments.author", "Uname profileImage")
            .sort({ createdAt: -1 }); // Sort by newest first

        // Add isLikedByCurrentUser flag to each post
        const postsWithLikeStatus = posts.map(post => {
            const postObj = post.toObject();
            // Filter out null/undefined values and convert to strings for comparison
            const validLikes = post.likes ? post.likes.filter(like => like != null) : [];
            postObj.isLikedByCurrentUser = validLikes.some(like => like.toString() === userId.toString());
            postObj.likes = validLikes; // Clean up the likes array
            return postObj;
        });

        res.status(200).json({ message: "Posts fetched", data: postsWithLikeStatus });
    } catch (error) {
        res.status(500).json({ message: "Error fetching posts", error: error.message });
    }
};

// ======================= get psot by id =====================
export const getPostById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const post = await postModel.findById(id)
            .populate("createdBy", "Uname profileImage")
            .populate("comments.author", "Uname profileImage");

        if (!post) return res.status(404).json({ message: "Post not found" });

        if (post.privacy === "OnlyMe" && post.createdBy._id.toString() !== userId) {
            return res.status(403).json({ message: "Not allowed to view this post" });
        }
        if (post.privacy === "Friends") {
            const creator = await userModel.findById(post.createdBy._id);
            const isFriend = creator.followers.includes(userId) || creator.followings.includes(userId);
            if (!isFriend && post.createdBy._id.toString() !== userId) {
                return res.status(403).json({ message: "Not allowed to view this post" });
            }
        }

        res.status(200).json({ message: "Post found", data: post });
    } catch (error) {
        res.status(500).json({ message: "Error fetching post", error });
    }
};

// =======================  udpate posts =====================
export const updatePost = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const post = await postModel.findById(id);
        if (!post) return res.status(404).json({ message: "Post not found" });

        if (post.createdBy.toString() !== userId) {
            return res.status(403).json({ message: "Not allowed to update this post" });
        }

        const updated = await postModel.findByIdAndUpdate(id, { ...req.body }, { new: true });
        res.status(200).json({ message: "Post updated", data: updated });
    } catch (error) {
        res.status(500).json({ message: "Error updating post", error });
    }
};

// ====================== Delete Posts =====================
export const deletePost = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const post = await postModel.findById(id);
        if (!post) return res.status(404).json({ message: "Post not found" });

        if (post.createdBy.toString() !== userId) {
            return res.status(403).json({ message: "Not allowed to delete this post" });
        }

        await postModel.findByIdAndDelete(id);
        res.status(200).json({ message: "Post deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting post", error });
    }
};

// ====================== like Posts =====================
export const likePost = async (req, res) => {
    try {
        const post = await postModel.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        // If already liked, return
        if (post.likes.includes(req.user.id)) {
            return res.status(400).json({ message: "You already liked this post" });
        }

        post.likes.push(req.user.id);
        post.likesCount += 1;
        await post.save();

        res.json({ message: "Post liked", likes: post.likes.length });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ====================== unlike Posts =====================
export const unlikePost = async (req, res) => {
    try {
        const post = await postModel.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        // Check if user hasn't liked the post
        if (!post.likes.includes(req.user.id)) {
            return res.status(400).json({ message: "you didnt like this post" });
        }

        post.likes = post.likes.filter(
            (userId) => userId.toString() !== req.user.id.toString()
        );
        post.likesCount -= 1;

        await post.save();

        res.json({ message: "Post unliked", likes: post.likes.length });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ====================== share Posts =====================
export const sharePost = async (req, res) => {
    try {
        const post = await postModel.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        if (post.share.includes(req.user.id)) {
            return res.status(400).json({ message: "You already shared this post" });
        }

        post.share.push(req.user.id);
        post.shareCount += 1;
        await post.save();

        res.json({ message: "Post shared", share: post.share.length });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ====================== Cleanup null likes (utility endpoint) =====================
export const cleanupNullLikes = async (req, res) => {
    try {
        console.log('Starting cleanup of null likes...');

        // Find all posts with null likes
        const posts = await postModel.find({});
        let cleanedCount = 0;

        for (const post of posts) {
            if (post.likes && post.likes.some(like => like == null)) {
                // Remove null/undefined values
                const originalLength = post.likes.length;
                post.likes = post.likes.filter(like => like != null);

                // Update likes count to match cleaned array
                post.likesCount = post.likes.length;

                await post.save();
                cleanedCount++;

                console.log(`Cleaned post ${post._id}: ${originalLength} -> ${post.likes.length} likes`);
            }
        }

        console.log(`Cleanup complete: ${cleanedCount} posts cleaned`);
        res.json({
            message: `Cleanup successful: ${cleanedCount} posts cleaned`,
            totalPosts: posts.length,
            cleanedPosts: cleanedCount
        });
    } catch (error) {
        console.error('Error during cleanup:', error);
        res.status(500).json({ message: "Error cleaning up likes", error: error.message });
    }
};

// Fix comment counts for all posts
export const fixCommentCounts = async (req, res) => {
    try {
        console.log('Starting comment count fix...');

        const posts = await postModel.find({});
        let fixedCount = 0;

        for (const post of posts) {
            // Count actual comments for this post
            const actualCommentCount = await commentModel.countDocuments({ post: post._id });

            // Update if different
            if (post.commentsCount !== actualCommentCount) {
                await postModel.findByIdAndUpdate(post._id, {
                    commentsCount: actualCommentCount
                });
                console.log(`Fixed post ${post._id}: ${post.commentsCount} -> ${actualCommentCount}`);
                fixedCount++;
            }
        }

        console.log(`Fixed ${fixedCount} posts`);
        res.status(200).json({
            message: `Comment counts fixed successfully. Updated ${fixedCount} posts.`,
            fixedCount
        });
    } catch (error) {
        console.error('Error fixing comment counts:', error);
        res.status(500).json({ message: "Error fixing comment counts", error: error.message });
    }
};
