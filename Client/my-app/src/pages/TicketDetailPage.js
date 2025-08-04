import React, { useEffect, useState, useContext, useRef } from 'react';
import { useParams } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import SocketContext from '../context/SocketContext';
import ticketService from '../api/ticketService';
import commentService from '../api/commentService';
import onlineStatusService from '../api/onlineStatusService';
import deleteMessageService from '../api/deleteMessageService';
import OnlineStatus from '../components/OnlineStatus';
import { getPriorityBadge } from '../utils/badgeUtils';
import SlaCountdown from '../components/SlaCountdown'; 
import '../styles/TicketDetailPage.css';

const TicketDetailPage = () => {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newComment, setNewComment] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [lightboxImage, setLightboxImage] = useState(null);
  const [onlineStatuses, setOnlineStatuses] = useState({});
  const [deletedMessages, setDeletedMessages] = useState(new Set());
  const { token, user } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const messagesContainerRef = useRef(null);

  const API_BASE_URL = 'http://localhost:5001';

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        if (token) {
          const [ticketResponse, commentsResponse, statusesResponse] = await Promise.all([
            ticketService.getTicketById(id, token),
            commentService.getCommentsByTicketId(id, token),
            ticketService.getAllStatuses(token)
          ]);
          setTicket(ticketResponse.data);
          setComments(commentsResponse.data);
          setStatuses(statusesResponse.data);
          
          // Fetch online status cho customer và technician
          const userIds = [];
          if (ticketResponse.data.customer_user_id) {
            userIds.push(ticketResponse.data.customer_user_id);
          }
          if (ticketResponse.data.technician_user_id) {
            userIds.push(ticketResponse.data.technician_user_id);
          }
          
          if (userIds.length > 0) {
            try {
              const statusesResponse = await onlineStatusService.getMultipleUsersStatus(userIds, token);
              const statusMap = {};
              statusesResponse.forEach(status => {
                statusMap[status.user_id] = status;
              });
              setOnlineStatuses(statusMap);
            } catch (statusError) {
              console.error('Error fetching online statuses:', statusError);
            }
          }
        }
      } catch (err) {
        setError('Không thể tải thông tin chi tiết ticket.');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();

    if (socket && user) {
      console.log('Setting up socket for ticket:', id);
      
      // XÓA BỎ DÒNG GỌI ĐIỆN THỪA NÀY
      // socket.emit('register_user', user.user_id);
      
      // Join ticket room
      socket.emit('join_ticket_room', id);

      const handleNewComment = (comment) => {
        console.log('Received new comment via socket:', comment);
        setComments((prevComments) => [...prevComments, comment]);
        // Auto scroll to bottom
        setTimeout(() => {
          if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
          }
        }, 100);
      };
      
      const handleStatusUpdate = (updatedTicket) => {
        console.log('Received status update via socket:', updatedTicket);
        setTicket(prev => ({ ...prev, ...updatedTicket }));
      };

      const handleUserOnline = (data) => {
        console.log('User came online:', data);
        setOnlineStatuses(prev => ({
          ...prev,
          [data.userId]: { user_id: data.userId, is_online: true, last_seen: new Date() }
        }));
      };

      const handleUserOffline = (data) => {
        console.log('User went offline:', data);
        // Tìm user_id từ socketId (cần cải thiện logic này)
        setOnlineStatuses(prev => {
          const updated = { ...prev };
          Object.keys(updated).forEach(userId => {
            if (updated[userId].socket_id === data.socketId) {
              updated[userId] = { ...updated[userId], is_online: false, last_seen: new Date() };
            }
          });
          return updated;
        });
      };

      const handleMessageDeleted = (data) => {
        console.log('Message deleted:', data);
        // SỬA: Sử dụng user.user_id
        if (data.deletedByUserId === user.user_id) {
          setDeletedMessages(prev => new Set([...prev, data.commentId]));
        }
      };

      const handleMessageRestored = (data) => {
        console.log('Message restored:', data);
        // SỬA: Sử dụng user.user_id
        if (data.restoredByUserId === user.user_id) {
          setDeletedMessages(prev => {
            const newSet = new Set(prev);
            newSet.delete(data.commentId);
            return newSet;
          });
        }
      };

      // Remove existing listeners first to prevent duplicates
      socket.off('new_comment');
      socket.off('ticket_status_updated');
      socket.off('user_online');
      socket.off('user_offline');
      socket.off('message_deleted');
      socket.off('message_restored');

      // Add new listeners
      socket.on('new_comment', handleNewComment);
      socket.on('ticket_status_updated', handleStatusUpdate);
      socket.on('user_online', handleUserOnline);
      socket.on('user_offline', handleUserOffline);
      socket.on('message_deleted', handleMessageDeleted);
      socket.on('message_restored', handleMessageRestored);

      return () => {
        console.log('Cleaning up socket listeners for ticket:', id);
        socket.emit('leave_ticket_room', id);
        socket.off('new_comment', handleNewComment);
        socket.off('ticket_status_updated', handleStatusUpdate);
        socket.off('user_online', handleUserOnline);
        socket.off('user_offline', handleUserOffline);
        socket.off('message_deleted', handleMessageDeleted);
        socket.off('message_restored', handleMessageRestored);
      };
    }
  }, [id, token, socket, user]);

  // Auto scroll to bottom when comments change
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [comments]);

  const handleStatusChange = async (e) => {
    const newStatusId = e.target.value;
    try {
      await ticketService.updateTicketStatus(id, newStatusId, token);
    } catch (err) {
      console.error("Lỗi khi cập nhật trạng thái:", err);
      alert("Không thể cập nhật trạng thái. Vui lòng thử lại.");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() && !imageFile) return;

    const formData = new FormData();
    formData.append('comment_text', newComment);
    if (imageFile) {
      formData.append('attachment', imageFile);
    }

    try {
      await commentService.createComment(id, formData, token);
      setNewComment('');
      removeImage();
      // Auto scroll to bottom after sending
      setTimeout(() => {
        if (messagesContainerRef.current) {
          messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
      }, 100);
    } catch (err) {
      console.error("Lỗi khi gửi bình luận:", err);
      alert("Không thể gửi bình luận. Vui lòng thử lại.");
    }
  };

  const handleDeleteMessage = async (commentId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa tin nhắn này? (Chỉ bạn sẽ không thấy tin nhắn này)')) {
      return;
    }

    try {
      const response = await deleteMessageService.deleteMessage(commentId, token);
      console.log('Delete message response:', response);
      
      // Chỉ cập nhật UI khi API thành công
      setDeletedMessages(prev => new Set([...prev, commentId]));
    } catch (err) {
      console.error("Lỗi khi xóa tin nhắn:", err);
      
      // Hiển thị lỗi chi tiết hơn
      const errorMessage = err.response?.data?.message || err.message || "Không thể xóa tin nhắn";
      alert(`Lỗi: ${errorMessage}`);
    }
  };

  // Function để khôi phục tin nhắn đã xóa (có thể sử dụng trong tương lai)
  // eslint-disable-next-line no-unused-vars
  const handleRestoreMessage = async (commentId) => {
    try {
      await deleteMessageService.restoreMessage(commentId, id, token);
      setDeletedMessages(prev => {
        const newSet = new Set(prev);
        newSet.delete(commentId);
        return newSet;
      });
    } catch (err) {
      console.error("Lỗi khi khôi phục tin nhắn:", err);
      alert("Không thể khôi phục tin nhắn. Vui lòng thử lại.");
    }
  };

  const getAvatarUrl = (avatarPath, name) => {
    if (avatarPath) return `${API_BASE_URL}/${avatarPath}`;
    // Trả về null để hiển thị chữ cái đầu thay vì dùng ui-avatars
    return null;
  };

  const getAvatarInitial = (name) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) return <div className="alert alert-danger m-3">{error}</div>;
  if (!ticket) return <div className="alert alert-warning m-3">Không tìm thấy ticket.</div>;

  return (
    <div className="modern-ticket-detail">
      {/* Lightbox for images */}
      {lightboxImage && (
        <div className="image-lightbox" onClick={() => setLightboxImage(null)}>
          <button type="button" className="btn-close btn-close-white position-absolute top-0 end-0 m-3" aria-label="Close"></button>
          <img src={lightboxImage} alt="Xem ảnh lớn" className="lightbox-image" onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      <div className="container-fluid h-100">
        <div className="row h-100 g-0">
          {/* Left Sidebar - Ticket Info */}
          <div className="col-lg-4 col-xl-3 d-flex flex-column">
            <div className="ticket-info-card h-100">
              {/* Header */}
              <div className="ticket-header">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="ticket-id">#{ticket.ticket_number}</span>
                  <span className="badge ticket-status" style={{ backgroundColor: ticket.color_code }}>
                    {ticket.status_name}
                  </span>
                </div>
                <h4 className="ticket-title">{ticket.subject}</h4>
                <div className="ticket-meta">
                  <i className="bi bi-calendar3 me-2"></i>
                  <span>{new Date(ticket.created_at).toLocaleDateString('vi-VN')}</span>
                </div>
              </div>

              {/* Info Sections */}
              <div className="ticket-info-body">
                {/* Status & Priority */}
                <div className="info-section">
                  <h6 className="section-title">
                    <i className="bi bi-gear me-2"></i>Trạng thái & Ưu tiên
                  </h6>
                  <div className="row g-2">
                    <div className="col-12">
                      <label className="form-label small">Trạng thái</label>
                      {user && ['Admin', 'Technician', 'Manager'].includes(user.role) ? (
                        <select className="form-select form-select-sm" value={ticket.status_id} onChange={handleStatusChange}>
                          {statuses.map(status => (
                            <option key={status.status_id} value={status.status_id}>{status.status_name}</option>
                          ))}
                        </select>
                      ) : (
                        <div>
                          <span className="badge" style={{ backgroundColor: ticket.color_code, color: '#fff' }}>
                            {ticket.status_name}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="col-12">
                      <label className="form-label small">Độ ưu tiên</label>
                      <div>{getPriorityBadge(ticket.priority)}</div>
                    </div>
                  </div>
                </div>

                {/* SLA Information */}
                {ticket.sla && (ticket.status_name !== 'Đã giải quyết' && !ticket.closed_at) ? (
                  <div className="details-container mb-3">
                    <h6 className="section-title"><i className="bi bi-clock-history me-2"></i>Cam kết thời gian</h6>
                    <div className="row g-2">
                      <div className="col-md-6">
                        <label className="form-label small">Thời hạn phản hồi</label>
                        <SlaCountdown
                          due={ticket.sla.response_due}
                          breached={ticket.sla.is_response_breached}
                          label="Phản hồi"
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small">Thời hạn giải quyết</label>
                        <SlaCountdown
                          due={ticket.sla.resolution_due}
                          breached={ticket.sla.is_resolution_breached}
                          label="Giải quyết"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="details-container mb-3">
                    <span className="badge bg-secondary">Ticket đã hoàn thành/đóng. SLA kết thúc.</span>
                  </div>
                )}

                {/* People */}
                <div className="info-section">
                  <h6 className="section-title">
                    <i className="bi bi-people me-2"></i>Người liên quan
                  </h6>
                  <div className="person-item">
                    <div className="d-flex align-items-center">
                      <div className="person-avatar me-3" style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: '#198754',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: '1rem',
                        border: '2px solid rgba(255, 255, 255, 0.5)',
                        overflow: 'hidden'
                      }}>
                        {getAvatarUrl(ticket.customer_avatar, ticket.customer_name) ? (
                          <img 
                            src={getAvatarUrl(ticket.customer_avatar, ticket.customer_name)} 
                            alt={ticket.customer_name}
                            style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%'}}
                          />
                        ) : (
                          <span style={{color: 'white', fontWeight: 'bold'}}>
                            {getAvatarInitial(ticket.customer_name)}
                          </span>
                        )}
                      </div>
                      <div className="flex-grow-1">
                        <div className="person-name">{ticket.customer_name}</div>
                        <small className="person-role text-muted">Khách hàng</small>
                      </div>
                      <div className="person-status">
                        <OnlineStatus 
                          isOnline={onlineStatuses[ticket.customer_user_id]?.is_online || false}
                          lastSeen={onlineStatuses[ticket.customer_user_id]?.last_seen}
                          size="medium"
                        />
                      </div>
                    </div>
                  </div>
                  {ticket.technician_name && (
                    <div className="person-item">
                      <div className="d-flex align-items-center">
                        <div className="person-avatar me-3" style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          backgroundColor: '#198754',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 'bold',
                          fontSize: '1rem',
                          border: '2px solid rgba(255, 255, 255, 0.5)',
                          overflow: 'hidden'
                        }}>
                          {getAvatarUrl(ticket.technician_avatar, ticket.technician_name) ? (
                            <img 
                              src={getAvatarUrl(ticket.technician_avatar, ticket.technician_name)} 
                              alt={ticket.technician_name}
                              style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%'}}
                            />
                          ) : (
                            <span style={{color: 'white', fontWeight: 'bold'}}>
                              {getAvatarInitial(ticket.technician_name)}
                            </span>
                          )}
                        </div>
                        <div className="flex-grow-1">
                          <div className="person-name">{ticket.technician_name}</div>
                          <small className="person-role text-muted">Kỹ thuật viên</small>
                        </div>
                        <div className="person-status">
                          <OnlineStatus 
                            isOnline={onlineStatuses[ticket.technician_user_id]?.is_online || false}
                            lastSeen={onlineStatuses[ticket.technician_user_id]?.last_seen}
                            size="medium"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Details Container with Border Radius */}
                <div className="details-container">
                  {/* Details */}
                  <div className="info-section">
                    <h6 className="section-title">
                      <i className="bi bi-info-circle me-2"></i>Chi tiết
                    </h6>
                    <div className="detail-item">
                      <span className="detail-label">Danh mục:</span>
                      <span className="detail-value">{ticket.category_name}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Ngày tạo:</span>
                      <span className="detail-value">{new Date(ticket.created_at).toLocaleString('vi-VN')}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="info-section">
                    <h6 className="section-title">
                      <i className="bi bi-file-text me-2"></i>Mô tả vấn đề
                    </h6>
                    <div className="description-card">
                      {ticket.description}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Content - Chat */}
          <div className="col-lg-8 col-xl-9 d-flex flex-column">
            <div className="chat-container h-100">
              {/* Chat Header */}
              <div className="chat-header">
                <div className="d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center">
                    <i className="bi bi-chat-dots me-2 text-success"></i>
                    <h6 className="mb-0">Trao đổi</h6>
                  </div>
                  <span className="badge bg-light text-dark">{comments.length} tin nhắn</span>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="chat-messages flex-grow-1" ref={messagesContainerRef}>
                {comments.length === 0 ? (
                  <div className="empty-chat">
                    <div className="empty-chat-icon">
                      <i className="bi bi-chat-square-text"></i>
                    </div>
                    <h6>Chưa có tin nhắn nào</h6>
                    <p className="text-muted">Hãy bắt đầu cuộc trò chuyện!</p>
                  </div>
                ) : (
                  comments
                    .filter(comment => !deletedMessages.has(comment.comment_id))
                    .map((comment) => (
                    <div key={comment.comment_id} className={`message-wrapper ${comment.author_id === user.user_id ? 'message-sent' : 'message-received'}`}>
                      <div className="message-group">
                        <div className="message-avatar">
                          <div className="avatar" style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            backgroundColor: '#198754',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 'bold',
                            fontSize: '1rem',
                            border: '2px solid #e9ecef',
                            overflow: 'hidden',
                            position: 'relative'
                          }}>
                            {getAvatarUrl(comment.avatar_url, comment.author_name) ? (
                              <img 
                                src={getAvatarUrl(comment.avatar_url, comment.author_name)} 
                                alt={comment.author_name}
                                style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%'}}
                              />
                            ) : (
                              <span style={{color: 'white', fontWeight: 'bold'}}>
                                {getAvatarInitial(comment.author_name)}
                              </span>
                            )}
                            {/* Online status indicator */}
                            <div style={{
                              position: 'absolute',
                              bottom: '-2px',
                              right: '-2px'
                            }}>
                              <OnlineStatus 
                                isOnline={onlineStatuses[comment.author_id]?.is_online || false}
                                lastSeen={onlineStatuses[comment.author_id]?.last_seen}
                                size="small"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="message-content">
                          <div className="message-header">
                            <span className="message-author">{comment.author_name}</span>
                            <span className="message-time">
                              {new Date(comment.created_at).toLocaleString('vi-VN')}
                            </span>
                            {/* Delete message button */}
                            <div className="message-actions">
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => handleDeleteMessage(comment.comment_id)}
                                title="Xóa tin nhắn (chỉ bạn sẽ không thấy)"
                                style={{
                                  fontSize: '12px',
                                  padding: '2px 6px',
                                  marginLeft: '8px'
                                }}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </div>
                          {comment.comment_text && (
                            <div className="message-bubble">
                              <p>{comment.comment_text}</p>
                            </div>
                          )}
                          {comment.attachment_path && (
                            <div className="message-image-container">
                              <img
                                src={`${API_BASE_URL}/${comment.attachment_path}`}
                                alt="Attachment"
                                className="message-image"
                                onClick={() => setLightboxImage(`${API_BASE_URL}/${comment.attachment_path}`)}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Chat Input */}
              <div className="chat-input-section">
                {imagePreview && (
                  <div className="image-preview-wrapper">
                    <div className="image-preview-container">
                      <img src={imagePreview} alt="Xem trước" className="image-preview" />
                      <button className="btn-remove-image" onClick={removeImage}>
                        <i className="bi bi-x"></i>
                      </button>
                    </div>
                  </div>
                )}
                <form onSubmit={handleCommentSubmit} className="chat-input-form">
                  <div className="input-group">
                    <button 
                      type="button" 
                      className="btn btn-outline-secondary"
                      onClick={() => document.getElementById('imageInput').click()}
                      title="Đính kèm ảnh"
                    >
                      <i className="bi bi-paperclip"></i>
                    </button>
                    <input 
                      type="file" 
                      id="imageInput" 
                      onChange={handleImageChange} 
                      accept="image/*" 
                      style={{ display: 'none' }} 
                    />
                    <textarea
                      className="form-control"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Nhập tin nhắn..."
                      rows="1"
                      style={{ resize: 'none', minHeight: '44px' }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleCommentSubmit(e);
                        }
                      }}
                    />
                    <button type="submit" className="btn btn-success">
                      <i className="bi bi-send-fill"></i>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetailPage;