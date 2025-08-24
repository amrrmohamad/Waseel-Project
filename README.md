# Social Media Waseel

## 📝 Description

Social Media Waseel is a modern social media platform built with the MERN stack. The name "Waseel" means "connector" in Arabic, reflecting our mission to connect people through meaningful digital interactions. This platform features user profiles, posts, comments, follows, real-time messaging, and content sharing.

## 🛠️ Technologies Used

- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT, bcrypt
- **File Upload:** Multer
- **Development Tools:** Nodemon, dotenv

## 📦 Installation & Setup

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation Steps

1. **Clone the repository**

    ```bash
    git clone <repository-url>
    cd social-media-waseel
    ```

2. **Install dependencies**

    ```bash
    npm install
    ```

3. **Environment Setup**

    Create a `.env` file in the root directory and add the following:

    ```env
    PORT=3000
    MONGODB_URI=mongodb://localhost:27017/social_waseel
    JWT_SECRET=your_jwt_secret_here
    JWT_EXPIRE=7d
    ```

4. **Start the application**

    - Development mode:

    ```bash
    npm run dev
    ```

    - Production mode:

    ```bash
    npm start
    ```

## 🚀 API Routes

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/users` - Get all users
- `POST /api/posts` - Create new post
- `GET /api/posts` - Get all posts
- `POST /api/users/:id/follow` - Follow user

## 👥 Authors

- Amr Mohamad - [@amrrmohamad](https://github.com/amrrmohamad)

## 🤝 Contributors

- List of contributors

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
