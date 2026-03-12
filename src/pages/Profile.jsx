import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseReal';
import { User, Lock, Edit2, Check, X } from 'lucide-react';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [passwordData, setPasswordData] = useState({ newPassword: '' });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (data) {
          setProfile(data);
          setFormData({ name: data.name || '', phone: data.phone || '' });
        }
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = async () => {
    localStorage.removeItem('admin_auth');
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  const handleUpdateProfile = async () => {
    setLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase
        .from('profiles')
        .update({ name: formData.name, phone: formData.phone })
        .eq('id', user.id);
      
      if (error) throw error;
      
      setProfile({ ...profile, name: formData.name, phone: formData.phone });
      setIsEditingProfile(false);
      setMessage({ text: 'Profil ma\'lumotlari yangilandi!', type: 'success' });
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (passwordData.newPassword.length < 6) {
      setMessage({ text: 'Parol kamida 6 ta belgidan iborat bo\'lishi kerak', type: 'error' });
      return;
    }
    setLoading(true);
    setMessage({ text: '', type: '' });
    
    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      });
      
      if (error) throw error;
      
      setIsEditingPassword(false);
      setPasswordData({ newPassword: '' });
      setMessage({ text: 'Parol muvaffaqiyatli o\'zgartirildi!', type: 'success' });
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>Profil</h1>
      
      <div className="card" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <div className="avatar bg-primary text-white mx-auto" style={{ width: 80, height: 80, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '2rem', margin: '0 auto 1rem auto' }}>
          {profile ? profile.name.charAt(0).toUpperCase() : "O'"}
        </div>
        <h2 style={{ marginBottom: '0.25rem' }}>{profile ? profile.name : "O'quvchi"}</h2>
        <p style={{ margin: 0 }}>{profile ? profile.phone || profile.email : "+998 -- --- -- --"}</p>
        
        {message.text && (
          <div style={{ marginTop: '1rem', padding: '0.75rem', borderRadius: 'var(--radius-md)', backgroundColor: message.type === 'error' ? '#fee2e2' : '#dcfce7', color: message.type === 'error' ? 'var(--danger)' : 'var(--success)', fontSize: '0.875rem' }}>
            {message.text}
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Sozlamalar</h3>
        
        {/* Profile Edit Info */}
        {!isEditingProfile ? (
          <div className="flex justify-between items-center" style={{ padding: '1rem 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => { setIsEditingProfile(true); setIsEditingPassword(false); setMessage({text:'', type:''}); }}>
            <div className="flex items-center gap-3">
              <User size={20} color="var(--text-muted)" />
              <span>Shaxsiy ma'lumotlarni tahrirlash</span>
            </div>
            <Edit2 size={18} color="var(--text-muted)" />
          </div>
        ) : (
          <div style={{ padding: '1.5rem', backgroundColor: 'var(--background)', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
            <h4 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Ma'lumotlarni o'zgartirish</h4>
            <div className="form-group">
              <label className="form-label">To'liq ismingiz</label>
              <input type="text" className="form-input" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="Ism Familiya" />
            </div>
            <div className="form-group">
              <label className="form-label">Telefon raqam</label>
              <input type="text" className="form-input" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} placeholder="+998901234567" />
            </div>
            <div className="flex gap-2 justify-end mt-4">
              <button className="btn btn-outline" onClick={() => setIsEditingProfile(false)} disabled={loading}>
                <X size={16} /> Bekor qilish
              </button>
              <button className="btn btn-primary" onClick={handleUpdateProfile} disabled={loading}>
                <Check size={16} /> Saqlash
              </button>
            </div>
          </div>
        )}

        {/* Profile Edit Password */}
        {!isEditingPassword ? (
          <div className="flex justify-between items-center" style={{ padding: '1rem 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => { setIsEditingPassword(true); setIsEditingProfile(false); setMessage({text:'', type:''}); }}>
            <div className="flex items-center gap-3">
              <Lock size={20} color="var(--text-muted)" />
              <span>Parolni o'zgartirish</span>
            </div>
            <Edit2 size={18} color="var(--text-muted)" />
          </div>
        ) : (
          <div style={{ padding: '1.5rem', backgroundColor: 'var(--background)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', marginTop: '1rem' }}>
            <h4 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Yangi parolni kiriting</h4>
            <div className="form-group">
              <label className="form-label">Yangi parol (kamida 6 ta belgi)</label>
              <input type="password" className="form-input" value={passwordData.newPassword} onChange={(e) => setPasswordData({newPassword: e.target.value})} placeholder="********" />
            </div>
            <div className="flex gap-2 justify-end mt-4">
              <button className="btn btn-outline" onClick={() => setIsEditingPassword(false)} disabled={loading}>
                <X size={16} /> Bekor qilish
              </button>
              <button className="btn btn-primary" onClick={handleUpdatePassword} disabled={loading}>
                <Check size={16} /> Saqlash
              </button>
            </div>
          </div>
        )}
        <div className="flex justify-between items-center" style={{ padding: '1rem 0', cursor: 'pointer' }} onClick={handleLogout}>
          <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>Tizimdan chiqish</span>
        </div>
      </div>
    </div>
  );
};

export default Profile;
