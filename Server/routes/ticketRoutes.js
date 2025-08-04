const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware'); // Import middleware mới

// @route   GET api/tickets
// @desc    Lấy tất cả tickets
// @access  Private
router.get('/', authMiddleware, ticketController.getAllTickets);

// @route   GET api/tickets/categories
// @desc    Lấy tất cả các danh mục
// @access  Private
router.get('/categories', authMiddleware, ticketController.getAllCategories);

// @route   GET api/tickets/statuses
// @desc    Lấy tất cả các trạng thái ticket
// @access  Private
router.get('/statuses', authMiddleware, ticketController.getAllStatuses);

// @route   GET api/tickets/:id
// @desc    Lấy chi tiết một ticket
// @access  Private
router.get('/:id/history', authMiddleware, ticketController.getTicketHistory);

router.get('/:id', authMiddleware, ticketController.getTicketById);

// @route   POST api/tickets
// @desc    Tạo một ticket mới
// @access  Private (chỉ Customer)
router.post('/', authMiddleware, ticketController.createTicket);

// @route   PUT api/tickets/:id/status
// @desc    Cập nhật trạng thái ticket
// @access  Private (chỉ Admin và Technician)
router.put('/:id/status', authMiddleware, checkRole(['Admin', 'Technician']), ticketController.updateTicketStatus);


//Học  thêm 

router.patch('/:id/assign', authMiddleware, checkRole(['Admin','Manager']), ticketController.assignTechnician);


router.delete('/:id', authMiddleware, checkRole(['Admin']), ticketController.deleteTicket);


module.exports = router;