import { useState, useEffect } from 'react';
import { supabase } from '../../services/supabaseReal';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Power } from 'lucide-react';

const SmartAds = () => {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newAd, setNewAd] = useState({ title: '', redirect_url: '', file: null });
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchAds();
  }, []);

  const fetchAds = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('smart_ads')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) setAds(data);
    setLoading(false);
  };

  const handleToggleActive = async (id, currentStatus) => {
    await supabase
      .from('smart_ads')
      .update({ is_active: !currentStatus })
      .eq('id', id);
    fetchAds();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Rostdan ushbu reklamani o'chirmoqchimisiz?")) {
      await supabase.from('smart_ads').delete().eq('id', id);
      fetchAds();
    }
  };

  const handleCreateAd = async (e) => {
    e.preventDefault();
    if (!newAd.file || !newAd.title) {
      alert("Iltimos reklama rasm va sarlavhasini kiriting.");
      return;
    }

    setIsUploading(true);
    try {
      await supabase.auth.getUser();
      const fileExt = newAd.file.name.split('.').pop();
      const fileName = `ad_${Date.now()}.${fileExt}`;

      // Upload image to 'ads' bucket
      const { error: uploadError } = await supabase.storage.from('ads').upload(fileName, newAd.file);
      if (uploadError) throw new Error(uploadError.message);

      const { data: publicUrlData } = supabase.storage.from('ads').getPublicUrl(fileName);

      const { error: dbError } = await supabase.from('smart_ads').insert([{
        title: newAd.title,
        redirect_url: newAd.redirect_url || null,
        image_url: publicUrlData.publicUrl,
        is_active: true
      }]);

      if (dbError) throw dbError;

      setShowAddModal(false);
      setNewAd({ title: '', redirect_url: '', file: null });
      fetchAds();
    } catch (err) {
      alert("Xatolik: " + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div className="flex justify-between items-center mb-6">
        <h1>Smart Ads Boshqaruvi</h1>
        <div className="flex gap-2">
          <button className="btn btn-primary flex items-center gap-2" onClick={() => setShowAddModal(true)}>
            <Plus size={18} /> Yangi Qo'shish
          </button>
          <Link to="/admin" className="btn btn-outline">Orqaga</Link>
        </div>
      </div>

      {showAddModal && (
        <div className="card mb-6" style={{ background: '#f8fafc', border: '1px solid var(--border)' }}>
          <h2 style={{ marginBottom: '1rem' }}>Yangi Reklama Banneri</h2>
          <form onSubmit={handleCreateAd} className="flex flex-col gap-4">
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Reklama Sarlavhasi (yoki Kompaniya nomi)</label>
              <input
                type="text"
                className="input-field"
                placeholder="Masalan: 'Repetitor' o'quv markazi"
                required
                value={newAd.title}
                onChange={(e) => setNewAd({ ...newAd, title: e.target.value })}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Bosganda o'tish havolasi (Link, ixtiyoriy)</label>
              <input
                type="url"
                className="input-field"
                placeholder="https://t.me/mening_kanalim"
                value={newAd.redirect_url}
                onChange={(e) => setNewAd({ ...newAd, redirect_url: e.target.value })}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Banner Rasmi (.jpg, .png)</label>
              <input
                type="file"
                accept="image/*"
                required
                onChange={(e) => setNewAd({ ...newAd, file: e.target.files[0] })}
              />
            </div>
            <div className="flex justify-end gap-2 mt-2">
              <button type="button" className="btn btn-outline" onClick={() => setShowAddModal(false)}>Bekor qilish</button>
              <button type="submit" className="btn btn-primary" disabled={isUploading}>
                {isUploading ? 'Yuklanmoqda...' : 'Saqlash'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        {loading ? (
          <p style={{ padding: '2rem', textAlign: 'center' }}>Yuklanmoqda...</p>
        ) : ads.length === 0 ? (
          <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Hozircha reklamalar mavjud emas.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--background)' }}>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Banner</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Sarlavha va Link</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Holati</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)', textAlign: 'right' }}>Amallar</th>
              </tr>
            </thead>
            <tbody>
              {ads.map(ad => (
                <tr key={ad.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '1rem', width: '120px' }}>
                    <img src={ad.image_url} alt={ad.title} style={{ width: '100px', height: '60px', objectFit: 'cover', borderRadius: '4px' }} />
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <p style={{ margin: 0, fontWeight: '500' }}>{ad.title}</p>
                    <a href={ad.redirect_url} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>
                      {ad.redirect_url || 'Link berilmagan'}
                    </a>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {ad.is_active
                      ? <span style={{ color: 'var(--success)', backgroundColor: '#dcfce7', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>Faol</span>
                      : <span style={{ color: 'var(--danger)', backgroundColor: '#fee2e2', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>O'chirilgan</span>
                    }
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <div className="flex gap-2 justify-end">
                      <button
                        className="btn btn-outline flex justify-center items-center"
                        title={ad.is_active ? "O'chirish" : "Yoqish"}
                        style={{ padding: '0.4rem 0.6rem', color: ad.is_active ? 'var(--danger)' : 'var(--success)', borderColor: ad.is_active ? 'var(--danger)' : 'var(--success)' }}
                        onClick={() => handleToggleActive(ad.id, ad.is_active)}
                      >
                        <Power size={16} />
                      </button>
                      <button
                        className="btn btn-outline flex justify-center items-center"
                        title="Butunlay o'chirish"
                        style={{ padding: '0.4rem 0.6rem', color: 'var(--text-muted)' }}
                        onClick={() => handleDelete(ad.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default SmartAds;
