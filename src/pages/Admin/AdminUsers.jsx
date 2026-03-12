import { useState, useEffect } from 'react';
import { supabase } from '../../services/supabaseReal';
import { Link } from 'react-router-dom';
import { Users, Phone, Calendar, ShieldOff, ShieldCheck } from 'lucide-react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [banLoading, setBanLoading] = useState(null);

  const fetchUsers = async () => {
    const { data: profilesData } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (profilesData) {
      setUsers(profilesData);
    }
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
  }, []);



  const toggleBan = async (user) => {
    const newBanStatus = !user.is_banned;
    const action = newBanStatus ? "bloklash" : "blokdan chiqarish";
    if (!window.confirm(`${user.name} ni ${action} istaysizmi?`)) return;

    setBanLoading(user.id);
    const { error } = await supabase
      .from('profiles')
      .update({ is_banned: newBanStatus })
      .eq('id', user.id);

    if (!error) {
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, is_banned: newBanStatus } : u));
    } else {
      alert("Xatolik: " + error.message);
    }
    setBanLoading(null);
  };

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.phone?.includes(searchTerm) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ padding: '2rem' }}>
      <div className="flex justify-between items-center mb-6">
        <h1 className="flex items-center gap-2"><Users color="var(--primary)" /> Foydalanuvchilar ({users.length})</h1>
        <Link to="/admin" className="btn btn-outline">Orqaga</Link>
      </div>

      <div className="card mb-6 flex justify-between items-center">
        <input
          type="text"
          className="form-input"
          placeholder="Ism, email yoki telefon bo'yicha qidiruv"
          style={{ width: '100%', maxWidth: '400px', margin: 0 }}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{filteredUsers.length} ta</span>
      </div>

      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--background)' }}>
              <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Foydalanuvchi</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Aloqa</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Ro'yxatdan</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Holati</th>
              <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Amal</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" style={{ padding: '2rem', textAlign: 'center' }}>Yuklanmoqda...</td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Bunday foydalanuvchi topilmadi.</td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id} style={{ borderBottom: '1px solid var(--border)', opacity: user.is_banned ? 0.6 : 1 }}>
                  <td style={{ padding: '1rem' }}>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center" style={{
                        width: '38px', height: '38px', borderRadius: '50%', fontWeight: 'bold', fontSize: '1rem',
                        backgroundColor: user.is_banned ? '#fee2e2' : 'rgba(37,99,235,0.12)',
                        color: user.is_banned ? 'var(--danger)' : 'var(--primary)',
                        flexShrink: 0
                      }}>
                        {user.name ? user.name.charAt(0).toUpperCase() : "O"}
                      </div>
                      <div>
                        <div style={{ fontWeight: '500' }}>{user.name || "Noma'lum"}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.id.substring(0, 8)}...</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div className="flex items-center gap-1" style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      <Phone size={13} /> {user.phone || user.email || "Kiritilmagan"}
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div className="flex items-center gap-1" style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      <Calendar size={13} /> {new Date(user.created_at).toLocaleDateString('uz-UZ')}
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {user.is_banned ? (
                      <span style={{ color: 'var(--danger)', backgroundColor: '#fee2e2', padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        🚫 Bloklangan
                      </span>
                    ) : (
                      <span style={{ color: 'var(--success)', backgroundColor: '#dcfce7', padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        ✅ Faol
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <button
                      className="btn"
                      style={{
                        padding: '5px 10px',
                        fontSize: '0.8rem',
                        backgroundColor: user.is_banned ? '#dcfce7' : '#fee2e2',
                        color: user.is_banned ? 'var(--success)' : 'var(--danger)',
                        border: `1px solid ${user.is_banned ? 'var(--success)' : 'var(--danger)'}`,
                        display: 'flex', alignItems: 'center', gap: '4px'
                      }}
                      disabled={banLoading === user.id}
                      onClick={() => toggleBan(user)}
                    >
                      {banLoading === user.id ? '...' : user.is_banned ? <><ShieldCheck size={14} /> Blokdan chiqar</> : <><ShieldOff size={14} /> Bloklash</>}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsers;
