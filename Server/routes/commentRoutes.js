const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middleware/authMiddleware');
const { uploadAttachment } = require('../middleware/uploadMiddleware'); // Import middleware mới

// @route   GET api/comments/ticket/:ticketId
// @desc    Lấy tất cả bình luận của một ticket
// @access  Private
router.get('/ticket/:ticketId', authMiddleware, commentController.getCommentsByTicketId);

// @route   POST api/comments/ticket/:ticketId
// @desc    Tạo một bình luận mới cho ticket (có thể kèm ảnh)
// @access  Private
router.post('/ticket/:ticketId', authMiddleware, uploadAttachment.single('attachment'), commentController.createComment);

// @route   DELETE api/comments/:commentId
// @desc    Xóa tin nhắn (soft delete)
// @access  Private
router.delete('/:commentId', authMiddleware, commentController.deleteMessage);

// @route   PUT api/comments/:commentId/restore
// @desc    Khôi phục tin nhắn đã xóa
// @access  Private
router.put('/:commentId/restore', authMiddleware, commentController.restoreMessage);

module.exports = router;