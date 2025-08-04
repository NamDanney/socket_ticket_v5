// import React from 'react';

// const StatCard = ({ title, value, color }) => (
//   <div className="card border-0 shadow text-center">
//     <div className="card-body">
//       <h6 className="text-muted">{title}</h6>
//       <h2 className={color}>{value}</h2>
//     </div>
//   </div>
// );

// export default StatCard;

import React from 'react';

const StatCard = ({ title, value, icon, color = 'primary', trend, trendUp = true, description }) => {
  const colorClasses = {
    primary: { bg: 'bg-primary-subtle', text: 'text-primary', icon: 'text-primary' },
    success: { bg: 'bg-success-subtle', text: 'text-success', icon: 'text-success' },
    warning: { bg: 'bg-warning-subtle', text: 'text-warning', icon: 'text-warning' },
    info: { bg: 'bg-info-subtle', text: 'text-info', icon: 'text-info' },
    danger: { bg: 'bg-danger-subtle', text: 'text-danger', icon: 'text-danger' }
  };

  const selectedColor = colorClasses[color] || colorClasses.primary;

  return (
    <div className="card border-0 shadow-sm h-100 position-relative overflow-hidden">
      {/* Background decoration */}
      <div 
        className={`position-absolute top-0 end-0 ${selectedColor.bg} opacity-25`}
        style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          transform: 'translate(30px, -30px)'
        }}
      ></div>
      
      <div className="card-body p-4">
        <div className="row align-items-center">
          <div className="col">
            <div className="d-flex align-items-center mb-2">
              {icon && (
                <div className={`rounded-circle ${selectedColor.bg} p-2 me-3`}>
                  <i className={`${icon} ${selectedColor.icon} fs-5`}></i>
                </div>
              )}
              <div>
                <p className="text-muted mb-0 small fw-medium text-uppercase letter-spacing-1">
                  {title}
                </p>
              </div>
            </div>
            
            <div className="d-flex align-items-end justify-content-between">
              <h2 className={`fw-bold mb-0 ${selectedColor.text}`} style={{ fontSize: '2.5rem' }}>
                {value}
              </h2>
              
              {trend && (
                <div className="text-end">
                  <span className={`badge ${trendUp ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'} mb-1`}>
                    <i className={`bi ${trendUp ? 'bi-arrow-up' : 'bi-arrow-down'} me-1`}></i>
                    {trend}
                  </span>
                  {description && (
                    <p className="text-muted mb-0 small">{description}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Hover effect */}
      <div 
        className="position-absolute bottom-0 start-0 w-100 bg-gradient"
        style={{ 
          height: '3px', 
          background: `linear-gradient(90deg, var(--bs-${color}) 0%, transparent 100%)` 
        }}
      ></div>
    </div>
  );
};

export default StatCard;