import express from "express";
import { dbConnection } from "./db/dbConnection.js";
import { userRoutes } from "./routes/user.routes.js";
import { postRoutes } from "./routes/post.routes.js";
import { commentRouter } from "./routes/comment.routes.js";
import { messageRouter } from "./routes/message.routes.js";
import cors from "cors";

const app = express();

// connect to DB
dbConnection;
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// routes with base paths
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRouter);
app.use("/api/messages", messageRouter);

// utility function (move later to utils)
export const ageCount = function (birthday) {
	const today = new Date();
	const birthDate = new Date(birthday);
	let age = today.getFullYear() - birthDate.getFullYear();
	const ageMonth = today.getMonth() - birthDate.getMonth();

	if (ageMonth < 0 || (ageMonth === 0 && today.getDate() < birthDate.getDate())) {
		age--;
	}
	if (age <= 0 || !age) {
		throw new Error("valid birthday please try again");
	}

	return age;
};

// error handler middleware
app.use((err, req, res, next) => {
	console.error(err.stack);
	res.status(500).json({ message: err.message || "Something went wrong" });
});

app.listen(3000, () => {
	console.log("🚀 Server running on port 3000");
});
