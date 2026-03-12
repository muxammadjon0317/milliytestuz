import { Phone, MessageCircle, Instagram, Send } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer-container">
      <div className="footer-content grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Brand Section */}
        <div className="footer-brand">
          <div className="flex items-center gap-2 mb-3">
            <img src="/aroundlogo.jpg" alt="Logo" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>MilliyTest<span style={{ color: "var(--primary)" }}>.uz</span></h2>
          </div>
          <p className="text-muted" style={{ fontSize: '0.875rem', lineHeight: '1.5' }}>
            Milliy Sertifikat va Attestatsiya imtihonlariga eng zamonaviy usulda onlayn tayyorgarlik ko'rish platformasi.
          </p>
        </div>

        {/* Ijtimoiy Tarmoqlar */}
        <div className="footer-socials">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--text-main)' }}>Ijtimoiy Tarmoqlar</h3>
          <div className="flex flex-col gap-3">
            <a href="https://t.me/milliytestuz" target="_blank" rel="noopener noreferrer" className="social-link" style={{ color: '#0088cc' }}>
              <Send size={18} />
              <span>@milliytestuz</span>
            </a>
            <a href="https://instagram.com/milliytestuz" target="_blank" rel="noopener noreferrer" className="social-link" style={{ color: '#e1306c' }}>
              <Instagram size={18} />
              <span>@milliytestuz</span>
            </a>
          </div>
        </div>

        {/* Bog'lanish */}
        <div className="footer-contact">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--text-main)' }}>Biz bilan aloqa</h3>
          <div className="flex flex-col gap-3">
            <a href="tel:+998940470317" className="social-link" style={{ color: 'var(--text-main)' }}>
              <Phone size={18} color="var(--primary)" />
              <span>+998 94 047 03 17</span>
            </a>
            <a href="https://t.me/Milliytestadmin" target="_blank" rel="noopener noreferrer" className="social-link" style={{ color: 'var(--text-main)' }}>
              <MessageCircle size={18} color="var(--primary)" />
              <span>@Milliytestadmin</span>
            </a>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          &copy; {new Date().getFullYear()} MilliyTest.uz. Barcha huquqlar himoyalangan.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
