import React, { useRef, useEffect, useMemo } from 'react';
import Chart from 'chart.js/auto';

const ChartCard = ({ title, type = 'doughnut', data, labelKey, valueKey, height = 300 }) => {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  const colors = useMemo(() => [
    '#0d6efd', '#198754', '#ffc107', '#dc3545', '#6f42c1',
    '#fd7e14', '#20c997', '#0dcaf0', '#f8f9fa', '#6c757d'
  ], []);

  useEffect(() => {
    if (!canvasRef.current || !data || data.length === 0) return;

    // Destroy existing chart
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    
    // Import Chart.js dynamically (assuming it's available globally)
    if (typeof Chart !== 'undefined') {
      const chartData = {
        labels: data.map(item => item[labelKey]),
        datasets: [{
          data: data.map(item => item[valueKey]),
          backgroundColor: colors.slice(0, data.length),
          borderColor: colors.slice(0, data.length).map(color => color + '20'),
          borderWidth: 2,
          hoverOffset: 4
        }]
      };

      const config = {
        type: type,
        data: chartData,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                padding: 20,
                usePointStyle: true,
                font: {
                  size: 12,
                  family: 'Inter, sans-serif'
                }
              }
            },
            tooltip: {
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              titleColor: '#fff',
              bodyColor: '#fff',
              cornerRadius: 8,
              displayColors: true,
              callbacks: {
                label: function(context) {
                  const total = context.dataset.data.reduce((sum, value) => sum + value, 0);
                  const percentage = ((context.parsed / total) * 100).toFixed(1);
                  return `${context.label}: ${context.parsed} (${percentage}%)`;
                }
              }
            }
          },
          cutout: type === 'doughnut' ? '60%' : 0,
          elements: {
            arc: {
              borderRadius: 4
            }
          }
        }
      };

      chartRef.current = new Chart(ctx, config);
    }

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [data, type, labelKey, valueKey, colors]);

  // Fallback if Chart.js is not available
  const renderFallback = () => (
    <div className="d-flex flex-column gap-2">
      {data.map((item, index) => {
        const total = data.reduce((sum, d) => sum + Number(d[valueKey]), 0);
        const percentage = total > 0 ? ((Number(item[valueKey]) / total) * 100).toFixed(1) : 0;
        
        return (
          <div key={index} className="d-flex justify-content-between align-items-center p-2 rounded" 
               style={{ backgroundColor: colors[index % colors.length] + '10' }}>
            <div className="d-flex align-items-center">
              <div 
                className="rounded-circle me-2" 
                style={{ 
                  width: 12, 
                  height: 12, 
                  backgroundColor: colors[index % colors.length] 
                }}
              ></div>
              <span className="fw-medium">{item[labelKey]}</span>
            </div>
            <div className="text-end">
              <span className="fw-bold">{item[valueKey]}</span>
              <small className="text-muted ms-2">({percentage}%)</small>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="card border-0 shadow-sm h-100">
      <div className="card-header bg-white border-bottom-0 py-3">
        <div className="d-flex justify-content-between align-items-center">
          <h6 className="fw-semibold text-dark mb-0">
            <i className="bi bi-pie-chart me-2 text-primary"></i>
            {title}
          </h6>
          <div className="dropdown">
            <button className="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
              <i className="bi bi-three-dots"></i>
            </button>
            <ul className="dropdown-menu">
              <li><button className="dropdown-item" type="button"><i className="bi bi-download me-2"></i>Xuất dữ liệu</button></li>
              <li><button className="dropdown-item" type="button"><i className="bi bi-printer me-2"></i>In biểu đồ</button></li>
            </ul>
          </div>
        </div>
      </div>
      
      <div className="card-body">
        {typeof Chart !== 'undefined' ? (
          <div style={{ position: 'relative', height: `${height}px` }}>
            <canvas ref={canvasRef}></canvas>
          </div>
        ) : (
          renderFallback()
        )}
        
        {data && data.length > 0 && (
          <div className="mt-3 pt-3 border-top">
            <div className="row text-center">
              <div className="col-4">
                <div className="small text-muted">Tổng cộng</div>
                <div className="fw-bold text-primary">
                  {data.reduce((sum, item) => sum + Number(item[valueKey]), 0)}
                </div>
              </div>
              <div className="col-4">
                <div className="small text-muted">Cao nhất</div>
                <div className="fw-bold text-success">
                  {Math.max(...data.map(item => Number(item[valueKey])))}
                </div>
              </div>
              <div className="col-4">
                <div className="small text-muted">Trung bình</div>
                <div className="fw-bold text-info">
                  {data.length > 0 ? Math.round(data.reduce((sum, item) => sum + Number(item[valueKey]), 0) / data.length) : 0}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChartCard;