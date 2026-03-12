
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../services/supabaseReal';

const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Register with email and password
      const { data, error: registerError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name,
            role: 'student'
          }
        }
      });

      if (registerError) throw registerError;

      // Upon success, insert into profiles table (trigger might also do this depending on Supabase setup, but we'll do explicitly if needed.
      // Assuming auto-confirm for now.
      if (data.user) {
         await supabase.from('profiles').upsert([
           { id: data.user.id, name: name, role: 'student', phone: email } // using email for phone field temporarily or wait for proper phone auth later.
         ]);
      }

      alert("Ro'yxatdan muvaffaqiyatli o'tdingiz!");
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container flex justify-center items-center" style={{ minHeight: '100vh', padding: '1rem' }}>
      <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>MilliyTest.uz</h1>
          <p>Ro'yxatdan o'tish</p>
        </div>
        
        <form onSubmit={handleRegister}>
          {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', fontSize: '0.875rem', textAlign: 'center' }}>{error}</div>}
          <div className="form-group">
            <label className="form-label">Ism familiya</label>
            <input type="text" className="form-input" placeholder="Ismingiz" required value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Email yoki Telefon</label>
            <input type="email" className="form-input" placeholder="email@manzili.com" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Parol (kamida 6 ta belgi)</label>
            <input type="password" className="form-input" placeholder="Yangi parol" required value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          
          <button type="submit" className="btn btn-primary btn-full" style={{ marginBottom: '1rem' }} disabled={loading}>
            {loading ? "Yuklanmoqda..." : "Ro'yxatdan o'tish"}
          </button>
        </form>
        
        <div style={{ textAlign: 'center', fontSize: '0.875rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Hisobingiz bormi? </span>
          <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>
            Kirish
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
