import React from 'react';
import '../styles/OnlineStatus.css'; 


const OnlineStatus = ({ isOnline, lastSeen, size = 'small' }) => {
  const formatLastSeen = (lastSeenTime) => {
    if (!lastSeenTime) return 'Chưa từng online';
    
    const now = new Date();
    const lastSeenDate = new Date(lastSeenTime);
    const diffInMinutes = Math.floor((now - lastSeenDate) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Vừa xong';
    if (diffInMinutes < 60) return `${diffInMinutes} phút trước`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} giờ trước`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} ngày trước`;
  };

  return (
    <div className={`online-status ${size}`}>
      <div className={`status-indicator ${isOnline ? 'online' : 'offline'}`}>
        <div className="status-dot"></div>
      </div>
      {size === 'large' && (
        <div className="status-text">
          {isOnline ? (
            <span className="online-text">Đang online</span>
          ) : (
            <span className="offline-text">
              Offline - {formatLastSeen(lastSeen)}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default OnlineStatus;