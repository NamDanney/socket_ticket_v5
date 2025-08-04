import React from 'react';
import { Link } from 'react-router-dom';
import '../../styles/ActivityTable.css';

const ActivityTable = ({ activities, loading }) => {

  const getActivityIcon = (type) => {
    switch (type) {
      case 'USER_LOGIN':
        return { icon: 'bi-box-arrow-in-right', color: 'text-success' };
      case 'TICKET_CREATED':
        return { icon: 'bi-ticket-perforated', color: 'text-primary' };
      case 'USER_REGISTERED':
        return { icon: 'bi-person-plus', color: 'text-info' };
      default:
        return { icon: 'bi-bell', color: 'text-secondary' };
    }
  };

  if (loading) {
    return <div className="text-center p-5"><div className="spinner-border text-primary"></div></div>;
  }

  return (
    <div className="activity-table-container">
      <div className="table-responsive">
        <table className="table table-borderless align-middle">
          <tbody>
            {activities.map(activity => {
              const { icon, color } = getActivityIcon(activity.activity_type);
              return (
                <tr key={activity.log_id} className="activity-row">
                  <td className="activity-icon-cell">
                    <div className={`activity-icon-wrapper ${color.replace('text-', 'bg-')}-subtle`}>
                      <i className={`bi ${icon} ${color}`}></i>
                    </div>
                  </td>
                  <td className="activity-desc-cell">
                    <div dangerouslySetInnerHTML={{ __html: activity.description.replace(/'([^']*)'/g, "<strong>$1</strong>") }} />
                    <small className="text-muted">
                      {new Date(activity.created_at).toLocaleString('vi-VN')}
                    </small>
                  </td>
                  <td className="activity-user-cell">
                    {activity.full_name ? (
                      <Link to={`/admin/user`} className="activity-user-link" title={activity.full_name}>
                        <img 
                          src={activity.avatar_url ? `http://localhost:5001/${activity.avatar_url}` : `https://ui-avatars.com/api/?name=${activity.full_name}&background=random`} 
                          alt={activity.full_name} 
                          className="avatar-sm"
                        />
                      </Link>
                    ) : (
                      <span className="text-muted fst-italic">Hệ thống</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActivityTable;