import { useState, useEffect } from 'react';
import { supabase } from '../../services/supabaseReal';
import { useNavigate, useParams } from 'react-router-dom';

const EditQuestion = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);

  const [formData, setFormData] = useState({
    subject_id: '',
    text: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correct_option_idx: 0,
    explanation: ''
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSubjects();
    fetchQuestionData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function fetchSubjects() {
    const { data } = await supabase.from('subjects').select('*').order('name');
    if (data) setSubjects(data);
  }

  async function fetchQuestionData() {
    const { data, error } = await supabase.from('questions').select('*').eq('id', id).single();
    if (data && !error) {
      setFormData({
        subject_id: data.subject_id,
        text: data.text,
        optionA: data.options[0] || '',
        optionB: data.options[1] || '',
        optionC: data.options[2] || '',
        optionD: data.options[3] || '',
        correct_option_idx: data.correct_option_idx,
        explanation: data.explanation || ''
      });
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!formData.subject_id || !formData.text || !formData.optionA || !formData.optionB) {
      setMessage('Iltimos, barcha majburiy maydonlarni to\'ldiring!');
      setLoading(false);
      return;
    }

    const options = [formData.optionA, formData.optionB, formData.optionC, formData.optionD].filter(Boolean);

    const { error } = await supabase
      .from('questions')
      .update({
        subject_id: formData.subject_id,
        text: formData.text,
        options: options,
        correct_option_idx: parseInt(formData.correct_option_idx),
        explanation: formData.explanation
      })
      .eq('id', id);

    if (error) {
      setMessage('Xatolik: ' + error.message);
    } else {
      setMessage('Savol muvaffaqiyatli yangilandi!');
      setTimeout(() => navigate('/admin/questions'), 1500);
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div className="flex justify-between items-center mb-6">
        <h1>Savolni Tahrirlash (ID: {id})</h1>
        <button className="btn btn-outline" onClick={() => navigate('/admin/questions')}>
          Orqaga qaytish
        </button>
      </div>

      {message && (
        <div style={{ padding: '1rem', marginBottom: '1rem', borderRadius: 'var(--radius-md)', backgroundColor: message.includes('Xatolik') || message.includes('Iltimos') ? '#fee2e2' : '#dcfce7', color: message.includes('Xatolik') || message.includes('Iltimos') ? 'var(--danger)' : 'var(--success)' }}>
          {message}
        </div>
      )}

      <form className="card" onSubmit={handleUpdate}>
        <div className="form-group">
          <label className="form-label">Fanni tanlang *</label>
          <select
            className="form-input"
            value={formData.subject_id}
            onChange={e => setFormData({ ...formData, subject_id: e.target.value })}
          >
            <option value="">-- Fan tanlang --</option>
            {subjects.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.type})</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Savol matni *</label>
          <textarea
            className="form-input"
            rows="5"
            value={formData.text}
            onChange={e => setFormData({ ...formData, text: e.target.value })}
            placeholder="Savolni kiriting..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="form-group">
            <label className="form-label">A varianti *</label>
            <input type="text" className="form-input" value={formData.optionA} onChange={e => setFormData({ ...formData, optionA: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">B varianti *</label>
            <input type="text" className="form-input" value={formData.optionB} onChange={e => setFormData({ ...formData, optionB: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">C varianti</label>
            <input type="text" className="form-input" value={formData.optionC} onChange={e => setFormData({ ...formData, optionC: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">D varianti</label>
            <input type="text" className="form-input" value={formData.optionD} onChange={e => setFormData({ ...formData, optionD: e.target.value })} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">To'g'ri javobni belgilang *</label>
          <select
            className="form-input"
            value={formData.correct_option_idx}
            onChange={e => setFormData({ ...formData, correct_option_idx: e.target.value })}
          >
            <option value={0}>A varianti</option>
            <option value={1}>B varianti</option>
            <option value={2}>C varianti</option>
            <option value={3}>D varianti</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Tushuntirish (Ixtiyoriy)</label>
          <textarea
            className="form-input"
            rows="3"
            value={formData.explanation}
            onChange={e => setFormData({ ...formData, explanation: e.target.value })}
            placeholder="To'g'ri javob uchun qisqacha tushuntirish..."
          />
        </div>

        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
          {loading ? 'Saqlanmoqda...' : 'O\'zgarishlarni Saqlash'}
        </button>
      </form>
    </div>
  );
};

export default EditQuestion;
