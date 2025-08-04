const Ticket = require('../models/ticketModel');
const db = require('../config/db'); // Import db để truy vấn bảng customers
const Notification = require('../models/notificationModel'); // Thêm dòng này

// Lấy tất cả tickets
exports.getAllTickets = async (req, res) => {
  try {
    // Truyền thông tin user vào model để lọc
    const tickets = await Ticket.getAll(req.user);
    res.json(tickets);
  } catch (error) {
    console.error('Lỗi khi lấy danh sách ticket:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy tất cả các danh mục
exports.getAllCategories = async (req, res) => {
  try {
    const [categories] = await db.query('SELECT * FROM categories WHERE is_active = TRUE ORDER BY category_name ASC');
    res.json(categories);
  } catch (error) {
    console.error('Lỗi khi lấy danh sách danh mục:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy tất cả các trạng thái ticket
exports.getAllStatuses = async (req, res) => {
  try {
    const [statuses] = await db.query('SELECT * FROM ticket_statuses ORDER BY order_index ASC');
    res.json(statuses);
  } catch (error) {
    console.error('Lỗi khi lấy danh sách trạng thái:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy chi tiết một ticket
exports.getTicketById = async (req, res) => {
  try {
    const ticket = await Ticket.getById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Không tìm thấy ticket.' });
    }
    // Truy vấn SLA cho ticket này
    const [slaRows] = await db.query(
      'SELECT * FROM ticket_sla WHERE ticket_id = ? LIMIT 1',
      [req.params.id]
    );
    ticket.sla = slaRows[0] || null;
    res.json(ticket);
  } catch (error) {
    console.error('Lỗi khi lấy chi tiết ticket:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Cập nhật trạng thái ticket
exports.updateTicketStatus = async (req, res) => {
  try {
    const { status_id } = req.body;
    const { id } = req.params;

    await Ticket.updateStatus(id, status_id);

    // Lấy thông tin chi tiết đã cập nhật để phát sự kiện
    const updatedTicketForDetail = await Ticket.getById(id);
    const updatedTicketForDashboard = await Ticket.getDashboardDetailsById(id);

    // Phát sự kiện real-time
    const io = req.app.get('socketio');
    io.to(`ticket_${id}`).emit('ticket_status_updated', updatedTicketForDetail);
    io.emit('ticket_list_updated', updatedTicketForDashboard);

    // Tạo thông báo cho customer và kỹ thuật viên (giữ trạng thái chưa đọc)
    const customerId = updatedTicketForDetail.customer_user_id;
    const technicianId = updatedTicketForDetail.technician_user_id;
    const statusName = updatedTicketForDetail.status_name;
    const ticketNumber = updatedTicketForDetail.ticket_number;

    // Thông báo cho customer
    if (customerId && req.user.id !== customerId) {
      const notification = {
        user_id: customerId,
        ticket_id: id,
        type: 'ticket_status_changed',
        title: 'Trạng thái ticket đã thay đổi',
        message: `Trạng thái ticket #${ticketNumber} đã được cập nhật thành "${statusName}".`
      };
      const notificationId = await Notification.create(notification);
      const createdNotification = await Notification.getById(notificationId);
      io.to(`user_${customerId}`).emit('new_notification', createdNotification);
    }

    // Thông báo cho kỹ thuật viên
    if (technicianId && req.user.id !== technicianId) {
      const notification = {
        user_id: technicianId,
        ticket_id: id,
        type: 'ticket_status_changed',
        title: 'Trạng thái ticket đã thay đổi',
        message: `Trạng thái ticket #${ticketNumber} đã được cập nhật thành "${statusName}".`
      };
      const notificationId = await Notification.create(notification);
      const createdNotification = await Notification.getById(notificationId);
      io.to(`user_${technicianId}`).emit('new_notification', createdNotification);
    }

    res.json({ message: 'Cập nhật trạng thái thành công.' });
  } catch (error) {
    console.error('Lỗi khi cập nhật trạng thái ticket:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Tạo một ticket mới
exports.createTicket = async (req, res) => {
  try {
    const { subject, description, category_id, priority = 'normal' } = req.body;
    // KHÔI PHỤC LẠI LOGIC ĐỌC 'id' TỪ TOKEN
    const userId = req.user.id; 

    const [customerRows] = await db.query('SELECT customer_id FROM customers WHERE user_id = ?', [userId]);
    if (customerRows.length === 0) {
      return res.status(403).json({ message: 'Người dùng này không phải là khách hàng và không thể tạo ticket.' });
    }
    const customer_id = customerRows[0].customer_id;

    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, "");
    const ticket_number = `TKT-${dateStr}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    const newTicket = {
      subject,
      description,
      customer_id,
      category_id,
      priority,
      ticket_number,
      status_id: 1, // Mặc định là 'Mới'
    };

    const ticketId = await Ticket.create(newTicket);

    // KHÔI PHỤC LOGIC TẠO SLA GỐC
    const [slaPolicyRows] = await db.query('SELECT * FROM sla_policies WHERE priority = ? AND is_active = TRUE LIMIT 1', [priority]);
    if (slaPolicyRows.length > 0) {
        const slaPolicy = slaPolicyRows[0];
        const now = new Date();
        // Sửa lại tên cột cho đúng với CSDL của bạn
        const responseDue = new Date(now.getTime() + slaPolicy.response_time_hours * 3600000); 
        const resolutionDue = new Date(now.getTime() + slaPolicy.resolution_time_hours * 3600000);

        await db.query(
            // Sửa lại tên cột cho đúng với CSDL của bạn
            'INSERT INTO ticket_sla (ticket_id, sla_id, response_due, resolution_due) VALUES (?, ?, ?, ?)',
            [ticketId, slaPolicy.sla_id, responseDue, resolutionDue]
        );
    }

    const newTicketDetails = await Ticket.getDashboardDetailsById(ticketId);
    
    const io = req.app.get('socketio');
    io.emit('new_ticket_created', newTicketDetails);

    // Ghi lại hoạt động tạo ticket
    await db.query(
      'INSERT INTO activity_logs (user_id, action, description) VALUES (?, ?, ?)',
      [req.user.id, 'create_ticket', `Tạo ticket mới: ${ticket_number}`]
    );
    // Phát sự kiện realtime cho dashboard
    io.emit('activity_log_updated');

    res.status(201).json({ message: 'Tạo ticket thành công!', ticketId });
  } catch (error) {
    console.error('Lỗi khi tạo ticket:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};
// Học Thêm 
//Phân công kỹ thuật viên cho ticket
exports.assignTechnician = async (req, res) => {
  try {
    const { id } = req.params;
    let { technician_id } = req.body; // Thực tế là user_id của technician

    // Tìm technician_id từ user_id
    const [rows] = await db.query('SELECT technician_id FROM technicians WHERE user_id = ?', [technician_id]);
    if (rows.length === 0) {
      console.error('Không tìm thấy kỹ thuật viên phù hợp:', technician_id);
      return res.status(400).json({ message: 'Không tìm thấy kỹ thuật viên phù hợp.' });
    }
    const realTechnicianId = rows[0].technician_id;

    // Lấy giá trị cũ trước khi update (nếu muốn)
    const [oldRows] = await db.query('SELECT assigned_technician_id, subject, ticket_number FROM tickets WHERE ticket_id = ?', [id]);
    const oldTechnicianId = oldRows.length > 0 ? oldRows[0].assigned_technician_id : null;
    const ticketInfo = oldRows[0];

    await db.query('UPDATE tickets SET assigned_technician_id = ? WHERE ticket_id = ?', [realTechnicianId, id]);
    
    // Ghi log lịch sử phân công kỹ thuật viên
    await db.query(
      'INSERT INTO ticket_history (ticket_id, changed_by, field_name, old_value, new_value, change_reason, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
      [
        id,
        req.user.id,
        'assigned_technician_id',
        oldTechnicianId,
        realTechnicianId,
        'Phân công kỹ thuật viên'
      ]
    );

    // Phát sự kiện realtime
    const io = req.app.get('socketio');
    // Lấy thông tin ticket đã cập nhật để gửi đi
    const updatedTicketForDashboard = await Ticket.getDashboardDetailsById(id);
    io.emit('ticket_list_updated', updatedTicketForDashboard); // Gửi sự kiện này để cập nhật dashboard

    // TẠO VÀ GỬI THÔNG BÁO CHO KỸ THUẬT VIÊN
    const notificationMessage = `Bạn được phân công xử lý ticket #${ticketInfo.ticket_number}: "${ticketInfo.subject}"`;
    const newNotification = {
      user_id: technician_id, // Gửi đến user_id của kỹ thuật viên
      ticket_id: id,
      type: 'ticket_assigned',
      title: 'Bạn có ticket mới',
      message: notificationMessage,
    };
    const notificationId = await Notification.create(newNotification);
    const createdNotification = await Notification.getById(notificationId);
    io.to(`user_${technician_id}`).emit('new_notification', createdNotification);


    res.json({ message: 'Phân công kỹ thuật viên thành công.' });
  } catch (error) {
    console.error('Lỗi phân công kỹ thuật viên:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.getTicketHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM ticket_history WHERE ticket_id = ? ORDER BY created_at DESC', [id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.deleteTicket = async (req, res) => {
  try {
    const { id } = req.params;
    // Xóa lịch sử, bình luận, file đính kèm liên quan trước (nếu có)
    await db.query('DELETE FROM ticket_history WHERE ticket_id = ?', [id]);
    await db.query('DELETE FROM ticket_comments WHERE ticket_id = ?', [id]);
    await db.query('DELETE FROM ticket_attachments WHERE ticket_id = ?', [id]);
    await db.query('DELETE FROM notifications WHERE ticket_id = ?', [id]);
    await db.query('DELETE FROM ticket_sla WHERE ticket_id = ?', [id]);
    // Xóa ticket
    await db.query('DELETE FROM tickets WHERE ticket_id = ?', [id]);
    res.json({ message: 'Xóa ticket thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};