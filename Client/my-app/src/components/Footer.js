import React from 'react';
import '../styles/Footer.css'; // Import file CSS

const Footer = () => {
  return (
    <footer className="footer-simple">
      <div className="container">
        <div className="footer-simple-content">
          <div className="footer-copyright">
            <p className="mb-0">
              &copy; {new Date().getFullYear()} Hệ thống Hỗ trợ. All Rights Reserved.
            </p>
            <small>Phát triển bởi Nhóm 18</small>
          </div>
          <div className="footer-social">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" title="Facebook" className="social-icon-simple"><i className="bi bi-facebook"></i></a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" title="Twitter" className="social-icon-simple"><i className="bi bi-twitter"></i></a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" title="Instagram" className="social-icon-simple"><i className="bi bi-instagram"></i></a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" title="LinkedIn" className="social-icon-simple"><i className="bi bi-linkedin"></i></a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;