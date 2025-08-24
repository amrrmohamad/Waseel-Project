import { postModel } from '../../db/models/post.model.js';
import { userModel } from '../../db/models/user.model.js';

// =======================  add post=====================
export const addPost = async (req, res) => {
    try {
        req.body.createdBy = req.user.id;
        const added = await postModel.create(req.body);
        res.status(201).json({ message: "Post added", data: added });
    } catch (error) {
        res.status(500).json({ message: "Error adding post", error });
    }
};

// ======================= get all post=====================
export const getPost = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await userModel.findById(userId)
            .populate('followings')
            .populate("Uname", "Uname email")

        const posts = await postModel.find({
            $or: [
                { privacy: "Public" },
                { privacy: "Friends", createdBy: { $in: user.followings } },
                { privacy: "OnlyMe", createdBy: userId }
            ]
        }).populate("createdBy", "Uname profileImage")
            .populate("comments.author", "Uname profileImage");

        res.status(200).json({ message: "Posts fetched", data: posts });
    } catch (error) {
        res.status(500).json({ message: "Error fetching posts", error });
    }
};

// ======================= get psot by id =====================
export const getPostById = async (req, res) => {
    try {
        const { id } = req.params;
        const post = await postModel.findById(id)
            .populate("createdBy", "Uname profileImage")
            .populate("comments.author", "Uname profileImage");

        if (!post) return res.status(404).json({ message: "Post not found" });

        const userId = req.user.id;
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
        if (post.likes.includes(req.user._id)) {
            return res.status(400).json({ message: "You already liked this post" });
        }

        post.likes.push(req.user._id);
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

        post.likes = post.likes.filter(
            (userId) => userId.toString() !== req.user._id.toString()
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

        if (post.share.includes(req.user._id)) {
            return res.status(400).json({ message: "You already shared this post" });
        }

        post.share.push(req.user._id);
        post.shareCount += 1;
        await post.save();

        res.json({ message: "Post shared", share: post.share.length });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
