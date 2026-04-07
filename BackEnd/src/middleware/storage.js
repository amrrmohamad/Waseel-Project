import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/posts') // Make sure this directory exists
    },
    filename: function (req, file, cb) {
        // Generate unique filename
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        // Only allow image files
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    },
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Multer configuration for profile images
const profileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const uploadProfile = multer({
    storage: profileStorage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        console.log('File received:', file);
        console.log('File mimetype:', file.mimetype);
        console.log('File originalname:', file.originalname);

        // Allow various image formats
        const allowedMimeTypes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/gif',
            'image/webp',
            'image/bmp'
        ];

        const allowedExtensions = /\.(jpeg|jpg|png|gif|webp|bmp)$/i;

        const mimetypeValid = allowedMimeTypes.includes(file.mimetype);
        const extensionValid = allowedExtensions.test(file.originalname);

        console.log('Mimetype valid:', mimetypeValid);
        console.log('Extension valid:', extensionValid);

        if (mimetypeValid && extensionValid) {
            return cb(null, true);
        } else {
            console.log('File rejected - not a valid image format');
            cb(new Error('Only image files are allowed (JPEG, PNG, GIF, WebP, BMP)'));
        }
    }
});

const uploadpro = multer();

export { upload, uploadProfile, uploadpro };
