const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const feedbackController = require('../controllers/feedbackController');
const authMiddleware = require('../middleware/authMiddleware');
const { feedbackLimiter } = require('../middleware/rateLimiter');

const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads/feedback'));
    },
    filename: (req, file, cb) => {
        const randomName = crypto.randomBytes(12).toString('hex');
        const ext = path.extname(file.originalname).toLowerCase() || '.png';
        cb(null, `feedback-${randomName}${ext}`);
    }
});

const uploadScreenshot = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // Maks 2 MB
    fileFilter: (req, file, cb) => {
        if (ALLOWED_IMAGE_MIMES.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Screenshot wajib berformat JPG, PNG, atau WEBP.'), false);
        }
    }
});

// Publik
router.post('/', feedbackLimiter, uploadScreenshot.single('screenshot'), feedbackController.submitFeedback);

// Admin (Protected)
router.get('/', authMiddleware, feedbackController.getAllFeedback);
router.get('/export', authMiddleware, feedbackController.exportFeedbackCsv);
router.patch('/:id', authMiddleware, feedbackController.updateFeedback);
router.delete('/:id', authMiddleware, feedbackController.deleteFeedback);

module.exports = router;
