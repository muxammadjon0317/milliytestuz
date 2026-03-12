
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../services/supabaseReal';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginError) throw loginError;

      navigate('/');
    } catch (err) {
      setError(err.message === 'Invalid login credentials' ? 'Email yoki parol xato' : err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotMsg('');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail, {
        redirectTo: window.location.origin + '/login',
      });
      if (error) throw error;
      setForgotMsg('✅ Parolni tiklash havolasi emailingizga yuborildi! Spamni ham tekshiring.');
    } catch (err) {
      setForgotMsg('❌ Xatolik: ' + err.message);
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="container flex justify-center items-center" style={{ minHeight: '100vh', padding: '1rem' }}>
      <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <img src="/aroundlogo.jpg" alt="MilliyTest" style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', marginBottom: '0.75rem' }} />
          <h1 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>MilliyTest.uz</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Tizimga kirish</p>
        </div>

        {!showForgot ? (
          <>
            <form onSubmit={handleLogin}>
              {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', fontSize: '0.875rem', textAlign: 'center', padding: '0.5rem', backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: 'var(--radius-md)' }}>{error}</div>}
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="form-input" placeholder="email@manzili.com" required value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Parol</label>
                <input type="password" className="form-input" placeholder="Parol" required value={password} onChange={e => setPassword(e.target.value)} />
              </div>

              <button type="submit" className="btn btn-primary btn-full" style={{ marginBottom: '0.75rem' }} disabled={loading}>
                {loading ? "Yuklanmoqda..." : "Kirish"}
              </button>
            </form>

            <div style={{ textAlign: 'center' }}>
              <button
                onClick={() => setShowForgot(true)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.875rem', marginBottom: '0.75rem' }}
              >
                Parolni unutdingizmi?
              </button>
            </div>

            <div style={{ textAlign: 'center', fontSize: '0.875rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Hisobingiz yo'qmi? </span>
              <Link to="/register" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>
                Ro'yxatdan o'tish
              </Link>
            </div>
          </>
        ) : (
          <div>
            <h3 style={{ marginBottom: '1rem', textAlign: 'center' }}>Parolni tiklash</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem', textAlign: 'center' }}>
              Emailingizni kiriting, biz parolni tiklash havolasini yuboramiz.
            </p>
            <form onSubmit={handleForgotPassword}>
              <div className="form-group">
                <label className="form-label">Email manzil</label>
                <input type="email" className="form-input" placeholder="email@manzili.com" required value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} />
              </div>
              {forgotMsg && (
                <div style={{
                  padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.875rem',
                  backgroundColor: forgotMsg.startsWith('✅') ? '#dcfce7' : '#fee2e2',
                  color: forgotMsg.startsWith('✅') ? 'var(--success)' : 'var(--danger)'
                }}>{forgotMsg}</div>
              )}
              <button type="submit" className="btn btn-primary btn-full" style={{ marginBottom: '0.75rem' }} disabled={forgotLoading}>
                {forgotLoading ? "Yuborilmoqda..." : "Havola yuborish"}
              </button>
            </form>
            <button
              onClick={() => { setShowForgot(false); setForgotMsg(''); }}
              className="btn btn-outline btn-full"
              style={{ fontSize: '0.875rem' }}
            >
              ← Kirishga qaytish
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
