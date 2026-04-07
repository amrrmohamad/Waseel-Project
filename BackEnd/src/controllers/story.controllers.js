import { storyModel } from '../../db/models/story.model.js'
import { userModel } from '../../db/models/user.model.js'
import { registerUser } from './user.controllers.js';

// get all story
export const getStory = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await userModel.find(userId)
            .populate('followings')
            .populate('followers')
            .populate("Uname", "Uname email")

        const friendUserIds = [
            userId,
            ...user.followers.map(u => u._id),
            ...user.followings.map(u => u._id)
        ];

        const stories = await storyModel.find({
            $or: [
                { privacy: "Public" },
                { privacy: "Friends", author: { $in: friendUserIds } }
            ]
        }).populate("author", "Uname profileImage")
            .populate("views.viewer", "Uname profileImage")
            .populate("comments.author", "Uname profileImage")
            .sort({ createdAt: -1 })

        res.status(200).json({ message: "story found successfully" });
    } catch (err) {
        res.status(500).json({ message: "can't find stories - server error", err });
    }
}

// get story by user id
export const getStoryById = async (req, res) => {
    try {
        const { id } = req.param;
        const userId = req.user.id;
        const story = await storyModel.findById(id)
            .populate("author", "Uname profileImage");

        if (!story) return res.status(404).json("can't find stories");

        if (story.privacy === 'Friends') {
            const creator = userModel.findById(story.author._id);
            const isFriend = creator.followers.includes(userId) || creator.followings.includes(userId);
            if (!isFriend && story.author._id.toString() !== userId) {
                return res.status(403).json({ message: "you are not allowed to view this story" });
            }
        }

        // fix this
        const storyExpTime = (story.createdAt + 24 * 60 * 60 * 1000);
        if (storyExpTime === story.expiresAt) {
            return res.status(403).json({ message: "story time end - can't view" })
        }

        res.status(200).json({ message: "story viewed successfully" });
    } catch (err) {
        res.status(500).json({ message: "can't find stories server error", err });
    }
}