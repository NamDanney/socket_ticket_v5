const Comment = require('../models/commentModel');
const Ticket = require('../models/ticketModel');
const Notification = require('../models/notificationModel');
const DeletedMessage = require('../models/deletedMessageModel');
const db = require('../config/db');

// Lấy tất cả bình luận của một ticket (loại trừ tin nhắn đã xóa bởi user hiện tại)
exports.getCommentsByTicketId = async (req, res) => {
  try {
    const currentUserId = req.user ? req.user.id : null;
    const comments = await Comment.getByTicketId(req.params.ticketId, currentUserId);
    res.json(comments);
  } catch (error) {
    console.error('Lỗi khi lấy bình luận:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Tạo một bình luận mới
exports.createComment = async (req, res) => {
  const ticketId = req.params.ticketId;
  const userId = req.user.id;
  const { comment_text } = req.body;

  // Kiểm tra phải có nội dung text hoặc file
  if (!comment_text && !req.file) {
    return res.status(400).json({ message: 'Bình luận phải có nội dung hoặc hình ảnh.' });
  }

  try {
    // Bước 1: Tạo bình luận
    // SỬA LỖI: Đảm bảo comment_text luôn là một chuỗi, kể cả khi rỗng, để không vi phạm ràng buộc NOT NULL của CSDL.
    const newComment = { ticket_id: ticketId, user_id: userId, comment_text: comment_text || '' };
    const commentId = await Comment.create(newComment);

    // Bước 2: Xử lý file đính kèm nếu có
    if (req.file) {
      const attachment = {
        ticket_id: ticketId,
        comment_id: commentId,
        uploaded_by: userId,
        file_name: req.file.originalname,
        file_path: `uploads/attachments/${req.file.filename}`,
        file_size: req.file.size,
        file_type: req.file.mimetype
      };
      await db.query('INSERT INTO ticket_attachments SET ?', attachment);
    }

    // Bước 3: Lấy lại bình luận đầy đủ thông tin để gửi đi
    const createdComment = await Comment.getById(commentId);

    // Bước 4: Phát sự kiện bình luận mới qua Socket.IO
    const io = req.app.get('socketio');
    const roomName = `ticket_${ticketId}`;
    
    // Lấy thông tin ticket để biết customer và technician
    const ticket = await Ticket.getById(ticketId);
    
    // Tự động join room cho customer và technician nếu họ đang online
    if (ticket) {
      const customerUserId = ticket.customer_user_id;
      const technicianUserId = ticket.technician_user_id;
      
      // Join room cho customer nếu đang online
      if (customerUserId) {
        const customerSockets = io.sockets.adapter.rooms.get(`user_${customerUserId}`);
        if (customerSockets) {
          customerSockets.forEach(socketId => {
            const socket = io.sockets.sockets.get(socketId);
            if (socket) {
              socket.join(roomName);
              console.log(`Auto-joined customer socket ${socketId} to room ${roomName}`);
            }
          });
        }
      }
      
      // Join room cho technician nếu đang online
      if (technicianUserId) {
        const technicianSockets = io.sockets.adapter.rooms.get(`user_${technicianUserId}`);
        if (technicianSockets) {
          technicianSockets.forEach(socketId => {
            const socket = io.sockets.sockets.get(socketId);
            if (socket) {
              socket.join(roomName);
              console.log(`Auto-joined technician socket ${socketId} to room ${roomName}`);
            }
          });
        }
      }
    }
    
    const socketsInRoom = io.sockets.adapter.rooms.get(roomName);
    console.log(`Broadcasting new comment to room ${roomName}`);
    console.log(`Sockets in room ${roomName}:`, socketsInRoom ? Array.from(socketsInRoom) : 'No sockets');
    console.log('Comment data:', createdComment);
    io.to(roomName).emit('new_comment', createdComment);

    // Bước 5: Logic tạo thông báo (sử dụng ticket đã lấy ở trên)
    try {
      if (ticket) {
        const currentUser = req.user;
        let notificationRecipientId;

        // Logic xác định người nhận thông báo được làm lại hoàn toàn cho rõ ràng
        const commenterId = String(currentUser.id);
        const customerId = String(ticket.customer_user_id);
        const technicianId = ticket.technician_user_id ? String(ticket.technician_user_id) : null;

        if (commenterId === customerId) {
          // Nếu người bình luận là khách hàng, người nhận là kỹ thuật viên (nếu có)
          notificationRecipientId = technicianId;
        } else {
          // Nếu người bình luận là nhân viên (Admin/Tech), người nhận là khách hàng
          notificationRecipientId = customerId;
        }

        // Tạo và gửi thông báo nếu có người nhận và người nhận không phải là chính mình
        if (notificationRecipientId && notificationRecipientId !== commenterId) {
          // Đảm bảo luôn có tên người gửi
          const senderName = currentUser.full_name || currentUser.username || 'Người dùng';

          const newNotification = {
            user_id: notificationRecipientId,
            ticket_id: ticketId,
            type: 'new_message', // Đổi từ 'new_comment' thành 'new_message'
            title: `Tin nhắn mới từ ${senderName} trong ticket #${ticket.ticket_number}`,
            message: `${senderName}: "${comment_text ? comment_text.substring(0, 50) : '[Đã gửi file]'}..."`
          };
          
          const notificationId = await Notification.create(newNotification);
          const createdNotification = await Notification.getById(notificationId);

          const io = req.app.get('socketio');
          io.to(`user_${notificationRecipientId}`).emit('new_notification', createdNotification);
        }
      }
    } catch (notificationError) {
      // Ghi lại lỗi tạo thông báo nhưng không làm sập yêu cầu chính
      console.error('Lỗi khi tạo thông báo (không ảnh hưởng đến bình luận):', notificationError);
    }

    // Bước 6: Trả về thành công cho client
    res.status(201).json({ message: 'Bình luận đã được thêm.', comment: createdComment });

  } catch (error) {
    console.error('Lỗi nghiêm trọng khi tạo bình luận:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ khi tạo bình luận.' });
  }
};

// Xóa tin nhắn (soft delete - chỉ ẩn với user hiện tại)
exports.deleteMessage = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.id;

    // Kiểm tra comment có tồn tại không
    const comment = await Comment.getById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Tin nhắn không tồn tại.' });
    }

    // Đánh dấu tin nhắn đã bị xóa bởi user
    await DeletedMessage.markAsDeleted(commentId, userId);

    // Phát sự kiện qua Socket.IO để cập nhật UI real-time
    const io = req.app.get('socketio');
    const ticketId = comment.ticket_id || req.body.ticketId;
    
    if (ticketId) {
      io.to(`ticket_${ticketId}`).emit('message_deleted', {
        commentId: parseInt(commentId),
        deletedByUserId: userId,
        ticketId: ticketId
      });
    }

    res.json({ message: 'Tin nhắn đã được xóa.' });
  } catch (error) {
    console.error('Lỗi khi xóa tin nhắn:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Khôi phục tin nhắn đã xóa
exports.restoreMessage = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.id;

    const success = await DeletedMessage.unmarkAsDeleted(commentId, userId);
    
    if (!success) {
      return res.status(404).json({ message: 'Tin nhắn không tìm thấy hoặc chưa bị xóa.' });
    }

    // Phát sự kiện qua Socket.IO
    const io = req.app.get('socketio');
    const ticketId = req.body.ticketId;
    
    if (ticketId) {
      io.to(`ticket_${ticketId}`).emit('message_restored', {
        commentId: parseInt(commentId),
        restoredByUserId: userId,
        ticketId: ticketId
      });
    }

    res.json({ message: 'Tin nhắn đã được khôi phục.' });
  } catch (error) {
    console.error('Lỗi khi khôi phục tin nhắn:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};