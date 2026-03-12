import { useState } from 'react';
import { supabase } from '../../services/supabaseReal';
import { useNavigate } from 'react-router-dom';

const AdminMockCreate = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    subject_type: 'Matematika',
    price: '',
    start_time: '',
    duration_minutes: 60,
    question_count: 30
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!formData.title || !formData.price || !formData.start_time) {
      setMessage('Iltimos, barcha majburiy maydonlarni to\'ldiring!');
      setLoading(false);
      return;
    }

    const { error } = await supabase
      .from('mock_tests')
      .insert([
        {
          title: formData.title,
          subject_type: formData.subject_type,
          price: parseFloat(formData.price),
          start_time: new Date(formData.start_time).toISOString(),
          duration_minutes: parseInt(formData.duration_minutes),
          question_count: parseInt(formData.question_count)
        }
      ]);

    if (error) {
      setMessage('Xatolik: ' + error.message);
    } else {
      setMessage('Mock Test muvaffaqiyatli e\'lon qilindi! Endi o\'quvchilarga ko\'rinadi.');
      setTimeout(() => {
        navigate('/admin');
      }, 2000);
    }

    setLoading(false);
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div className="flex justify-between items-center mb-6">
        <h1>Yangi Mock Test e'lon qilish</h1>
        <button className="btn btn-outline" onClick={() => navigate('/admin')}>
          Orqaga
        </button>
      </div>

      {message && (
        <div style={{ padding: '1rem', marginBottom: '1.5rem', borderRadius: 'var(--radius-md)', backgroundColor: message.includes('Xatolik') || message.includes('Iltimos') ? '#fee2e2' : '#dcfce7', color: message.includes('Xatolik') || message.includes('Iltimos') ? 'var(--danger)' : 'var(--success)' }}>
          {message}
        </div>
      )}

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Mock Test nomi (Masalan: Mart oyi yirik Attestatsiyasi) *</label>
          <input 
            type="text" 
            className="form-input" 
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            placeholder="Katta imtihon nomi..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="form-group">
            <label className="form-label">Fani *</label>
            <select 
              className="form-input"
              value={formData.subject_type}
              onChange={(e) => setFormData({...formData, subject_type: e.target.value})}
            >
              <option value="Matematika">Matematika</option>
              <option value="Ona tili">Ona tili</option>
              <option value="Tarix">Tarix</option>
              <option value="Ingliz tili">Ingliz tili</option>
              <option value="Majburiy Fanlar (Blok)">Majburiy Fanlar (Blok)</option>
              <option value="Kompleks Test (Asosiy)">Kompleks Test (Asosiy)</option>
            </select>
          </div>
          
          <div className="form-group">
            <label className="form-label">Qatnashish narxi (so'mda) *</label>
            <input 
              type="number" 
              className="form-input" 
              value={formData.price}
              onChange={(e) => setFormData({...formData, price: e.target.value})}
              placeholder="Masalan: 15000"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="form-group">
            <label className="form-label">Boshlanish sanasi va vaqti *</label>
            <input 
              type="datetime-local" 
              className="form-input" 
              value={formData.start_time}
              onChange={(e) => setFormData({...formData, start_time: e.target.value})}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Davomiyligi (daqiqa) *</label>
            <input 
              type="number" 
              className="form-input" 
              value={formData.duration_minutes}
              onChange={(e) => setFormData({...formData, duration_minutes: e.target.value})}
              placeholder="Masalan: 60"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Tushadigan savollar soni *</label>
          <input 
            type="number" 
            className="form-input" 
            value={formData.question_count}
            onChange={(e) => setFormData({...formData, question_count: e.target.value})}
            placeholder="Masalan: 30"
          />
        </div>

        <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ marginTop: '1rem', padding: '1rem' }}>
          {loading ? 'Bazaga yozilmoqda...' : 'Mock Test E\'lon qilish 🚀'}
        </button>
      </form>
    </div>
  );
};

export default AdminMockCreate;
