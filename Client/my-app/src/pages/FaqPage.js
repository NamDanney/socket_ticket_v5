import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import '../styles/FaqPage.css'; // Import file CSS mới

const API_URL = 'http://localhost:5001/api/faqs';

const FaqPage = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const res = await axios.get(API_URL);
        setFaqs(res.data);
      } catch (err) {
        setError('Không thể tải danh sách FAQ.');
      } finally {
        setLoading(false);
      }
    };
    fetchFaqs();
  }, []);

  const filteredFaqs = useMemo(() => {
    if (!searchTerm) return faqs;
    return faqs.filter(faq =>
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [faqs, searchTerm]);

  const groupedFaqs = useMemo(() => {
    if (!filteredFaqs.length) return {};
    return filteredFaqs.reduce((acc, faq) => {
      const category = faq.category || 'Chung';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(faq);
      return acc;
    }, {});
  }, [filteredFaqs]);

  if (loading) return <div className="text-center p-5"><div className="spinner-border text-primary" style={{width: '3rem', height: '3rem'}}></div></div>;
  if (error) return <div className="alert alert-danger m-3">{error}</div>;

  return (
    <div className="faq-container">
      <div className="container">
        
        {/* Header */}
        <div className="faq-header">
          <h1 className="display-5">Trung Tâm Trợ Giúp</h1>
          <p className="lead">Nơi bạn có thể tìm thấy câu trả lời cho mọi thắc mắc.</p>
          <div className="faq-search-wrapper">
            <i className="bi bi-search faq-search-icon"></i>
            <input
              type="text"
              className="form-control faq-search-input"
              placeholder="Tìm kiếm câu hỏi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Phần hướng dẫn sử dụng cho khách hàng - GIAO DIỆN MỚI */}
        <div className="customer-guide-card">
          <h2 className="guide-title">Quy trình hỗ trợ dành cho bạn</h2>
          <p className="guide-subtitle">
            Gặp sự cố? Đừng lo lắng, chúng tôi ở đây để giúp bạn. Chỉ cần làm theo 3 bước đơn giản sau để nhận được sự hỗ trợ nhanh nhất.
          </p>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="guide-step">
                <div className="step-icon"><i className="bi bi-search"></i></div>
                <h6>Bước 1: Tìm kiếm</h6>
                <p>Sử dụng thanh tìm kiếm ở trên để nhanh chóng tìm thấy các câu trả lời cho những vấn đề phổ biến.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="guide-step">
                <div className="step-icon"><i className="bi bi-ticket-detailed"></i></div>
                <h6>Bước 2: Tạo Ticket</h6>
                <p>Nếu không tìm thấy, hãy tạo một ticket mới. Mô tả vấn đề càng chi tiết, chúng tôi hỗ trợ càng nhanh.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="guide-step">
                <div className="step-icon"><i className="bi bi-chat-dots"></i></div>
                <h6>Bước 3: Theo dõi</h6>
                <p>Theo dõi tiến độ và trao đổi trực tiếp với kỹ thuật viên ngay trên ticket của bạn cho đến khi vấn đề được giải quyết.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Danh sách FAQ */}
        {Object.keys(groupedFaqs).length > 0 ? (
          Object.keys(groupedFaqs).map(category => (
            <div key={category} className="mb-5">
              <h2 className="faq-category-title">{category}</h2>
              <div className="accordion faq-accordion" id={`accordion-${category.replace(/\s/g, '')}`}>
                {groupedFaqs[category].map((faq) => (
                  <div className="accordion-item" key={faq.faq_id}>
                    <h2 className="accordion-header" id={`heading-${faq.faq_id}`}>
                      <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target={`#collapse-${faq.faq_id}`} aria-expanded="false" aria-controls={`collapse-${faq.faq_id}`}>
                        {faq.question}
                      </button>
                    </h2>
                    <div id={`collapse-${faq.faq_id}`} className="accordion-collapse collapse" aria-labelledby={`heading-${faq.faq_id}`} data-bs-parent={`#accordion-${category.replace(/\s/g, '')}`}>
                      <div className="accordion-body">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="no-results">
            <i className="bi bi-search-heart fs-1 text-muted mb-3"></i>
            <h4>Không tìm thấy kết quả</h4>
            <p className="text-muted">Vui lòng thử với từ khóa khác.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FaqPage;