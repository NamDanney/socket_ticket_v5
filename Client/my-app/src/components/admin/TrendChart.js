import React, { useRef, useEffect, useCallback } from 'react';
import Chart from 'chart.js/auto';
const TrendChart = ({ title, data, timeRange, height = 400 }) => {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  // Generate sample time series data based on current data
  const generateTimeSeriesData = useCallback(() => {
    const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365;
    const labels = [];
    const datasets = [];
    
    // Generate labels
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      labels.push(date.toLocaleDateString('vi-VN', { 
        month: 'short', 
        day: 'numeric' 
      }));
    }

    // Generate datasets for each status
    const colors = {
      'Mới': '#0d6efd',
      'Đang xử lý': '#ffc107', 
      'Hoàn thành': '#198754',
      'Đóng': '#6c757d',
      'Hủy': '#dc3545'
    };

    data.forEach(item => {
      const values = Array.from({ length: days }, () => 
        Math.floor(Math.random() * (Number(item.count) / 2)) + Math.floor(Number(item.count) / days)
      );
      
      datasets.push({
        label: item.status_name,
        data: values,
        borderColor: colors[item.status_name] || '#6c757d',
        backgroundColor: (colors[item.status_name] || '#6c757d') + '20',
        fill: false,
        tension: 0.4,
        pointRadius: 3,
        pointHoverRadius: 6,
        borderWidth: 2
      });
    });

    return { labels, datasets };
  }, [data, timeRange]);

  useEffect(() => {
    if (!canvasRef.current || !data || data.length === 0) return;

    // Destroy existing chart
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    const chartData = generateTimeSeriesData();
    
    // Check if Chart.js is available
    if (typeof Chart !== 'undefined') {
      const config = {
        type: 'line',
        data: chartData,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: {
            mode: 'index',
            intersect: false,
          },
          plugins: {
            legend: {
              position: 'top',
              labels: {
                usePointStyle: true,
                padding: 20,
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
                title: function(context) {
                  return `Ngày ${context[0].label}`;
                },
                label: function(context) {
                  return `${context.dataset.label}: ${context.parsed.y} tickets`;
                }
              }
            }
          },
          scales: {
            x: {
              display: true,
              title: {
                display: true,
                text: 'Thời gian',
                font: {
                  size: 12,
                  weight: 'bold'
                }
              },
              grid: {
                display: false
              }
            },
            y: {
              display: true,
              title: {
                display: true,
                text: 'Số lượng tickets',
                font: {
                  size: 12,
                  weight: 'bold'
                }
              },
              beginAtZero: true,
              grid: {
                color: 'rgba(0,0,0,0.1)'
              }
            }
          },
          elements: {
            point: {
              hoverBackgroundColor: '#fff',
              hoverBorderWidth: 2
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
  }, [data, timeRange, generateTimeSeriesData]);

  // Fallback if Chart.js is not available
  const renderFallback = () => (
    <div className="text-center py-5">
      <i className="bi bi-graph-up text-muted" style={{ fontSize: '3rem' }}></i>
      <p className="text-muted mt-3">Biểu đồ xu hướng sẽ hiển thị khi Chart.js được tải</p>
      <div className="row mt-4">
        {data.map((item, index) => (
          <div key={index} className="col-md-3 mb-3">
            <div className="card border-0 bg-light">
              <div className="card-body text-center">
                <h6 className="text-muted small">{item.status_name}</h6>
                <h4 className="text-primary fw-bold">{item.count}</h4>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="card border-0 shadow-sm h-100">
      <div className="card-header bg-white border-bottom-0 py-3">
        <div className="d-flex justify-content-between align-items-center">
          <h6 className="fw-semibold text-dark mb-0">
            <i className="bi bi-graph-up me-2 text-success"></i>
            {title}
          </h6>
          <div className="d-flex gap-2">
            <span className="badge bg-light text-dark">
              {timeRange === '7d' ? '7 ngày' : timeRange === '30d' ? '30 ngày' : timeRange === '90d' ? '3 tháng' : '1 năm'}
            </span>
            <div className="dropdown">
              <button className="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                <i className="bi bi-three-dots"></i>
              </button>
              <ul className="dropdown-menu">
                <li><button className="dropdown-item" type="button"><i className="bi bi-download me-2"></i>Xuất CSV</button></li>
                <li><button className="dropdown-item" type="button"><i className="bi bi-file-image me-2"></i>Lưu hình ảnh</button></li>
              </ul>
            </div>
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
      </div>
    </div>
  );
};

export default TrendChart;