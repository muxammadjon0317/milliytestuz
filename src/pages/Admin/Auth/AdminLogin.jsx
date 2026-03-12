import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: username, // Assuming 'username' field is used for email
        password: password,
      });

      if (authError) throw authError;

      // Check if user is actually an admin in the profiles table
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();

      if (profileError || profile?.role !== 'admin') {
        // If not an admin, sign them out immediately
        await supabase.auth.signOut();
        throw new Error("Sizda admin huquqi yo'q!");
      }

      // Success - App.jsx will handle the state change via onAuthStateChange
      // No need for localStorage anymore
      navigate('/admin');
    } catch (err) {
      setError(err.message || "Tizimga kirishda xatolik yuz berdi");
      setLoading(false);
    }
  };

  return (
    <div className="container flex justify-center items-center" style={{ minHeight: '100vh', padding: '1rem', backgroundColor: '#f8fafc' }}>
      <div className="card" style={{ width: '100%', maxWidth: '400px', border: '2px solid var(--primary)', boxShadow: '0 10px 25px rgba(37, 99, 235, 0.1)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '60px', height: '60px', backgroundColor: 'var(--primary)', color: 'white',
            borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem auto', fontSize: '1.5rem', fontWeight: 'bold'
          }}>
            A
          </div>
          <h1 style={{ color: 'var(--text-main)', marginBottom: '0.25rem' }}>Admin Portal</h1>
          <p style={{ color: 'var(--danger)', fontSize: '0.875rem', fontWeight: 'bold' }}>Faqat ruxsat etilgan xodimlar uchun</p>
        </div>

        <form onSubmit={handleAdminLogin}>
          {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', fontSize: '0.875rem', textAlign: 'center', padding: '0.5rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '4px' }}>{error}</div>}
          <div className="form-group">
            <label className="form-label">Admin Login</label>
            <input type="text" className="form-input" placeholder="Login" required value={username} onChange={e => setUsername(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Maxfiy Parol</label>
            <input type="password" className="form-input" placeholder="••••••••" required value={password} onChange={e => setPassword(e.target.value)} />
          </div>

          <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '1rem' }} disabled={loading}>
            {loading ? "Ruxsat tekshirilmoqda..." : "Tizimga Kirish"}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <button onClick={() => navigate('/')} className="btn btn-outline" style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}>
            Bosh sahifaga qaytish
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
