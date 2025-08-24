import { userModel } from '../../db/models/user.model.js';
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken';


// get user

export const getUser = async (req, res) => {
	const users = await userModel.find();
	res.status(200).json({ message: "Users found", users });
}

// get user by Id

export const getUserById = async (req, res) => {
	try {
		const { id } = req.params;
		const getUserId = await userModel.findById(id).select("-password");

		if (!getUserId)
			return res.status(404).json({ message: "User not found" });

		res.status(200).json({ message: "User founds", data: getUserId });
	} catch (err) {
		res.status(500).json({ error: "Find error", err });
	}
}

// user register

export const registerUser = async (req, res) => {
	const { Uname, email, password } = req.body;

	if (password.length < 10) {
		return res.status(400).json({ error: "Password must be at least 10 chars" });
	}

	if (!Uname || !email || !password) {
		return res.status(400).json({ error: "Fields required" });
	}

	const existUser = await userModel.findOne({ $or: [{ email }, { Uname }] });

	if (existUser) {
		return res.status(409).json({ error: "User or Email already exist" });
	}
	// Hash password
	const hashedPassword = bcrypt.hashSync(password, 10);
	const user = {
		Uname,
		email,
		password: hashedPassword
	};

	try {
		const addedUser = await userModel.create(user);
		res.status(201).json({ message: 'User created successfully', user: addedUser });
	} catch (err) {
		res.status(500).json({ error: 'Something wrong', err });
	}
};

// user login

export const logInUser = async (req, res) => {

	try {
		const { Uname, email, password } = req.body; // login can be username or email
		const login = Uname || email

		if (!login || !password) {
			return res.status(400).json({ error: "Fields required" });
		}

		const existUser = await userModel.findOne({ $or: [{ Uname: login }, { email: login }] });

		if (!existUser) {
			return res.status(404).json({ error: "User not found please sign up" });
		}

		const isPassValid = bcrypt.compareSync(password, existUser.password);

		if (!isPassValid) return res.status(401).json({ message: 'Invalid user, email or password try again' });

		const token = jwt.sign({ _id: existUser._id }, "ntig13")

		res.status(200).json({ message: `password correct, welcome${existUser.Uname}`, token });

	} catch (err) {
		res.status(500).json({ error: 'check password error', err });
	}
}

// user update information

export const updateUser = async (req, res) => {

	try {
		const { id } = req.params;
		const updates = { ...req.body };
		let existUser = null;

		if (updates.password) {
			delete updates.password;
			return res.status(409).json({ error: "can't update here" });
		}

		if (updates.Uname || updates.email) {
			existUser = await userModel.findOne(
				{
					$or: [{ email: updates.email }, { Uname: updates.Uname }],
					_id: { $ne: id }
				}
			);
		}

		if (existUser) {
			return res.status(409).json({ error: "Username or email already exist" });
		}

		const updateUser = await userModel
			.findByIdAndUpdate(id, { ...req.body }, { new: true })
			.select('-password');

		res.status(201).json({ message: "update successfully", updateUser });
	}
	catch (err) {
		res.status(500).json({ error: "update error", err });
	}
}

// user update password

export const updatePassword = async (req, res) => {
	try {
		const { id } = req.params;
		const { currentPass, newPass } = req.body;

		if (!currentPass || !newPass) {
			return res.status(400).json({ error: "Fields required" });
		}

		const user = await userModel.findById(id);
		if (!user) {
			return res.status(404).json({ error: "user not found" });
		}

		const isPassValid = bcrypt.compareSync(currentPass, user.password);
		if (!isPassValid) {
			return res.status(401).json({ error: "password not valid" });
		}

		user.password = bcrypt.hashSync(newPass, 10);
		await user.save();
		res.status(201).json({ message: "password update" });
	} catch (err) {
		res.status(500).json({ error: "update error", err });
	}
}

// delete user

export const deleteUser = async (req, res) => {
	try {
		const { id } = req.params;
		const deleteUser = await userModel.findByIdAndDelete(id);

		if (!deleteUser)
			return res.status(401).json({ message: "user not found" })

		res.status(200).json({ message: "delete successfully", data: deleteUser });
	} catch (err) {
		res.status(500).json({ error: "delete error ", err });
	}
}

// follow function

export const followUser = async (req, res) => {
	try {
		if (req.user.id === req.params.id) //send id in param that you want to follow
			return res.status(400).json({ error: "can't follow your self" });

		const user = await userModel.findById(req.user.id);
		const target = await userModel.findById(req.params.id);

		if (!user || !target)
			return res.status(404).json({ message: "user not found" });

		if (target.followers.includes(req.user.id))
			return res.status(400).json({ error: "you are allready follow him" });

		target.followers.push(req.user.id);
		target.followersCount += 1;

		user.followings.push(req.params.id);
		user.followingsCount += 1;

		await user.save();
		await target.save();

		res.status(200).json({ message: " following done" });

	} catch (err) {
		res.status(500).json({ error: err });
	}
}

//un follow function

export const unfollowUser = async (req, res) => {
	try {

		if (req.user.id === req.params.id) {
			return res.status(400).json({ msg: "you can't unfollow your self" });
		}

		const user = await userModel.findById(req.user.id);
		const target = await userModel.findById(req.params.id);

		if (!target) {
			return res.status(404).json({ msg: "can't find user" });
		}

		if (!user.followings.includes(req.params.id)) {
			return res.status(400).json({ msg: " you don't follow this user" });
		}

		user.followings = user.followings.filter(id => id.toString() !== req.params.id);
		user.followingsCount -= 1;

		target.followers = target.followers.filter(id => id.toString() !== req.user.id);
		target.followersCount -= 1;

		await user.save();
		await target.save();

		res.status(200).json({ msg: "unfollow done" });

	} catch (err) {
		res.status(500).json({ msg: err.message });
	}
};

// Get followers
export const getFollowers = async (req, res) => {
	try {
		const user = await userModel.findById(req.params.id).populate("followers", "username");
		res.json(user.followers);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
};

// Get followings
export const getFollowings = async (req, res) => {
	try {
		const user = await userModel.findById(req.params.id).populate("followings", "username");
		res.json(user.followings);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
};