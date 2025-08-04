import React from 'react';

const priorityMap = {
  low: 'Thấp',
  normal: 'Bình thường',
  high: 'Cao',
  critical: 'Khẩn cấp'
};

const priorityClasses = {
  low: 'priority-low',
  normal: 'priority-normal',
  high: 'priority-high',
  critical: 'priority-critical'
};

/**
 * Trả về một component badge cho độ ưu tiên.
 * Các class CSS cho badge này được định nghĩa trong 'styles/DashboardPage.css'.
 * @param {string} priority - Độ ưu tiên ('low', 'normal', 'high', 'critical').
 * @returns {React.Component|null}
 */
export const getPriorityBadge = (priority) => {
  if (!priority) return null;

  const text = priorityMap[priority.toLowerCase()] || priority;
  const className = priorityClasses[priority.toLowerCase()] || 'priority-normal';

  return (
    <span className={`priority-badge ${className}`}>
      {text}
    </span>
  );
};