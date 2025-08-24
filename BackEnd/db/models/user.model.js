import mongoose from "mongoose";

// =============================== user schema ==================================

const userSchema = mongoose.Schema({
	// ============= user information =============
	Uname: {
		type: String,
		trim: true,
		lowercase: true
	},
	email: {
		type: String,
		trim: true,
		lowercase: true
	},
	password: {
		type: String,
		trim: true,
		minlength: 10
	},
	// ============= profile information =============
	Fname: {
		type: String,
		trim: true,
		default: function () { return this.Uname }
	},
	Lname: {
		type: String,
		trim: true
	},
	profileImage: {
		fileName: String,
		path: String,
		uploadDate: {
			type: Date,
			default: Date.now
		}
	},
	BirthdayDate: Date,
	age: {
		type: Number,
		// default: ageCount()
	},
	bio: {
		type: String,
		maxlength: 300
	},
	// ============= Social information =============
	followers: [{
		type: mongoose.Schema.Types.ObjectId,
		ref: 'userModel'
	}],
	followings: [{
		type: mongoose.Schema.Types.ObjectId,
		ref: 'userModel'
	}],
	followersCount: {
		type: Number,
		default: 0
	},
	followingCount: {
		type: Number,
		default: 0
	},
	isActive: {
		type: Boolean,
		default: true
	},
	lastActive: Date
},
	{
		timestamps: true
	}
)

export const userModel = mongoose.model('userModel', userSchema);