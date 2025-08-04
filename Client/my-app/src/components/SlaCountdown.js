import React, { useEffect, useState } from 'react';

const SlaCountdown = ({ due, breached, label }) => {
  const [remaining, setRemaining] = useState('');

  useEffect(() => {
    if (!due) return;
    const update = () => {
      const now = new Date();
      const dueDate = new Date(due);
      const diff = dueDate - now;
      if (diff <= 0) {
        setRemaining('Đã quá hạn');
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);
        setRemaining(`${hours}h ${minutes}m ${seconds}s`);
      }
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [due]);

  return (
    <div>
      <span className={`badge ${breached ? 'bg-danger' : 'bg-success'}`}>
        {breached ? `Quá hạn ${label}` : remaining}
      </span>
    </div>
  );
};

export default SlaCountdown;